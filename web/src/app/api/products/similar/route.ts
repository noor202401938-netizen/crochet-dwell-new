import { NextResponse } from 'next/server';
import { dbMock } from '@/lib/dbMock';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') || '';
    const exclude = searchParams.get('exclude') || '';
    const limit = parseInt(searchParams.get('limit') || '4', 10);

    const similar = dbMock.getSimilarProducts(exclude, category, limit);
    return NextResponse.json(similar);
  } catch {
    return NextResponse.json({ error: 'Failed to fetch similar products' }, { status: 500 });
  }
}
