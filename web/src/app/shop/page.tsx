import { getStorefrontProducts } from '@/lib/prisma';
import ShopClient from './ShopClient';

// Cache the rendered page for 60s (background revalidation) — the catalog changes rarely.
export const revalidate = 60;

// Fetch products on the server so they ship in the initial HTML (no client fetch waterfall).
export default async function Shop() {
  const products = await getStorefrontProducts(100);
  return <ShopClient initialProducts={products} />;
}
