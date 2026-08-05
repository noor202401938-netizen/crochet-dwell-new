import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const { id } = await params;
    const body = await request.json();
    const { status, refundAmount, adminComment } = body;

    if (!status || !['approved', 'rejected'].includes(status)) {
      return NextResponse.json(
        { error: 'Status must be either approved or rejected' },
        { status: 400 }
      );
    }

    const returnRequest = await prisma.returnRequest.findUnique({
      where: { id },
      include: { order: true },
    });

    if (!returnRequest) {
      return NextResponse.json(
        { error: 'Return request not found' },
        { status: 404 }
      );
    }

    const finalRefundAmount = status === 'approved' ? Number(refundAmount || 0) : 0;

    // Update in a transaction to keep consistency
    const updated = await prisma.$transaction(async (tx) => {
      // 1. Update ReturnRequest
      const req = await tx.returnRequest.update({
        where: { id },
        data: {
          status,
          refundAmount: finalRefundAmount,
          adminComment: adminComment || null,
        },
      });

      // 2. Update Order's payment status to refunded if approved
      if (status === 'approved') {
        await tx.order.update({
          where: { id: returnRequest.orderId },
          data: {
            paymentStatus: 'refunded',
          },
        });
      }

      return req;
    });

    return NextResponse.json({ returnRequest: updated });
  } catch (error: any) {
    console.error('Resolve return request error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update return request' },
      { status: 500 }
    );
  }
}
