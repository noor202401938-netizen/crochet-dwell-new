import { NextResponse } from 'next/server';
import prisma, { formatProduct } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') || '';
    const exclude = searchParams.get('exclude') || '';
    const limit = parseInt(searchParams.get('limit') || '4', 10);

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(exclude);

    const dbProducts = await prisma.product.findMany({
      where: {
        category: {
          name: {
            equals: category,
            mode: 'insensitive'
          }
        },
        NOT: isUuid ? { id: exclude } : { slug: exclude },
        isActive: true,
        deletedAt: null
      },
      take: limit,
      include: {
        category: true,
        reviews: {
          where: { isApproved: true },
          select: { rating: true }
        }
      }
    });

    return NextResponse.json(dbProducts.map(formatProduct));
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch similar products' }, { status: 500 });
  }
}
