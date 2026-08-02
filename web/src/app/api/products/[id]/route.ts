import { NextResponse } from 'next/server';
import prisma, { formatProduct, formatReview } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);

    const dbProduct = await prisma.product.findFirst({
      where: {
        OR: [
          isUuid ? { id } : undefined,
          { slug: id }
        ].filter(Boolean) as any,
        deletedAt: null
      },
      include: {
        category: true,
        reviews: {
          where: { isApproved: true },
          select: { rating: true }
        }
      }
    });

    if (!dbProduct) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const dbReviews = await prisma.review.findMany({
      where: {
        productId: dbProduct.id,
        isApproved: true
      },
      include: {
        user: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json({
      product: formatProduct(dbProduct),
      reviews: dbReviews.map(formatReview)
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch product' }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);

    const dbProduct = await prisma.product.findFirst({
      where: {
        OR: [
          isUuid ? { id } : undefined,
          { slug: id }
        ].filter(Boolean) as any,
        deletedAt: null
      }
    });

    if (!dbProduct) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const updated = await prisma.product.update({
      where: { id: dbProduct.id },
      data: {
        name: body.name,
        price: body.price !== undefined ? Number(body.price) : undefined,
        stockQuantity: body.stockQuantity !== undefined ? Number(body.stockQuantity) : undefined,
        description: body.description,
        longDescription: body.longDescription,
        material: body.material,
        dimensions: body.dimensions,
        careInstructions: body.careInstructions,
        tags: body.tags
      },
      include: {
        category: true,
        reviews: {
          where: { isApproved: true },
          select: { rating: true }
        }
      }
    });

    return NextResponse.json(formatProduct(updated));
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);

    const dbProduct = await prisma.product.findFirst({
      where: {
        OR: [
          isUuid ? { id } : undefined,
          { slug: id }
        ].filter(Boolean) as any,
        deletedAt: null
      }
    });

    if (!dbProduct) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    await prisma.product.update({
      where: { id: dbProduct.id },
      data: { deletedAt: new Date(), isActive: false }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
  }
}
