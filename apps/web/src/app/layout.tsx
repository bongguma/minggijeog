import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { colors } from '@mandalart/tokens';
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
import { themeCss } from '@/theme/theme-css';
import './globals.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: '만다라트',
  description: '9×9 한 판에서 목표를 보고 체크하고 고치는 계획표',
};

export const viewport: Viewport = {
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: colors.light.bg },
    { media: '(prefers-color-scheme: dark)', color: colors.dark.bg },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <style>{themeCss}</style>
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
