import { PrismaClient, Prisma } from '@prisma/client';

const prismaClientSingleton = () => {
  return new PrismaClient();
};

declare const globalThis: {
  prismaGlobal: ReturnType<typeof prismaClientSingleton>;
} & typeof global;

const prisma = globalThis.prismaGlobal ?? prismaClientSingleton();

export default prisma;

if (process.env.NODE_ENV !== 'production') globalThis.prismaGlobal = prisma;

/* ─── Server-side data helpers ──────────────────────────────── */

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * Attach avg rating + review count to products using a single grouped
 * aggregate — avoids pulling every review row just to average it in JS.
 */
export async function attachRatings<T extends { id: string }>(
  products: T[]
): Promise<(T & { rating: number; reviewsCount: number })[]> {
  if (products.length === 0) return [];
  const grouped = await prisma.review.groupBy({
    by: ['productId'],
    where: { productId: { in: products.map((p) => p.id) }, isApproved: true },
    _avg: { rating: true },
    _count: { rating: true },
  });
  const byId = new Map(grouped.map((g) => [g.productId, g]));
  return products.map((p) => {
    const g = byId.get(p.id);
    return {
      ...p,
      rating: g?._avg.rating ? Number(g._avg.rating.toFixed(1)) : 0,
      reviewsCount: g?._count.rating ?? 0,
    };
  });
}

/** Fetch active storefront products, newest first. Call directly from Server Components. */
export async function getStorefrontProducts(limit = 100) {
  const dbProducts = await prisma.product.findMany({
    where: { isActive: true, deletedAt: null },
    orderBy: { createdAt: 'desc' },
    take: limit,
    include: { category: true },
  });
  return (await attachRatings(dbProducts)).map(formatProduct);
}

/** Full product-detail payload (product + approved reviews + similar) for the [slug] page. */
export async function getProductDetail(idOrSlug: string) {
  const isUuid = UUID_RE.test(idOrSlug);
  const dbProduct = await prisma.product.findFirst({
    where: {
      OR: [...(isUuid ? [{ id: idOrSlug }] : []), { slug: idOrSlug }],
      deletedAt: null,
    },
    include: { category: true },
  });
  if (!dbProduct) return null;

  const [withRatings] = await attachRatings([dbProduct]);

  const [dbReviews, simDb] = await Promise.all([
    prisma.review.findMany({
      where: { productId: dbProduct.id, isApproved: true },
      include: { user: true },
      orderBy: { createdAt: 'desc' },
      take: 20,
    }),
    dbProduct.categoryId
      ? prisma.product.findMany({
          where: {
            categoryId: dbProduct.categoryId,
            id: { not: dbProduct.id },
            isActive: true,
            deletedAt: null,
          },
          include: { category: true },
          take: 4,
        })
      : Promise.resolve([]),
  ]);

  return {
    product: formatProduct(withRatings),
    reviews: dbReviews.map(formatReview),
    similar: (await attachRatings(simDb)).map(formatProduct),
  };
}

/* ─── Format Helpers ────────────────────────────────────────── */

interface ImageEntry {
  url: string;
  alt_text?: string;
  is_primary?: boolean;
  display_order?: number;
}

export function formatProduct(p: any) {
  const price = p.price ? Number(p.price) : 0;

  let imageList: string[] = [];
  if (Array.isArray(p.images)) {
    imageList = (p.images as unknown as (string | ImageEntry)[])
      .map((img) => (typeof img === 'string' ? img : img.url))
      .filter(Boolean);
  } else if (p.images && typeof p.images === 'object') {
    const imgObj = p.images as unknown as ImageEntry;
    if (imgObj.url) imageList = [imgObj.url];
  }
  const image = imageList[0] || '/images/placeholder.png';

  let rating = 0;
  let reviewsCount = 0;
  if (typeof p.rating === 'number' && typeof p.reviewsCount === 'number') {
    // Precomputed by attachRatings() — the preferred path.
    rating = p.rating;
    reviewsCount = p.reviewsCount;
  } else if (p.reviews && p.reviews.length > 0) {
    const totalRating = p.reviews.reduce((acc: number, r: any) => acc + r.rating, 0);
    rating = Number((totalRating / p.reviews.length).toFixed(1));
    reviewsCount = p.reviews.length;
  }

  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description || '',
    longDescription: p.longDescription || '',
    price,
    stockQuantity: p.stockQuantity,
    sku: p.sku,
    image,
    images: imageList.length > 0 ? imageList : [image],
    category: p.category ? p.category.name : 'Uncategorized',
    categoryId: p.category ? p.category.id : null,
    rating,
    reviewsCount,
    material: p.material || '',
    dimensions: p.dimensions || '',
    careInstructions: p.careInstructions || '',
    isActive: p.isActive,
    tags: p.tags || [],
  };
}

export function formatReview(r: any) {
  return {
    id: r.id,
    productId: r.productId,
    authorName: r.user.fullName,
    rating: r.rating,
    title: r.title,
    content: r.content || '',
    isApproved: r.isApproved,
    createdAt: r.createdAt.toISOString(),
  };
}
