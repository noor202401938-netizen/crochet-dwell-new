import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const dbOrders = await prisma.order.findMany({
      include: {
        items: true,
        user: true,
        deliveryTracking: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    const orders = dbOrders.map((ord: any) => {
      const addr = typeof ord.shippingAddress === 'object' && ord.shippingAddress !== null ? (ord.shippingAddress as any) : {};
      return {
        id: ord.id,
        orderNumber: ord.orderNumber,
        customerName: ord.user ? ord.user.fullName : 'Anonymous',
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
        createdAt: ord.createdAt.toISOString(),
        items: ord.items.map((item: any) => ({
          productId: item.productId,
          name: item.productName,
          price: Number(item.unitPrice),
          quantity: item.quantity,
          image: item.productImageUrl
        }))
      };
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      items,
      customerName,
      customerEmail,
      customerPhone,
      street,
      city,
      postalCode,
      shippingMethod,
      paymentMethod,
      subtotal,
      shippingCost,
      totalAmount
    } = body;
    
    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }

    const user = await prisma.user.upsert({
      where: { email: customerEmail },
      update: { fullName: customerName, phone: customerPhone },
      create: {
        email: customerEmail,
        fullName: customerName,
        phone: customerPhone
      }
    });

    const orderNumber = `ORD-2026-${Math.floor(100000 + Math.random() * 900000)}`;

    const shippingAddress = {
      street: street || '',
      city: city || '',
      postalCode: postalCode || '',
      country: 'Pakistan',
      phone: customerPhone || ''
    };

    const paymentStatus = paymentMethod === 'stripe' || paymentMethod === 'jazzCash' || paymentMethod === 'easypaisa' ? 'completed' : 'pending';

    const dbOrder = await prisma.$transaction(async (tx) => {
      const ord = await tx.order.create({
        data: {
          orderNumber,
          userId: user.id,
          customerEmail,
          customerPhone,
          subtotal: Number(subtotal),
          shippingCost: Number(shippingCost),
          totalAmount: Number(totalAmount),
          shippingAddress,
          billingAddress: shippingAddress,
          shippingMethod,
          paymentMethod,
          paymentStatus,
          status: 'pending',
          items: {
            create: items.map((item: any) => ({
              productId: item.id || item.productId,
              productName: item.name,
              productImageUrl: item.image,
              productSku: item.sku || '',
              quantity: item.quantity,
              unitPrice: Number(item.price),
              subtotal: Number(item.price * item.quantity)
            }))
          }
        },
        include: {
          items: true
        }
      });

      await tx.deliveryTracking.create({
        data: {
          orderId: ord.id,
          status: 'pending',
          trackingNumber: `TRK-${Math.floor(100000 + Math.random() * 900000)}`,
          courierName: 'TCS Express',
          estimatedDeliveryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
          updates: [
            {
              timestamp: new Date().toISOString(),
              status: 'pending',
              location: 'Crochet Dwell Warehouse',
              note: 'Order details received, preparation started.'
            }
          ]
        }
      });

      return ord;
    });

    const formatted = {
      id: dbOrder.id,
      orderNumber: dbOrder.orderNumber,
      customerName,
      customerEmail,
      customerPhone,
      street,
      city,
      postalCode,
      shippingMethod,
      paymentMethod,
      paymentStatus: dbOrder.paymentStatus,
      subtotal: Number(dbOrder.subtotal),
      shippingCost: Number(dbOrder.shippingCost),
      totalAmount: Number(dbOrder.totalAmount),
      status: dbOrder.status,
      createdAt: dbOrder.createdAt.toISOString(),
      items: dbOrder.items.map((item: any) => ({
        productId: item.productId,
        name: item.productName,
        price: Number(item.unitPrice),
        quantity: item.quantity,
        image: item.productImageUrl
      }))
    };

    return NextResponse.json(formatted, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
  }
}
