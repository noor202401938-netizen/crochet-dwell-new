import { NextResponse } from 'next/server';
import { unstable_cache } from 'next/cache';
import prisma, { formatProduct, formatReview, attachRatings } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { UpdateProductSchema } from '@/lib/validation';

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function findProduct(id: string) {
  const isUuid = UUID_RE.test(id);
  return prisma.product.findFirst({
    where: {
      OR: [
        ...(isUuid ? [{ id }] : []),
        { slug: id },
      ],
      deletedAt: null,
    },
    include: { category: true },
  });
}

// Cache the DB work per id/slug, same pattern as the list route. `revalidate`
// segment caching stampedes under load on a dynamic [id] handler; this doesn't.
// Returns null for missing products (cached too, so 404 floods skip the DB).
const getProductDetail = unstable_cache(
  async (idOrSlug: string) => {
    const dbProduct = await findProduct(idOrSlug);
    if (!dbProduct) return null;
    const [dbReviews, [withRatings]] = await Promise.all([
      prisma.review.findMany({
        where: { productId: dbProduct.id, isApproved: true },
        include: { user: true },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
      attachRatings([dbProduct]),
    ]);
    return {
      product: formatProduct(withRatings),
      reviews: dbReviews.map(formatReview),
    };
  },
  ['product-detail'],
  { revalidate: 60, tags: ['products'] }
);

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const detail = await getProductDetail(id);

    if (!detail) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(detail);
  } catch (error) {
    console.error('Product fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch product' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  // Admin-only
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const { id } = await params;
    const body = await request.json();

    const parsed = UpdateProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const dbProduct = await findProduct(id);
    if (!dbProduct) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    const data = parsed.data;
    const updated = await prisma.product.update({
      where: { id: dbProduct.id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.price !== undefined && { price: data.price }),
        ...(data.stockQuantity !== undefined && {
          stockQuantity: data.stockQuantity,
        }),
        ...(data.description !== undefined && {
          description: data.description,
        }),
        ...(data.longDescription !== undefined && {
          longDescription: data.longDescription,
        }),
        ...(data.material !== undefined && { material: data.material }),
        ...(data.dimensions !== undefined && { dimensions: data.dimensions }),
        ...(data.careInstructions !== undefined && {
          careInstructions: data.careInstructions,
        }),
        ...(data.tags !== undefined && { tags: data.tags }),
        ...(data.isActive !== undefined && { isActive: data.isActive }),
      },
      include: { category: true },
    });

    const [withRatings] = await attachRatings([updated]);
    return NextResponse.json(formatProduct(withRatings));
  } catch (error) {
    console.error('Product update error:', error);
    return NextResponse.json(
      { error: 'Failed to update product' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  // Admin-only
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const { id } = await params;
    const dbProduct = await findProduct(id);

    if (!dbProduct) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    await prisma.product.update({
      where: { id: dbProduct.id },
      data: { deletedAt: new Date(), isActive: false },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Product delete error:', error);
    return NextResponse.json(
      { error: 'Failed to delete product' },
      { status: 500 }
    );
  }
}
