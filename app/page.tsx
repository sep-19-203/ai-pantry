'use client';

import Link from 'next/link';
import {
  Bot,
  ChefHat,
  CloudOff,
  Clock3,
  PackageOpen,
  Plus,
  Shield,
  TriangleAlert,
} from 'lucide-react';

import { EmptyState } from '@/components/empty-state';
import { InventoryItemCard } from '@/components/inventory-item-card';
import { PageHeader } from '@/components/page-header';
import { PwaInstallCard } from '@/components/pwa-install-card';
import { RecipeCard } from '@/components/recipe-card';
import { StatCard } from '@/components/stat-card';
import { getInventoryStats, scoreRecipes, sortInventory } from '@/lib/utils';
import { usePantry } from '@/providers/pantry-provider';

const quickMaps = [
  {
    href: '/inventory',
    title: 'Kho thực phẩm',
    description: 'Xem toàn bộ nguyên liệu, lọc và phân trang rõ ràng.',
    icon: PackageOpen,
    badge: 'Offline',
  },
  {
    href: '/add',
    title: 'Thêm mới',
    description: 'Một màn riêng cho việc nhập tay hoặc dùng template.',
    icon: Plus,
    badge: 'Offline',
  },
  {
    href: '/alerts',
    title: 'Cảnh báo',
    description: 'Tập trung xử lý những món sắp hỏng hoặc đã quá hạn.',
    icon: TriangleAlert,
    badge: 'Offline',
  },
  {
    href: '/recipes',
    title: 'Món ăn offline',
    description: 'Gợi ý món theo kho hiện tại và xem cách nấu chi tiết.',
    icon: ChefHat,
    badge: 'Offline',
  },
  {
    href: '/ai',
    title: 'Khu AI',
    description: 'Chỉ phần này cần internet để scan và gợi ý nâng cao.',
    icon: Bot,
    badge: 'Online only',
  },
  {
    href: '/settings',
    title: 'Cài đặt',
    description: 'Quản lý backup, dữ liệu demo và cấu trúc app.',
    icon: Shield,
    badge: 'Offline',
  },
] as const;

export default function HomePage() {
  const { isReady, items, recipes, online, favoriteRecipeIds } = usePantry();

  if (!isReady) {
    return <div className='card-surface p-6 text-sm text-slate-500'>Đang tải dữ liệu offline...</div>;
  }

  const stats = getInventoryStats(items);
  const expiringItems = sortInventory(items, 'expiry-asc').slice(0, 3);
  const suggestions = scoreRecipes(recipes, items).slice(0, 2);

  return (
    <div className='space-y-5'>
      <PageHeader
        eyebrow='Pantry dashboard'
        title='Giao diện mới rõ trang, rõ việc và thân thiện hơn'
        description='Mình đã sắp lại toàn bộ flow theo kiểu mobile-first: có bản đồ trang rõ ràng, mỗi khu có nhiệm vụ riêng và các nút chính đã có logic để bạn click thử ngay trên giao diện.'
        action={
          <Link href='/add' className='primary-button hidden sm:inline-flex'>
            <Plus size={16} /> Thêm thực phẩm
          </Link>
        }
      />

      <section className='card-surface overflow-hidden p-5'>
        <div className='rounded-[24px] bg-[linear-gradient(135deg,_#0f766e_0%,_#10b981_48%,_#34d399_100%)] p-5 text-white shadow-inner'>
          <div className='flex flex-wrap items-start justify-between gap-4'>
            <div className='max-w-sm'>
              <div className='inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur'>
                <CloudOff size={14} /> Offline by default
              </div>
              <h2 className='mt-4 text-2xl font-semibold tracking-tight'>Luồng dùng app giờ đã rõ ràng hơn</h2>
              <p className='mt-3 text-sm leading-6 text-emerald-50'>
                Dashboard để nhìn tổng quan, Kho để quản lý, Thêm để nhập mới, Cảnh báo để xử lý món sắp hỏng, Món ăn để nấu offline và AI là khu online riêng.
              </p>
            </div>

            <div className='grid min-w-[200px] gap-3 rounded-[24px] border border-white/15 bg-white/10 p-4 text-sm backdrop-blur'>
              <div>
                <p className='text-emerald-100'>Trạng thái mạng</p>
                <p className='mt-1 text-lg font-semibold'>{online ? 'Đã sẵn sàng cho AI' : 'Đang ở chế độ offline'}</p>
              </div>
              <div>
                <p className='text-emerald-100'>Món yêu thích</p>
                <p className='mt-1 text-lg font-semibold'>{favoriteRecipeIds.length} món đã lưu</p>
              </div>
              <div className='flex gap-2'>
                <Link href='/add' className='inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-medium text-emerald-700 transition hover:opacity-90'>
                  <Plus size={16} /> Thêm nhanh
                </Link>
                <Link href='/alerts' className='inline-flex items-center gap-2 rounded-2xl border border-white/20 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/10'>
                  <TriangleAlert size={16} /> Cảnh báo
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className='grid grid-cols-2 gap-3 sm:grid-cols-4'>
        <StatCard label='Tổng thực phẩm' value={stats.total} hint='Lưu trực tiếp trên thiết bị' icon={<PackageOpen size={18} />} />
        <StatCard label='Sắp hết hạn' value={stats.expiringSoon} hint='Ưu tiên dùng trong 3 ngày' icon={<Clock3 size={18} />} />
        <StatCard label='Quá hạn' value={stats.overdue} hint='Nên xử lý ở trang Cảnh báo' icon={<TriangleAlert size={18} />} />
        <StatCard label='Đồ còn tươi' value={stats.healthy} hint='An tâm cho tuần này' icon={<Shield size={18} />} />
      </section>

      <PwaInstallCard />

      <section className='card-surface p-5'>
        <div className='flex items-center justify-between gap-4'>
          <div>
            <p className='text-xs font-semibold uppercase tracking-[0.24em] text-slate-400'>Bản đồ tính năng</p>
            <h2 className='mt-1 text-xl font-semibold text-slate-900'>Phân trang rõ hơn cho toàn bộ app</h2>
          </div>
          <Link href='/settings' className='text-sm font-medium text-emerald-700'>
            Xem cấu trúc
          </Link>
        </div>

        <div className='mt-4 grid gap-3 sm:grid-cols-2'>
          {quickMaps.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className='rounded-[24px] border border-slate-200 bg-slate-50 p-4 transition hover:-translate-y-0.5 hover:border-emerald-200 hover:bg-white'>
                <div className='flex items-start justify-between gap-3'>
                  <div className='flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-700 shadow-sm'>
                    <Icon size={20} />
                  </div>
                  <span className='rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-slate-500'>{item.badge}</span>
                </div>
                <h3 className='mt-4 text-base font-semibold text-slate-900'>{item.title}</h3>
                <p className='mt-2 text-sm leading-6 text-slate-500'>{item.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className='grid gap-5 lg:grid-cols-[1.1fr_0.9fr]'>
        <div className='space-y-3'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-xs font-semibold uppercase tracking-[0.24em] text-slate-400'>Ưu tiên hôm nay</p>
              <h2 className='mt-1 text-xl font-semibold text-slate-900'>Nguyên liệu nên dùng sớm</h2>
            </div>
            <Link href='/alerts' className='text-sm font-medium text-emerald-700'>
              Mở cảnh báo
            </Link>
          </div>

          {expiringItems.length > 0 ? (
            <div className='space-y-3'>
              {expiringItems.map((item) => (
                <InventoryItemCard key={item.id} item={item} showActions={false} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<PackageOpen size={22} />}
              title='Kho của bạn đang trống'
              description='Thêm vài nguyên liệu đầu tiên để trang chủ bắt đầu tính hạn dùng và gợi ý món ăn.'
            />
          )}
        </div>

        <div className='space-y-3'>
          <div className='flex items-center justify-between'>
            <div>
              <p className='text-xs font-semibold uppercase tracking-[0.24em] text-slate-400'>Nấu gì bây giờ?</p>
              <h2 className='mt-1 text-xl font-semibold text-slate-900'>Gợi ý offline từ kho hiện tại</h2>
            </div>
            <Link href='/recipes' className='text-sm font-medium text-emerald-700'>
              Xem tất cả
            </Link>
          </div>

          <div className='space-y-3'>
            {suggestions.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} compact isFavorite={favoriteRecipeIds.includes(recipe.id)} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
