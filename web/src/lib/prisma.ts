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

/* ─── Format Helpers ────────────────────────────────────────── */

type ProductWithRelations = Prisma.ProductGetPayload<{
  include: {
    category: true;
    reviews: { select: { rating: true } };
  };
}>;

interface ImageEntry {
  url: string;
  alt_text?: string;
  is_primary?: boolean;
  display_order?: number;
}

export function formatProduct(p: ProductWithRelations) {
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
  if (p.reviews && p.reviews.length > 0) {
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

type ReviewWithUser = Prisma.ReviewGetPayload<{
  include: { user: true };
}>;

export function formatReview(r: ReviewWithUser) {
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
