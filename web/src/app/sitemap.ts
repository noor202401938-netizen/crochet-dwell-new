import { MetadataRoute } from 'next';
import prisma from '@/lib/prisma';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://crochetdwell.vercel.app';

  const staticPaths = [
    '',
    '/shop',
    '/blog',
    '/about',
    '/contact',
    '/faqs',
    '/shipping',
    '/returns',
    '/privacy-policy',
    '/track-order'
  ];

  const staticUrls = staticPaths.map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: path === '' ? 1.0 : 0.8
  }));

  if (!process.env.DATABASE_URL) {
    console.warn('DATABASE_URL is not set. Skipping database-driven sitemap generation during build.');
    return staticUrls;
  }

  try {
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        deletedAt: null
      },
      select: {
        slug: true,
        updatedAt: true
      }
    });

    const productUrls = products.map((prod: any) => ({
      url: `${baseUrl}/shop/${prod.slug}`,
      lastModified: prod.updatedAt,
      changeFrequency: 'weekly' as const,
      priority: 0.6
    }));

    return [...staticUrls, ...productUrls];
  } catch (error) {
    console.error('Failed to generate product sitemap entries:', error);
    return staticUrls;
  }
}
