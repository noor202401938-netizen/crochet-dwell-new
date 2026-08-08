import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const { orderId } = await request.json();

    if (!orderId) {
      return NextResponse.json({ error: 'Order ID is required' }, { status: 400 });
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { user: true, items: true },
    });

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    // Set reviewRequested to true in database
    await prisma.order.update({
      where: { id: order.id },
      data: { reviewRequested: true },
    });

    console.log(`[ADMIN ACTION] Review request added to dashboard for order #${order.orderNumber} (User: ${order.customerEmail})`);

    return NextResponse.json({
      success: true,
      message: `Review request added to user dashboard for order #${order.orderNumber}`,
      reviewLink: `/orders/${order.id}`,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to request review' }, { status: 500 });
  }
}
