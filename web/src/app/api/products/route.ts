import { NextResponse } from 'next/server';
import prisma, { formatProduct } from '@/lib/prisma';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const sort = searchParams.get('sort');

    const where: any = {
      isActive: true,
      deletedAt: null
    };

    if (category && category !== 'All') {
      where.category = {
        name: {
          equals: category,
          mode: 'insensitive'
        }
      };
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { tags: { has: search } }
      ];
    }

    const orderBy: any = [];
    if (sort === 'price-asc') {
      orderBy.push({ price: 'asc' });
    } else if (sort === 'price-desc') {
      orderBy.push({ price: 'desc' });
    }

    const dbProducts = await prisma.product.findMany({
      where,
      orderBy,
      include: {
        category: true,
        reviews: {
          where: { isApproved: true },
          select: { rating: true }
        }
      }
    });

    let products = dbProducts.map(formatProduct);

    if (sort === 'rating') {
      products.sort((a: any, b: any) => b.rating - a.rating);
    }

    return NextResponse.json(products);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    let categoryId = undefined;
    if (body.category) {
      const slug = body.category.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const cat = await prisma.productCategory.upsert({
        where: { name: body.category },
        update: {},
        create: {
          name: body.category,
          slug
        }
      });
      categoryId = cat.id;
    }

    const imageList = body.images || (body.image ? [body.image] : []);
    const imageJson = imageList.map((url: string, index: number) => ({
      url,
      alt_text: body.name,
      is_primary: index === 0,
      display_order: index
    }));

    const dbProduct = await prisma.product.create({
      data: {
        name: body.name,
        slug: body.slug || body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description: body.description || '',
        longDescription: body.longDescription || '',
        price: body.price || 0.00,
        stockQuantity: body.stockQuantity || 10,
        sku: body.sku || `CD-SKU-${Date.now()}`,
        material: body.material || '',
        dimensions: body.dimensions || '',
        careInstructions: body.careInstructions || '',
        tags: body.tags || [],
        isActive: true,
        categoryId,
        images: imageJson
      },
      include: {
        category: true,
        reviews: {
          where: { isApproved: true },
          select: { rating: true }
        }
      }
    });

    return NextResponse.json(formatProduct(dbProduct), { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}
