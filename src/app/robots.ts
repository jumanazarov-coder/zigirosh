import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  return {
    rules: {
      userAgent: '*',
      allow: ['/', '/maxfiylik'],
      disallow: ['/admin', '/admin/', '/buyurtma/', '/api/'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
