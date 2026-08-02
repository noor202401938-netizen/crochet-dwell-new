import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { rateLimitApi } from '@/lib/rateLimit';
import { headers } from 'next/headers';
import { z } from 'zod';

const TrackOrderSchema = z.object({
  orderNumber: z.string().min(1),
  email: z.string().email(),
});

export async function POST(request: Request) {
  try {
    const headerStore = await headers();
    const ip = headerStore.get('x-forwarded-for') || 'unknown';
    const rl = rateLimitApi(ip);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = TrackOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { orderNumber, email } = parsed.data;

    // Find order matching both order number AND email (security: users can only track their own orders)
    const order = await prisma.order.findFirst({
      where: {
        orderNumber: {
          equals: orderNumber.trim(),
          mode: 'insensitive',
        },
        customerEmail: {
          equals: email.trim(),
          mode: 'insensitive',
        },
      },
      include: {
        items: true,
        deliveryTracking: true,
        user: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found. Please check your order number and email.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      orderNumber: order.orderNumber,
      customerName: order.user?.fullName || 'Valued Customer',
      status: order.status,
      placedAt: order.createdAt.toISOString(),
      estimatedDelivery: order.deliveryTracking?.estimatedDeliveryDate?.toISOString() || null,
      courier: order.deliveryTracking?.courierName || 'TCS Express',
      trackingNumber: order.deliveryTracking?.trackingNumber || null,
      city: (() => {
        const addr = typeof order.shippingAddress === 'object' && order.shippingAddress !== null
          ? (order.shippingAddress as Record<string, string>)
          : {};
        return addr.city || '';
      })(),
      items: order.items.map((item: any) => ({
        name: item.productName,
        qty: item.quantity,
        price: `Rs. ${Number(item.unitPrice).toLocaleString()}`,
      })),
      updates: order.deliveryTracking?.updates || [],
    });
  } catch (error) {
    console.error('Track order error:', error);
    return NextResponse.json(
      { error: 'Failed to look up order' },
      { status: 500 }
    );
  }
}
