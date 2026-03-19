import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import { AppShell } from '@/components/shell';
import { ServiceWorkerRegister } from '@/components/service-worker-register';
import { PantryProvider } from '@/providers/pantry-provider';

import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'AI Pantry',
    template: '%s | AI Pantry',
  },
  description:
    'Giao diện AI Pantry theo hướng offline-first: quản lý thực phẩm local, chỉ dùng internet cho AI scan và gợi ý nâng cao.',
  applicationName: 'AI Pantry',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang='vi'>
      <body>
        <PantryProvider>
          <ServiceWorkerRegister />
          <AppShell>{children}</AppShell>
        </PantryProvider>
      </body>
    </html>
  );
}
