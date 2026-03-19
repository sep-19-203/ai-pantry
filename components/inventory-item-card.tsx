'use client';

import Link from 'next/link';
import { ReactNode } from 'react';
import { Copy, Eye, Minus, Package, PackageOpen, PencilLine, Snowflake, Trash2 } from 'lucide-react';

import { InventoryItem } from '@/lib/types';
import { categoryStyles, cn, formatDate, getExpiryMeta, storageLabels } from '@/lib/utils';

const storageIcon = {
  fridge: PackageOpen,
  freezer: Snowflake,
  pantry: Package,
};

export function InventoryItemCard({
  item,
  href,
  showActions = true,
  onDelete,
  onUseOne,
  onDuplicate,
  actions,
}: {
  item: InventoryItem;
  href?: string;
  showActions?: boolean;
  onDelete?: (id: string) => void;
  onUseOne?: (id: string) => void;
  onDuplicate?: (id: string) => void;
  actions?: ReactNode;
}) {
  const meta = getExpiryMeta(item.expiresAt);
  const StorageIcon = storageIcon[item.storage];
  const detailHref = href ?? `/inventory/${item.id}`;

  return (
    <article className='card-surface overflow-hidden p-4'>
      <div className='flex items-start justify-between gap-3'>
        <div className='min-w-0 flex-1 space-y-2'>
          <div className='flex flex-wrap items-center gap-2'>
            <h3 className='text-base font-semibold text-slate-900'>{item.name}</h3>
            <span className={cn('rounded-full border px-2.5 py-1 text-[11px] font-medium', meta.className)}>
              {meta.label}
            </span>
          </div>
          <div className='flex flex-wrap gap-2 text-xs text-slate-500'>
            <span className={cn('rounded-full px-2.5 py-1 font-medium', categoryStyles[item.category])}>
              {item.category}
            </span>
            <span className='rounded-full bg-slate-100 px-2.5 py-1'>
              {item.quantity} {item.unit}
            </span>
          </div>
        </div>

        <div className='rounded-2xl bg-slate-100 p-3 text-slate-600'>
          <StorageIcon size={16} />
        </div>
      </div>

      <div className='mt-4 grid gap-3 rounded-[24px] bg-slate-50 p-3 text-sm text-slate-600 sm:grid-cols-2'>
        <div className='flex items-center gap-2'>
          <StorageIcon size={16} />
          <span>{storageLabels[item.storage]}</span>
        </div>
        <div className='sm:text-right'>HSD: {formatDate(item.expiresAt)}</div>
      </div>

      {item.note ? <p className='mt-3 text-sm leading-6 text-slate-600'>{item.note}</p> : null}

      {showActions ? (
        actions ? (
          <div className='mt-4 flex flex-wrap gap-2'>{actions}</div>
        ) : (
          <div className='mt-4 flex flex-wrap gap-2'>
            <Link href={detailHref} className='primary-button'>
              <Eye size={16} /> Chi tiết
            </Link>
            <Link href={`/inventory/${item.id}/edit`} className='secondary-button'>
              <PencilLine size={16} /> Sửa
            </Link>
            {onUseOne ? (
              <button type='button' onClick={() => onUseOne(item.id)} className='secondary-button'>
                <Minus size={16} /> Dùng 1
              </button>
            ) : null}
            {onDuplicate ? (
              <button type='button' onClick={() => onDuplicate(item.id)} className='secondary-button'>
                <Copy size={16} /> Nhân bản
              </button>
            ) : null}
            {onDelete ? (
              <button
                type='button'
                onClick={() => {
                  if (window.confirm(`Xoá ${item.name} khỏi kho offline?`)) {
                    onDelete(item.id);
                  }
                }}
                className='danger-button'
              >
                <Trash2 size={16} /> Xoá
              </button>
            ) : null}
          </div>
        )
      ) : null}
    </article>
  );
}
