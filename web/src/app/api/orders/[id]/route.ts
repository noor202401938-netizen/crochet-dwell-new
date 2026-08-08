import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAdmin, getSession } from '@/lib/auth';
import { UpdateOrderStatusSchema } from '@/lib/validation';

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function findOrder(id: string) {
  const isUuid = UUID_RE.test(id);
  return prisma.order.findFirst({
    where: {
      OR: [
        ...(isUuid ? [{ id }] : []),
        { orderNumber: id },
      ],
    },
    include: {
      items: true,
      user: true,
      deliveryTracking: true,
    },
  });
}

function formatOrder(ord: NonNullable<Awaited<ReturnType<typeof findOrder>>>) {
  const addr =
    typeof ord.shippingAddress === 'object' && ord.shippingAddress !== null
      ? (ord.shippingAddress as Record<string, string>)
      : {};

  let trackingInfo = null;
  if (ord.deliveryTracking) {
    trackingInfo = {
      courier: ord.deliveryTracking.courierName || 'TCS Express',
      trackingNumber: ord.deliveryTracking.trackingNumber || '',
      estimatedDelivery: ord.deliveryTracking.estimatedDeliveryDate
        ? ord.deliveryTracking.estimatedDeliveryDate.toISOString()
        : '',
      status: ord.deliveryTracking.status,
      updates: ord.deliveryTracking.updates || [],
    };
  }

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
    trackingInfo,
    items: ord.items.map((item: any) => ({
      productId: item.productId,
      name: item.productName,
      price: Number(item.unitPrice),
      quantity: item.quantity,
      image: item.productImageUrl,
    })),
  };
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await getSession();

    const ord = await findOrder(id);
    if (!ord) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    // Non-admin users can only see their own orders
    if (!session?.isAdmin && ord.userId !== session?.id) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(formatOrder(ord));
  } catch (error) {
    console.error('Order fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch order' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  // Admin-only
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const { id } = await params;
    const body = await request.json();

    const parsed = UpdateOrderStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { status, paymentStatus } = parsed.data;

    const ord = await findOrder(id);
    if (!ord) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    const updated = await prisma.order.update({
      where: { id: ord.id },
      data: {
        status,
        ...(paymentStatus && { paymentStatus }),
        statusUpdatedAt: new Date(),
        ...(status === 'shipped' && { 
          shippedAt: new Date(),
          reviewRequested: true 
        }),
        ...(status === 'delivered' && { deliveredAt: new Date() }),
        ...(status === 'cancelled' && { cancelledAt: new Date() }),
      },
      include: {
        items: true,
        user: true,
        deliveryTracking: true,
      },
    });

    // Update delivery tracking
    if (updated.deliveryTracking) {
      let trackingStatus = 'pending';
      if (status === 'processing') trackingStatus = 'processing';
      if (status === 'shipped') trackingStatus = 'shipped';
      if (status === 'delivered') trackingStatus = 'delivered';
      if (status === 'cancelled') trackingStatus = 'failed';

      const existingUpdates = Array.isArray(updated.deliveryTracking.updates)
        ? (updated.deliveryTracking.updates as any[])
        : [];

      await prisma.deliveryTracking.update({
        where: { id: updated.deliveryTracking.id },
        data: {
          status: trackingStatus,
          ...(status === 'delivered' && {
            actualDeliveryDate: new Date(),
          }),
          updates: [
            ...existingUpdates,
            {
              timestamp: new Date().toISOString(),
              status: trackingStatus,
              location:
                status === 'delivered'
                  ? 'Customer Address'
                  : 'Crochet Dwell Hub',
              note: `Order status updated to ${status}.`,
            },
          ] as any,
        },
      });
    }

    return NextResponse.json(formatOrder(updated));
  } catch (error) {
    console.error('Order update error:', error);
    return NextResponse.json(
      { error: 'Failed to update order' },
      { status: 500 }
    );
  }
}
