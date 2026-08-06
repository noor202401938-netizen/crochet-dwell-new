import { NextResponse } from 'next/server';
import { unstable_cache } from 'next/cache';
import { nanoid } from 'nanoid';
import prisma from '@/lib/prisma';
import { formatProduct, attachRatings } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { CreateProductSchema, PaginationSchema, paginationMeta } from '@/lib/validation';

// The route stays dynamic (it reads searchParams), so segment `revalidate` can't
// cache it. Cache the DB work instead, keyed by the query params, so identical
// reads within 60s skip Postgres entirely — the measured throughput bottleneck.
const getProducts = unstable_cache(
  async (where: Record<string, unknown>, orderBy: Record<string, string>[], page: number, limit: number) => {
    const [dbProducts, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: { category: true },
      }),
      prisma.product.count({ where }),
    ]);
    const products = (await attachRatings(dbProducts)).map(formatProduct);
    return { products, total };
  },
  ['products-list'],
  { revalidate: 60, tags: ['products'] }
);

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const sort = searchParams.get('sort');

    const pagination = PaginationSchema.safeParse({
      page: searchParams.get('page'),
      limit: searchParams.get('limit'),
    });
    const { page, limit } = pagination.success
      ? pagination.data
      : { page: 1, limit: 20 };

    const where: Record<string, unknown> = {
      isActive: true,
      deletedAt: null,
    };

    if (category && category !== 'All') {
      where.category = {
        name: {
          equals: category,
          mode: 'insensitive',
        },
      };
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { tags: { has: search } },
      ];
    }

    const orderBy: Record<string, string>[] = [];
    if (sort === 'price-asc') {
      orderBy.push({ price: 'asc' });
    } else if (sort === 'price-desc') {
      orderBy.push({ price: 'desc' });
    }

    const { products, total } = await getProducts(where, orderBy, page, limit);

    if (sort === 'rating') {
      products.sort((a: any, b: any) => b.rating - a.rating);
    }

    return NextResponse.json({
      data: products,
      pagination: paginationMeta(total, { page, limit }),
    });
  } catch (error) {
    console.error('Products fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  // Admin-only
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = CreateProductSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const data = parsed.data;

    let categoryId: string | undefined;
    if (data.category) {
      const slug = data.category.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const cat = await prisma.productCategory.upsert({
        where: { name: data.category },
        update: {},
        create: { name: data.category, slug },
      });
      categoryId = cat.id;
    }

    const imageList = data.images || (data.image ? [data.image] : []);
    const imageJson = imageList.map((url, index) => ({
      url,
      alt_text: data.name,
      is_primary: index === 0,
      display_order: index,
    }));

    const dbProduct = await prisma.product.create({
      data: {
        name: data.name,
        slug:
          data.slug ||
          data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description: data.description,
        longDescription: data.longDescription,
        price: data.price,
        stockQuantity: data.stockQuantity,
        sku: `CD-${nanoid(8).toUpperCase()}`,
        material: data.material,
        dimensions: data.dimensions,
        careInstructions: data.careInstructions,
        tags: data.tags || [],
        isActive: true,
        categoryId,
        images: imageJson,
      },
      include: { category: true },
    });

    const [withRatings] = await attachRatings([dbProduct]);
    return NextResponse.json(formatProduct(withRatings), { status: 201 });
  } catch (error) {
    console.error('Product creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    );
  }
}
