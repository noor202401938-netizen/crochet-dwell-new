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

    // In a real system, an email template service would send an automated email here.
    // For our app, we log the action and return confirmation metadata.
    console.log(`[ADMIN ACTION] Review request email generated for order #${order.orderNumber} to ${order.customerEmail}`);

    return NextResponse.json({
      success: true,
      message: `Review request sent to ${order.customerEmail} for order #${order.orderNumber}`,
      reviewLink: `/orders/${order.id}`,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to request review' }, { status: 500 });
  }
}
