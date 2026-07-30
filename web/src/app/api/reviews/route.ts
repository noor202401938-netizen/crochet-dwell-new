import { NextResponse } from 'next/server';
import { dbMock } from '@/lib/dbMock';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('productId');
    const reviews = dbMock.getReviews(productId || undefined);
    return NextResponse.json(reviews);
  } catch (error) {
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

    const newReview = dbMock.createReview({
      productId,
      authorName,
      rating: parseInt(rating),
      title,
      content: content || ''
    });

    return NextResponse.json(newReview, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create review' }, { status: 500 });
  }
}
