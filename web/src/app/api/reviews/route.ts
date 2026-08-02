import { NextResponse } from 'next/server';
import prisma, { formatReview } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');

    const where: any = {
      isApproved: true
    };
    if (productId) {
      where.productId = productId;
    }

    const dbReviews = await prisma.review.findMany({
      where,
      include: {
        user: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json(dbReviews.map(formatReview));
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch reviews' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { productId, authorName, rating, title, content } = body;
    
    if (!productId || !authorName || !rating || !title) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const email = `${authorName.toLowerCase().replace(/[^a-z0-9]+/g, '')}@example.com`;
    const user = await prisma.user.upsert({
      where: { email },
      update: { fullName: authorName },
      create: {
        email,
        fullName: authorName
      }
    });

    const dbReview = await prisma.review.create({
      data: {
        productId,
        userId: user.id,
        rating: parseInt(rating, 10),
        title,
        content: content || '',
        isApproved: true
      },
      include: {
        user: true
      }
    });

    return NextResponse.json(formatReview(dbReview), { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to create review' }, { status: 500 });
  }
}
