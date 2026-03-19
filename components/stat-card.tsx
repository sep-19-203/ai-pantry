import Link from 'next/link';
import { ReactNode } from 'react';

import { cn } from '@/lib/utils';

export function StatCard({
  label,
  value,
  hint,
  icon,
  href,
  accent = 'bg-slate-100 text-slate-700',
}: {
  label: string;
  value: string | number;
  hint: string;
  icon: ReactNode;
  href?: string;
  accent?: string;
}) {
  const content = (
    <>
      <div className='mb-4 flex items-center justify-between'>
        <span className='text-sm font-medium text-slate-500'>{label}</span>
        <div className={cn('flex h-10 w-10 items-center justify-center rounded-2xl', accent)}>{icon}</div>
      </div>
      <div className='space-y-1'>
        <p className='text-2xl font-semibold tracking-tight text-slate-900'>{value}</p>
        <p className='text-xs text-slate-500'>{hint}</p>
      </div>
    </>
  );

  if (href) {
    return (
      <Link href={href} className='card-surface block p-4 transition hover:-translate-y-0.5'>
        {content}
      </Link>
    );
  }

  return <article className='card-surface p-4'>{content}</article>;
}
