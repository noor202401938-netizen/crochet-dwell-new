import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);

    const ord = await prisma.order.findFirst({
      where: {
        OR: [
          isUuid ? { id } : undefined,
          { orderNumber: id }
        ].filter(Boolean) as any
      },
      include: {
        items: true,
        user: true,
        deliveryTracking: true
      }
    });

    if (!ord) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const addr = typeof ord.shippingAddress === 'object' && ord.shippingAddress !== null ? (ord.shippingAddress as any) : {};
    
    let trackingInfo = null;
    if (ord.deliveryTracking) {
      trackingInfo = {
        courier: ord.deliveryTracking.courierName || 'TCS Express',
        trackingNumber: ord.deliveryTracking.trackingNumber || '',
        estimatedDelivery: ord.deliveryTracking.estimatedDeliveryDate ? ord.deliveryTracking.estimatedDeliveryDate.toLocaleDateString('en-PK', { dateStyle: 'long' }) : '',
        status: ord.deliveryTracking.status,
        updates: ord.deliveryTracking.updates || []
      };
    }

    const formatted = {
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
      trackingInfo,
      items: ord.items.map((item: any) => ({
        productId: item.productId,
        name: item.productName,
        price: Number(item.unitPrice),
        quantity: item.quantity,
        image: item.productImageUrl
      }))
    };

    return NextResponse.json(formatted);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch order' }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, paymentStatus } = body;

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);

    const ord = await prisma.order.findFirst({
      where: {
        OR: [
          isUuid ? { id } : undefined,
          { orderNumber: id }
        ].filter(Boolean) as any
      }
    });

    if (!ord) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const updated = await prisma.order.update({
      where: { id: ord.id },
      data: {
        status: status || undefined,
        paymentStatus: paymentStatus || undefined
      },
      include: {
        items: true,
        user: true,
        deliveryTracking: true
      }
    });

    if (status && updated.deliveryTracking) {
      let trackingStatus = 'pending';
      if (status === 'processing') trackingStatus = 'processing';
      if (status === 'shipped') trackingStatus = 'shipped';
      if (status === 'delivered') trackingStatus = 'delivered';
      if (status === 'cancelled') trackingStatus = 'failed';

      const existingUpdates = Array.isArray(updated.deliveryTracking.updates) ? (updated.deliveryTracking.updates as any[]) : [];
      const newUpdates = [
        ...existingUpdates,
        {
          timestamp: new Date().toISOString(),
          status: trackingStatus,
          location: status === 'delivered' ? 'Customer Address' : 'Crochet Dwell Hub',
          note: `Order status updated to ${status}.`
        }
      ];

      await prisma.deliveryTracking.update({
        where: { id: updated.deliveryTracking.id },
        data: {
          status: trackingStatus,
          updates: newUpdates
        }
      });
    }

    const addr = typeof updated.shippingAddress === 'object' && updated.shippingAddress !== null ? (updated.shippingAddress as any) : {};

    const formatted = {
      id: updated.id,
      orderNumber: updated.orderNumber,
      customerName: updated.user ? updated.user.fullName : 'Anonymous',
      customerEmail: updated.customerEmail,
      customerPhone: updated.customerPhone,
      street: addr.street || '',
      city: addr.city || '',
      postalCode: addr.postalCode || '',
      shippingMethod: updated.shippingMethod,
      paymentMethod: updated.paymentMethod,
      paymentStatus: updated.paymentStatus,
      subtotal: Number(updated.subtotal),
      shippingCost: Number(updated.shippingCost),
      totalAmount: Number(updated.totalAmount),
      status: updated.status,
      createdAt: updated.createdAt.toISOString(),
      items: updated.items.map((item: any) => ({
        productId: item.productId,
        name: item.productName,
        price: Number(item.unitPrice),
        quantity: item.quantity,
        image: item.productImageUrl
      }))
    };

    return NextResponse.json(formatted);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 });
  }
}
