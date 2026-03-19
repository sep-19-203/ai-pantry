'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

export function PaginationControls({
  currentPage,
  totalPages,
  summary,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  summary: string;
  onPageChange: (page: number) => void;
}) {
  return (
    <div className='card-surface flex flex-wrap items-center justify-between gap-3 p-4'>
      <div>
        <p className='text-sm font-medium text-slate-800'>Phân trang rõ ràng</p>
        <p className='text-sm text-slate-500'>{summary}</p>
      </div>
      <div className='flex items-center gap-2'>
        <button
          type='button'
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className='secondary-button disabled:cursor-not-allowed disabled:opacity-50'
        >
          <ChevronLeft size={16} /> Trước
        </button>
        <span className='rounded-full bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700'>
          {currentPage} / {totalPages}
        </span>
        <button
          type='button'
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className='secondary-button disabled:cursor-not-allowed disabled:opacity-50'
        >
          Sau <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
