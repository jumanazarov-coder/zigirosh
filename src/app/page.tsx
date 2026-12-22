import React from 'react';
import { getPublicSiteData } from '@/lib/db/repository';
import { PublicStorefront } from '@/components/PublicStorefront';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const data = await getPublicSiteData();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: data.settings.business_name,
    servesCuisine: 'Uzbek National Cuisine',
    founder: {
      '@type': 'Person',
      name: data.settings.founder_name,
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Shermatlar mahallasi, Mirishkorlar 5-berk ko‘chasi, 13',
      addressLocality: 'Urganch',
      addressRegion: 'Xorazm viloyati',
      addressCountry: 'UZ',
    },
    telephone: data.settings.primary_phone,
    openingHours: 'Mo-Su 08:30-22:30',
    sameAs: [data.settings.instagram_main_url, data.settings.instagram_chef_url],
    hasMap: data.settings.yandex_maps_url,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PublicStorefront initialData={data} />
    </>
  );
}
