import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { ServiceWorkerRegister } from '@/components/pwa/ServiceWorkerRegister';

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Имперский блок // АСС «СКИПЕТР»',
  description:
    'Единый цифровой штаб, реестр личного состава и кадрово-уставная платформа 8-го Оперативно-тактического объединения «Имперский блок»',
  applicationName: 'Имперский блок',
  manifest: '/manifest.json',
  icons: {
    icon: '/A5FDC5A8-C9A8-48F3-9E8F-C50883E84C80.jpeg',
    shortcut: '/A5FDC5A8-C9A8-48F3-9E8F-C50883E84C80.jpeg',
    apple: '/A5FDC5A8-C9A8-48F3-9E8F-C50883E84C80.jpeg',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Имперский блок',
  },
};

export const viewport: Viewport = {
  themeColor: '#121316',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru" className={`${inter.variable} ${jetbrainsMono.variable} dark`}>
      <body className="min-h-screen bg-[#121316] bg-tactical-grid bg-grid-24 text-[#F2F2F2] font-sans antialiased selection:bg-[#C5A059]/30 selection:text-[#DFC07A]">
        <ServiceWorkerRegister />
        {children}
      </body>
    </html>
  );
}
