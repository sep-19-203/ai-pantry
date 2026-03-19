import { ReactNode } from 'react';

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className='card-surface flex flex-col items-center justify-center px-6 py-10 text-center'>
      <div className='mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-500'>
        {icon}
      </div>
      <h3 className='text-lg font-semibold text-slate-900'>{title}</h3>
      <p className='mt-2 max-w-sm text-sm leading-6 text-slate-500'>{description}</p>
      {action ? <div className='mt-4'>{action}</div> : null}
    </div>
  );
}
