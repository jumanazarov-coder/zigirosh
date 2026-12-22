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
  title: 'Urganç Ziğir Oşi',
  description:
    'Urgançda ziğir oş, Devzira, Çust, Lazer va boşqa milliy palovlar. Buyurtma asosida 40 daqiqada tayyor. Yetkazib beriş mavjud. +998 97 513-01-48.',
  keywords: [
    'Urganç ziğir oş',
    'Urganç ziğir palov',
    'Urganç oş markazi',
    'Urganç palov',
    'Urganç oş dastavka',
    'Urgançda oş buyurtma qiliş',
    'Xorazm ziğir oşi',
    'Urganç Devzira palov',
    'Urganç Çust oşi',
    'Urganç Lazer palov',
    'Urganç töy oşi',
    'Urganç milliy taomlar',
    'Mansurbek Yusupov',
    'Urganç Ziğir Oşi Markazi',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'uz_UZ',
    url: '/',
    siteName: 'Urganç Ziğir Oşi Markazi',
    title: 'Urganç Ziğir Oşi Markazi | Xorazm mehri. Haqiqiy oş taʼmi.',
    description:
      'Urgançda ziğir oş, Devzira, Çust, Lazer va boşqa milliy palovlar. Buyurtma asosida 40 daqiqada tayyor.',
    images: [
      {
        url: '/images/logo.png',
        width: 512,
        height: 512,
        alt: 'Urganç Ziğir Oşi Markazi rasmiy logotipi',
      },
      {
        url: '/images/zigir-osh.webp',
        width: 1200,
        height: 800,
        alt: 'Urganç Ziğir Oşi Markazi — Haqiqiy Xorazm ziğir oşi',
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
