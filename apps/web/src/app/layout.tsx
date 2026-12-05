import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { Providers } from '@/components/providers';

export const metadata: Metadata = {
  applicationName: 'wex',
  title: { default: 'wex', template: '%s · wex' },
  description: 'Личное рабочее пространство wex.',
  icons: {
    icon: { url: '/brand/wex-icon.svg', type: 'image/svg+xml', sizes: 'any' },
  },
};
export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#ffffff',
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
