import { notFound } from 'next/navigation';
import { getProductDetail } from '@/lib/prisma';
import ProductClient from './ProductClient';

export const revalidate = 60;

// Fetch product + reviews + similar on the server (no client fetch waterfall).
export default async function ProductDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getProductDetail(slug);
  if (!data) notFound();

  return (
    <ProductClient
      product={data.product}
      reviews={data.reviews}
      similar={data.similar}
    />
  );
}
