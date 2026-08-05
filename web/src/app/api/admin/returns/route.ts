import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const returnRequests = await prisma.returnRequest.findMany({
      include: {
        order: {
          include: {
            user: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Format output
    const formatted = returnRequests.map((req) => ({
      id: req.id,
      orderId: req.orderId,
      orderNumber: req.order.orderNumber,
      customerName: req.order.user ? req.order.user.fullName : 'Guest',
      customerEmail: req.order.customerEmail,
      customerPhone: req.order.customerPhone,
      reason: req.reason,
      explanation: req.explanation,
      status: req.status,
      refundAmount: Number(req.refundAmount),
      adminComment: req.adminComment,
      items: req.items,
      createdAt: req.createdAt.toISOString(),
      updatedAt: req.updatedAt.toISOString(),
    }));

    return NextResponse.json({ data: formatted });
  } catch (error: any) {
    console.error('Fetch admin returns error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch return requests' },
      { status: 500 }
    );
  }
}
