import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Manrope, Playfair_Display } from 'next/font/google';
import './globals.css';
import { CartProvider } from '@/components/CartContext';

const cormorant = Cormorant_Garamond({
  subsets: ['latin', 'latin-ext'],
  weight: ['600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin', 'latin-ext'],
  weight: ['600', '700'],
  variable: '--font-playfair',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-manrope',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0C0B09',
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'Urganch Zig‘ir Oshi',
  description:
    'Urganchda zig‘ir osh, Devzira, Chust, Lazer va boshqa milliy palovlar. Buyurtma asosida 40 daqiqada tayyor. Yetkazib berish mavjud. +998 97 513-01-48.',
  keywords: [
    'Urganch zig‘ir osh',
    'Urganch zig‘ir palov',
    'Urganch osh markazi',
    'Urganch palov',
    'Urganch osh dastavka',
    'Urganchda osh buyurtma qilish',
    'Xorazm zig‘ir oshi',
    'Urganch Devzira palov',
    'Urganch Chust oshi',
    'Urganch Lazer palov',
    'Urganch to‘y oshi',
    'Urganch milliy taomlar',
    'Mansurbek Yusupov',
    'Urganch Zig‘ir Oshi Markazi',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'uz_UZ',
    url: '/',
    siteName: 'Urganch Zig‘ir Oshi Markazi',
    title: 'Urganch Zig‘ir Oshi Markazi | Xorazm mehri. Haqiqiy osh ta’mi.',
    description:
      'Urganchda zig‘ir osh, Devzira, Chust, Lazer va boshqa milliy palovlar. Buyurtma asosida 40 daqiqada tayyor.',
    images: [
      {
        url: '/images/logo.png',
        width: 512,
        height: 512,
        alt: 'Urganch Zig‘ir Oshi Markazi rasmiy logotipi',
      },
      {
        url: '/images/zigir-osh.webp',
        width: 1200,
        height: 800,
        alt: 'Urganch Zig‘ir Oshi Markazi — Haqiqiy Xorazm zig‘ir oshi',
      },
    ],
  },
  icons: {
    icon: '/images/logo.png?v=2',
    shortcut: '/images/logo.png?v=2',
    apple: '/images/logo.png?v=2',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uz" className={`${cormorant.variable} ${playfair.variable} ${manrope.variable}`}>
      <body className="min-h-screen w-full max-w-full overflow-x-clip bg-[#0C0B09] text-[#FFF8ED] antialiased">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
