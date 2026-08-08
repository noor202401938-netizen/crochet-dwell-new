import { NextResponse } from 'next/server';
import { nanoid } from 'nanoid';
import prisma from '@/lib/prisma';
import { requireAdmin, getSession } from '@/lib/auth';
import { CreateOrderSchema, PaginationSchema, paginationMeta } from '@/lib/validation';
import { rateLimitOrder } from '@/lib/rateLimit';
import { headers } from 'next/headers';

/* ─── Shipping cost rules ──────────────────────────────────── */

const SHIPPING_COSTS: Record<string, number> = {
  'Standard Delivery': 300,
  'Express Delivery': 700,
};
const FREE_SHIPPING_THRESHOLD = 5000;

export async function GET(request: Request) {
  // Admin-only: list all orders with pagination
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const pagination = PaginationSchema.safeParse({
    page: searchParams.get('page'),
    limit: searchParams.get('limit'),
  });
  const { page, limit } = pagination.success
    ? pagination.data
    : { page: 1, limit: 20 };

  const statusFilter = searchParams.get('status');
  const where: Record<string, unknown> = {};
  if (statusFilter) where.status = statusFilter;

  const [dbOrders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        items: true,
        user: true,
        deliveryTracking: true,
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.order.count({ where }),
  ]);

  const orders = dbOrders.map((ord: any) => {
    const addr =
      typeof ord.shippingAddress === 'object' && ord.shippingAddress !== null
        ? (ord.shippingAddress as Record<string, string>)
        : {};
    return {
      id: ord.id,
      orderNumber: ord.orderNumber,
      customerName: ord.user ? ord.user.fullName : 'Guest',
      customerEmail: ord.customerEmail,
      customerPhone: ord.customerPhone,
      street: addr.street || '',
      city: addr.city || '',
      postalCode: addr.postalCode || '',
      shippingMethod: ord.shippingMethod,
      paymentMethod: ord.paymentMethod,
      paymentStatus: ord.paymentStatus,
      subtotal: Number(ord.subtotal),
      shippingCost: Number(ord.shippingCost),
      totalAmount: Number(ord.totalAmount),
      status: ord.status,
      reviewRequested: ord.reviewRequested,
      createdAt: ord.createdAt.toISOString(),
      items: ord.items.map((item: any) => ({
        productId: item.productId,
        name: item.productName,
        price: Number(item.unitPrice),
        quantity: item.quantity,
        image: item.productImageUrl,
      })),
    };
  });

  return NextResponse.json({
    data: orders,
    pagination: paginationMeta(total, { page, limit }),
  });
}

export async function POST(request: Request) {
  try {
    // Rate limiting
    const headerStore = await headers();
    const ip = headerStore.get('x-forwarded-for') || 'unknown';
    const rl = rateLimitOrder(ip);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Too many orders. Please try again later.' },
        { status: 429 }
      );
    }

    // Validate input
    const body = await request.json();
    const parsed = CreateOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // ── Server-side price calculation ─────────────────────
    const productKeys = data.items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: {
        OR: [
          { id: { in: productKeys } },
          { sku: { in: productKeys } },
          { slug: { in: productKeys } },
        ],
        isActive: true,
        deletedAt: null,
      },
    });

    const productMap = new Map<string, any>();
    for (const p of products) {
      productMap.set(p.id, p);
      productMap.set(p.sku, p);
      productMap.set(p.slug, p);
    }

    // Verify all products exist
    for (const item of data.items) {
      if (!productMap.has(item.productId)) {
        return NextResponse.json(
          { error: `Product not found: ${item.productId}` },
          { status: 400 }
        );
      }
    }

    // Calculate totals from DB prices (NEVER trust the client)
    const subtotal = data.items.reduce((sum, item) => {
      const product = productMap.get(item.productId) as any;
      return sum + Number(product.price) * item.quantity;
    }, 0);

    const shippingCost =
      data.shippingMethod === 'Standard Delivery' && subtotal >= FREE_SHIPPING_THRESHOLD
        ? 0
        : SHIPPING_COSTS[data.shippingMethod] || 300;

    const totalAmount = subtotal + shippingCost;

    // ── Get or create user (checkout requires session) ───
    const session = await getSession();
    if (!session) {
      return NextResponse.json(
        { error: 'You must be signed in to place an order.' },
        { status: 401 }
      );
    }
    const userId = session.id;

    // ── Generate unique order & tracking numbers ──────────
    let orderNumber = '';
    let isUnique = false;
    let attempts = 0;
    while (!isUnique && attempts < 10) {
      const randomId = nanoid(6).toUpperCase();
      orderNumber = `CD-${randomId}`;
      const existing = await prisma.order.findUnique({
        where: { orderNumber },
      });
      if (!existing) {
        isUnique = true;
      }
      attempts++;
    }
    if (!isUnique) {
      orderNumber = `CD-${Date.now().toString().slice(-6)}-${nanoid(4).toUpperCase()}`;
    }

    const trackingNumber = `TRK-${nanoid(10).toUpperCase()}`;

    // ── Create order with stock check in a transaction ────
    const shippingAddress = {
      street: data.street,
      city: data.city,
      postalCode: data.postalCode,
      country: 'Pakistan',
      phone: data.customerPhone || '',
    };

    // Resolve all input items to use the absolute database UUID id
    const resolvedItems = data.items.map((item) => {
      const dbProduct = productMap.get(item.productId);
      return {
        productId: dbProduct.id,
        quantity: item.quantity,
      };
    });

    const dbOrder = await prisma.$transaction(async (tx: any) => {
      // 1. Fetch all products in the transaction in a single query (batch)
      const productsInTx = await tx.product.findMany({
        where: { id: { in: resolvedItems.map((i) => i.productId) } },
        select: { id: true, name: true, stockQuantity: true },
      });

      const productMapInTx = new Map<string, { id: string; name: string; stockQuantity: number }>(
        productsInTx.map((p: any) => [p.id, p])
      );

      // 2. Validate stock for all items
      for (const item of resolvedItems) {
        const product = productMapInTx.get(item.productId);
        if (!product || product.stockQuantity < item.quantity) {
          throw new Error(
            `Insufficient stock for "${product?.name || item.productId}". Available: ${product?.stockQuantity || 0}, Requested: ${item.quantity}`
          );
        }
      }

      // 3. Decrement stock for all items in parallel (concurrently)
      await Promise.all(
        resolvedItems.map((item) =>
          tx.product.update({
            where: { id: item.productId },
            data: { stockQuantity: { decrement: item.quantity } },
          })
        )
      );

      // Create the order
      const ord = await tx.order.create({
        data: {
          orderNumber,
          userId,
          customerEmail: data.customerEmail,
          customerPhone: data.customerPhone || null,
          subtotal,
          shippingCost,
          totalAmount,
          shippingAddress,
          billingAddress: shippingAddress,
          shippingMethod: data.shippingMethod,
          paymentMethod: 'cod',
          paymentStatus: 'pending',
          status: 'pending',
          items: {
            create: resolvedItems.map((item) => {
              const product = productMap.get(item.productId) as any;
              const imageList = Array.isArray(product.images)
                ? product.images
                : [];
              const primaryImage =
                imageList.length > 0
                  ? typeof imageList[0] === 'string'
                    ? imageList[0]
                    : (imageList[0] as Record<string, string>).url || ''
                  : '';

              return {
                productId: product.id,
                productName: product.name,
                productImageUrl: primaryImage,
                productSku: product.sku,
                quantity: item.quantity,
                unitPrice: Number(product.price),
                subtotal: Number(product.price) * item.quantity,
              };
            }),
          },
        },
        include: { items: true },
      });

      // Create delivery tracking
      await tx.deliveryTracking.create({
        data: {
          orderId: ord.id,
          status: 'pending',
          trackingNumber,
          courierName: 'TCS Express',
          estimatedDeliveryDate: new Date(
            Date.now() + 3 * 24 * 60 * 60 * 1000
          ),
          updates: [
            {
              timestamp: new Date().toISOString(),
              status: 'pending',
              location: 'Crochet Dwell Warehouse',
              note: 'Order details received, preparation started.',
            },
          ],
        },
      });

      return ord;
    });

    return NextResponse.json(
      {
        id: dbOrder.id,
        orderNumber: dbOrder.orderNumber,
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        subtotal: Number(dbOrder.subtotal),
        shippingCost: Number(dbOrder.shippingCost),
        totalAmount: Number(dbOrder.totalAmount),
        status: dbOrder.status,
        paymentStatus: dbOrder.paymentStatus,
        paymentMethod: dbOrder.paymentMethod,
        createdAt: dbOrder.createdAt.toISOString(),
        items: dbOrder.items.map((item: any) => ({
          productId: item.productId,
          name: item.productName,
          price: Number(item.unitPrice),
          quantity: item.quantity,
          image: item.productImageUrl,
        })),
      },
      { status: 201 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to create order';
    console.error('Order creation error:', error);

    // Stock errors are user-facing
    if (message.includes('Insufficient stock')) {
      return NextResponse.json({ error: message }, { status: 409 });
    }

    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
  }
}
