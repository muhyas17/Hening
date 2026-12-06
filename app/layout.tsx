import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  title: 'Hening — Ruang Fluida Penenang Stres',
  description:
    'Kanvas fluida interaktif dengan panduan pernapasan dan suara alam generatif untuk meredakan stres dan menenangkan pikiran.',
  openGraph: {
    title: 'Hening — Ruang Fluida Penenang Stres',
    description:
      'Kanvas fluida interaktif dengan panduan pernapasan dan suara alam generatif untuk meredakan stres dan menenangkan pikiran.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Hening — Ruang Fluida Penenang Stres',
    description:
      'Kanvas fluida interaktif dengan panduan pernapasan dan suara alam generatif untuk meredakan stres dan menenangkan pikiran.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body
        className="font-sans antialiased selection:bg-teal-400/20 selection:text-teal-200 overflow-hidden overscroll-none"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
