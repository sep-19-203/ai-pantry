'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { navItems } from '@/lib/navigation';
import { cn } from '@/lib/utils';

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className='fixed inset-x-0 bottom-4 z-40 mx-auto w-[min(100%-24px,32rem)] rounded-[28px] border border-white/80 bg-white/95 p-2 shadow-[0_20px_60px_-24px_rgba(15,23,42,0.35)] backdrop-blur'>
      <ul className='grid grid-cols-6 gap-1'>
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = item.href === '/' ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  'flex min-h-16 flex-col items-center justify-center gap-1 rounded-2xl px-1 text-[11px] font-medium transition',
                  active
                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/25'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900',
                )}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
