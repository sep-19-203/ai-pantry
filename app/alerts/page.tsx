'use client';

import Link from 'next/link';
import { BellRing, Clock3, PackageOpen, ShieldAlert } from 'lucide-react';

import { EmptyState } from '@/components/empty-state';
import { InventoryItemCard } from '@/components/inventory-item-card';
import { PageHeader } from '@/components/page-header';
import { StatCard } from '@/components/stat-card';
import { getInventoryStats, getItemStatus, sortInventory } from '@/lib/utils';
import { usePantry } from '@/providers/pantry-provider';

export default function AlertsPage() {
  const { isReady, items, useItem, bumpExpiry } = usePantry();

  if (!isReady) {
    return <div className='card-surface p-6 text-sm text-slate-500'>Đang tải cảnh báo...</div>;
  }

  const stats = getInventoryStats(items);
  const overdue = sortInventory(items.filter((item) => getItemStatus(item) === 'expired'), 'expiry-asc');
  const soon = sortInventory(items.filter((item) => getItemStatus(item) === 'soon'), 'expiry-asc');

  return (
    <div className='space-y-5'>
      <PageHeader
        eyebrow='Cảnh báo hạn dùng'
        title='Một nơi riêng để xử lý món sắp hỏng'
        description='Trang này gom các món quá hạn và sắp hết hạn theo từng khối rõ ràng. Nút Dùng 1, Dời hạn +2 ngày và Sửa đều bấm được ngay.'
        action={<Link href='/inventory' className='secondary-button'>Mở kho</Link>}
      />

      <section className='grid grid-cols-2 gap-3 sm:grid-cols-4'>
        <StatCard label='Quá hạn' value={stats.overdue} hint='Ưu tiên kiểm tra ngay' icon={<ShieldAlert size={18} />} accent='bg-rose-50 text-rose-700' />
        <StatCard label='Sắp hết hạn' value={stats.expiringSoon} hint='Nên nấu trong 3 ngày tới' icon={<Clock3 size={18} />} accent='bg-amber-50 text-amber-700' />
        <StatCard label='Tổng món' value={stats.total} hint='Toàn bộ kho hiện có' icon={<PackageOpen size={18} />} />
        <StatCard label='Khu tủ lạnh' value={stats.fridge} hint='Dễ phát sinh cảnh báo nhất' icon={<BellRing size={18} />} />
      </section>

      <section className='space-y-3'>
        <div>
          <p className='text-xs font-semibold uppercase tracking-[0.24em] text-rose-500'>Khẩn cấp</p>
          <h2 className='mt-1 text-xl font-semibold text-slate-900'>Món đã quá hạn</h2>
        </div>

        {overdue.length === 0 ? (
          <EmptyState icon={<ShieldAlert size={22} />} title='Không có món quá hạn' description='Rất tốt. Hiện tại kho của bạn chưa có món nào quá hạn.' />
        ) : (
          overdue.map((item) => (
            <InventoryItemCard
              key={item.id}
              item={item}
              actions={
                <>
                  <button type='button' onClick={() => useItem(item.id, 1)} className='secondary-button'>Dùng 1</button>
                  <button type='button' onClick={() => bumpExpiry(item.id, 2)} className='secondary-button'>Dời hạn +2 ngày</button>
                  <Link href={`/inventory/${item.id}/edit`} className='primary-button'>Sửa món</Link>
                </>
              }
            />
          ))
        )}
      </section>

      <section className='space-y-3'>
        <div>
          <p className='text-xs font-semibold uppercase tracking-[0.24em] text-amber-500'>Ưu tiên</p>
          <h2 className='mt-1 text-xl font-semibold text-slate-900'>Món sắp hết hạn</h2>
        </div>

        {soon.length === 0 ? (
          <EmptyState icon={<Clock3 size={22} />} title='Chưa có món sắp hết hạn' description='Kho của bạn đang khá an toàn trong vài ngày tới.' />
        ) : (
          soon.map((item) => (
            <InventoryItemCard
              key={item.id}
              item={item}
              actions={
                <>
                  <button type='button' onClick={() => useItem(item.id, 1)} className='secondary-button'>Dùng 1</button>
                  <button type='button' onClick={() => bumpExpiry(item.id, 2)} className='secondary-button'>Dời hạn +2 ngày</button>
                  <Link href={`/inventory/${item.id}`} className='primary-button'>Xem chi tiết</Link>
                </>
              }
            />
          ))
        )}
      </section>
    </div>
  );
}
