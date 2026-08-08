import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import prisma, { formatReview } from '@/lib/prisma';

// GET all reviews (including pending/unapproved) for admin
export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const reviews = await prisma.review.findMany({
      where: { deletedAt: null },
      include: { user: true, product: true },
      orderBy: { createdAt: 'desc' },
    });

    const formatted = reviews.map((r) => ({
      id: r.id,
      productId: r.productId,
      productName: (r as any).product?.name || 'Unknown Product',
      authorName: r.isAnonymous ? 'Anonymous' : r.user?.fullName || 'Customer',
      authorEmail: r.user?.email || '',
      rating: r.rating,
      title: r.title,
      content: r.content,
      isApproved: r.isApproved,
      isVerifiedPurchase: r.isVerifiedPurchase,
      createdAt: r.createdAt.toISOString(),
    }));

    return NextResponse.json({ data: formatted });
  } catch (error: any) {
    console.error('Admin fetch reviews error:', error);
    return NextResponse.json({ error: 'Failed to fetch reviews' }, { status: 500 });
  }
}
