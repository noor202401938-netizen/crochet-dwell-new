import { PrismaClient } from '@prisma/client';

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

interface ProductFromDb {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  longDescription: string | null;
  price: any; // Decimal
  stockQuantity: number;
  sku: string;
  images: any; // JSON
  material: string | null;
  dimensions: string | null;
  careInstructions: string | null;
  tags: string[];
  isActive: boolean;
  category?: {
    id: string;
    name: string;
  } | null;
  reviews?: {
    rating: number;
  }[];
}

export function formatProduct(p: ProductFromDb) {
  const price = p.price ? Number(p.price) : 0;
  
  let imageList: string[] = [];
  if (Array.isArray(p.images)) {
    imageList = p.images.map((img: any) => typeof img === 'string' ? img : img.url).filter(Boolean);
  } else if (p.images && typeof p.images === 'object') {
    const imgObj = p.images as any;
    if (imgObj.url) imageList = [imgObj.url];
  }
  const image = imageList[0] || '/images/placeholder.png';

  let rating = 0;
  let reviewsCount = 0;
  if (p.reviews && p.reviews.length > 0) {
    const totalRating = p.reviews.reduce((acc, r) => acc + r.rating, 0);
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
    tags: p.tags || []
  };
}

interface ReviewFromDb {
  id: string;
  productId: string;
  rating: number;
  title: string;
  content: string | null;
  isApproved: boolean;
  createdAt: Date;
  user: {
    fullName: string;
  };
}

export function formatReview(r: ReviewFromDb) {
  return {
    id: r.id,
    productId: r.productId,
    authorName: r.user.fullName,
    rating: r.rating,
    title: r.title,
    content: r.content || '',
    isApproved: r.isApproved,
    createdAt: r.createdAt.toISOString()
  };
}
