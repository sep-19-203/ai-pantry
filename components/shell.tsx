'use client';

import Link from 'next/link';
import { PropsWithChildren } from 'react';
import { BellRing, Settings2, Wifi, WifiOff } from 'lucide-react';

import { MobileNav } from '@/components/mobile-nav';
import { usePantry } from '@/providers/pantry-provider';

export function AppShell({ children }: PropsWithChildren) {
  const { online } = usePantry();

  return (
    <div className='min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.16),_transparent_24%),radial-gradient(circle_at_top_right,_rgba(59,130,246,0.12),_transparent_24%),linear-gradient(180deg,_#f8fafc_0%,_#f1f5f9_100%)] text-slate-900'>
      <div className='mx-auto flex min-h-screen w-full max-w-screen-sm flex-col px-4 pb-28 pt-4 sm:px-5'>
        <header className='sticky top-4 z-30 mb-4 flex items-center justify-between rounded-[28px] border border-white/80 bg-white/85 px-4 py-3 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.45)] backdrop-blur'>
          <Link href='/' className='flex items-center gap-3'>
            <div className='flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500 text-lg font-semibold text-white shadow-lg shadow-emerald-500/25'>
              P
            </div>
            <div>
              <p className='text-sm font-semibold text-slate-900'>AI Pantry</p>
              <p className='text-xs text-slate-500'>Offline-first • Rõ ràng • Dễ bấm</p>
            </div>
          </Link>

          <div className='flex items-center gap-2'>
            <Link
              href='/alerts'
              className='flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 transition hover:bg-slate-200'
              aria-label='Mở cảnh báo'
            >
              <BellRing size={18} />
            </Link>
            <div
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${
                online ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
              }`}
            >
              {online ? <Wifi size={14} /> : <WifiOff size={14} />}
              {online ? 'Online' : 'Offline'}
            </div>
            <Link
              href='/settings'
              className='flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 transition hover:bg-slate-200'
              aria-label='Mở cài đặt'
            >
              <Settings2 size={18} />
            </Link>
          </div>
        </header>

        <main className='flex-1'>{children}</main>
        <MobileNav />
      </div>
    </div>
  );
}
