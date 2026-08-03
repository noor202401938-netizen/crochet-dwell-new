import { NextResponse } from 'next/server';
import prisma, { formatReview } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { CreateReviewSchema, PaginationSchema, paginationMeta } from '@/lib/validation';
import { rateLimitReview } from '@/lib/rateLimit';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');

    const pagination = PaginationSchema.safeParse({
      page: searchParams.get('page'),
      limit: searchParams.get('limit'),
    });
    const { page, limit } = pagination.success
      ? pagination.data
      : { page: 1, limit: 20 };

    const where: Record<string, unknown> = {
      isApproved: true,
    };
    if (productId) {
      where.productId = productId;
    }

    const [dbReviews, total] = await Promise.all([
      prisma.review.findMany({
        where,
        include: { user: true },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.review.count({ where }),
    ]);

    return NextResponse.json({
      data: dbReviews.map(formatReview),
      pagination: paginationMeta(total, { page, limit }),
    });
  } catch (error) {
    console.error('Reviews fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reviews' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  // Must be logged in to review
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  // Rate limit per user
  const rl = rateLimitReview(auth.user.id);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many reviews. Please try again later.' },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = CreateReviewSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const { productId, rating, title, content } = parsed.data;

    // Verify product exists
    const product = await prisma.product.findUnique({
      where: { id: productId, isActive: true },
    });
    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    // Check if user already reviewed this product
    const existing = await prisma.review.findFirst({
      where: { productId, userId: auth.user.id, deletedAt: null },
    });
    if (existing) {
      return NextResponse.json(
        { error: 'You have already reviewed this product' },
        { status: 409 }
      );
    }

    const dbReview = await prisma.review.create({
      data: {
        productId,
        userId: auth.user.id,
        rating,
        title,
        content: content || '',
        isApproved: true, // Instantly sync and show on website
        isVerifiedPurchase: true,
      },
      include: { user: true },
    });

    return NextResponse.json(formatReview(dbReview), { status: 201 });
  } catch (error) {
    console.error('Review creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create review' },
      { status: 500 }
    );
  }
}
