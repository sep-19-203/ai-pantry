'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { PackageOpen, Search, SlidersHorizontal } from 'lucide-react';

import { EmptyState } from '@/components/empty-state';
import { InventoryItemCard } from '@/components/inventory-item-card';
import { PageHeader } from '@/components/page-header';
import { PaginationControls } from '@/components/pagination-controls';
import { FoodCategory, StorageZone } from '@/lib/types';
import { getInventoryStats, getItemStatus, paginate, sortInventory, updateSearchParams } from '@/lib/utils';
import { usePantry } from '@/providers/pantry-provider';

const storageFilters: Array<{ value: 'all' | StorageZone; label: string }> = [
  { value: 'all', label: 'Tất cả' },
  { value: 'fridge', label: 'Ngăn mát' },
  { value: 'freezer', label: 'Ngăn đông' },
  { value: 'pantry', label: 'Tủ khô' },
];

const statusFilters = [
  { value: 'all', label: 'Mọi trạng thái' },
  { value: 'soon', label: 'Sắp hết hạn' },
  { value: 'expired', label: 'Quá hạn' },
  { value: 'fresh', label: 'Còn ổn' },
] as const;

const categoryFilters: Array<{ value: 'all' | FoodCategory; label: string }> = [
  { value: 'all', label: 'Tất cả nhóm' },
  { value: 'Rau củ', label: 'Rau củ' },
  { value: 'Thịt cá', label: 'Thịt cá' },
  { value: 'Sữa trứng', label: 'Sữa trứng' },
  { value: 'Đồ khô', label: 'Đồ khô' },
  { value: 'Gia vị', label: 'Gia vị' },
  { value: 'Đồ uống', label: 'Đồ uống' },
  { value: 'Trái cây', label: 'Trái cây' },
];

const sortOptions = [
  { value: 'expiry-asc', label: 'HSD gần nhất' },
  { value: 'expiry-desc', label: 'HSD xa nhất' },
  { value: 'newest', label: 'Mới thêm gần đây' },
  { value: 'name-asc', label: 'Tên A → Z' },
] as const;

const pageSize = 4;

export default function InventoryPage() {
  const { isReady, items, removeItem, useItem, duplicateItem } = usePantry();
  const router = useRouter();
  const searchParams = useSearchParams();

  const query = searchParams.get('q') ?? '';
  const storage = (searchParams.get('storage') as 'all' | StorageZone | null) ?? 'all';
  const status = (searchParams.get('status') as (typeof statusFilters)[number]['value'] | null) ?? 'all';
  const category = (searchParams.get('category') as 'all' | FoodCategory | null) ?? 'all';
  const sort = searchParams.get('sort') ?? 'expiry-asc';
  const page = Number(searchParams.get('page') ?? '1');

  const setParams = (updates: Record<string, string | number | null | undefined>) => {
    const next = updateSearchParams(new URLSearchParams(searchParams.toString()), updates);
    router.replace(`/inventory${next ? `?${next}` : ''}`);
  };

  const filteredItems = sortInventory(
    items.filter((item) => {
      const normalized = query.trim().toLowerCase();
      const matchesQuery = !normalized || item.name.toLowerCase().includes(normalized) || item.note?.toLowerCase().includes(normalized);
      const matchesStorage = storage === 'all' || item.storage === storage;
      const matchesStatus = status === 'all' || getItemStatus(item) === status;
      const matchesCategory = category === 'all' || item.category === category;
      return matchesQuery && matchesStorage && matchesStatus && matchesCategory;
    }),
    sort,
  );

  const pagination = paginate(filteredItems, Number.isFinite(page) ? page : 1, pageSize);
  const stats = getInventoryStats(items);

  if (!isReady) {
    return <div className='card-surface p-6 text-sm text-slate-500'>Đang tải kho đồ offline...</div>;
  }

  return (
    <div className='space-y-5'>
      <PageHeader
        eyebrow='Kho thực phẩm'
        title='Danh sách đã rõ trang, rõ bộ lọc và rõ hành động'
        description='Trang kho giờ có tìm kiếm, lọc, sắp xếp, phân trang và đi vào từng trang chi tiết món. Các nút Dùng 1, Nhân bản, Sửa và Xoá đều hoạt động với dữ liệu local.'
        action={
          <Link href='/add' className='primary-button'>
            Thêm món mới
          </Link>
        }
      />

      <section className='card-surface p-4'>
        <div className='flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3'>
          <Search size={18} className='text-slate-400' />
          <input
            value={query}
            onChange={(event) => setParams({ q: event.target.value, page: 1 })}
            className='w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400'
            placeholder='Tìm theo tên nguyên liệu hoặc ghi chú...'
          />
        </div>

        <div className='mt-4 grid gap-4'>
          <div>
            <div className='flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400'>
              <SlidersHorizontal size={14} /> Khu lưu trữ
            </div>
            <div className='mt-3 flex flex-wrap gap-2'>
              {storageFilters.map((filter) => (
                <button
                  key={filter.value}
                  type='button'
                  onClick={() => setParams({ storage: filter.value === 'all' ? null : filter.value, page: 1 })}
                  className={`chip-button ${storage === filter.value ? 'chip-button-active' : ''}`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className='text-xs font-semibold uppercase tracking-[0.2em] text-slate-400'>Tình trạng</div>
            <div className='mt-3 flex flex-wrap gap-2'>
              {statusFilters.map((filter) => (
                <button
                  key={filter.value}
                  type='button'
                  onClick={() => setParams({ status: filter.value === 'all' ? null : filter.value, page: 1 })}
                  className={`chip-button ${status === filter.value ? 'chip-button-active' : ''}`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className='text-xs font-semibold uppercase tracking-[0.2em] text-slate-400'>Nhóm thực phẩm</div>
            <div className='mt-3 flex flex-wrap gap-2'>
              {categoryFilters.map((filter) => (
                <button
                  key={filter.value}
                  type='button'
                  onClick={() => setParams({ category: filter.value === 'all' ? null : filter.value, page: 1 })}
                  className={`chip-button ${category === filter.value ? 'chip-button-active' : ''}`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          <div className='grid gap-3 sm:grid-cols-[1fr_220px]'>
            <div className='rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500'>
              Dùng bộ lọc để thu gọn danh sách, rồi mở trang chi tiết từng món để chỉnh sửa sâu hơn.
            </div>
            <select value={sort} onChange={(event) => setParams({ sort: event.target.value, page: 1 })} className='soft-input'>
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className='grid grid-cols-2 gap-3 sm:grid-cols-4'>
        <article className='card-surface p-4'>
          <p className='text-xs uppercase tracking-[0.2em] text-slate-400'>Tổng</p>
          <p className='mt-2 text-2xl font-semibold text-slate-900'>{stats.total}</p>
        </article>
        <article className='card-surface p-4'>
          <p className='text-xs uppercase tracking-[0.2em] text-slate-400'>Sắp hết hạn</p>
          <p className='mt-2 text-2xl font-semibold text-slate-900'>{stats.expiringSoon}</p>
        </article>
        <article className='card-surface p-4'>
          <p className='text-xs uppercase tracking-[0.2em] text-slate-400'>Quá hạn</p>
          <p className='mt-2 text-2xl font-semibold text-slate-900'>{stats.overdue}</p>
        </article>
        <article className='card-surface p-4'>
          <p className='text-xs uppercase tracking-[0.2em] text-slate-400'>Ngăn mát</p>
          <p className='mt-2 text-2xl font-semibold text-slate-900'>{stats.fridge}</p>
        </article>
      </section>

      <PaginationControls
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        onPageChange={(nextPage) => setParams({ page: nextPage })}
        summary={
          pagination.totalItems > 0
            ? `Đang hiển thị ${pagination.startIndex}–${pagination.endIndex} / ${pagination.totalItems} nguyên liệu`
            : 'Chưa có dữ liệu phù hợp'
        }
      />

      {pagination.items.length === 0 ? (
        <EmptyState
          icon={<PackageOpen size={22} />}
          title='Không tìm thấy nguyên liệu phù hợp'
          description='Thử đổi bộ lọc hoặc quay lại trang Thêm mới để bổ sung thực phẩm mới vào kho offline của bạn.'
          action={
            <button type='button' onClick={() => setParams({ q: null, storage: null, status: null, category: null, sort: null, page: 1 })} className='secondary-button'>
              Xoá bộ lọc
            </button>
          }
        />
      ) : (
        <section className='space-y-3'>
          {pagination.items.map((item) => (
            <InventoryItemCard
              key={item.id}
              item={item}
              onUseOne={useItem}
              onDuplicate={duplicateItem}
              onDelete={removeItem}
            />
          ))}
        </section>
      )}
    </div>
  );
}
