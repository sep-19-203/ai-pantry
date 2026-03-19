'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Copy, Minus, PackageOpen, PencilLine, Trash2 } from 'lucide-react';

import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';
import { RecipeCard } from '@/components/recipe-card';
import { StatCard } from '@/components/stat-card';
import { formatDate, getExpiryMeta, scoreRecipes, storageLabels } from '@/lib/utils';
import { usePantry } from '@/providers/pantry-provider';

export default function InventoryDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { isReady, items, recipes, getItemById, useItem, duplicateItem, removeItem, favoriteRecipeIds, toggleFavoriteRecipe } = usePantry();

  const item = getItemById(params.id);

  if (!isReady) {
    return <div className='card-surface p-6 text-sm text-slate-500'>Đang tải chi tiết thực phẩm...</div>;
  }

  if (!item) {
    return (
      <EmptyState
        icon={<PackageOpen size={22} />}
        title='Không tìm thấy thực phẩm này'
        description='Món này có thể đã bị xoá hoặc chưa tồn tại trong kho offline của bạn.'
        action={<Link href='/inventory' className='primary-button'>Quay lại kho</Link>}
      />
    );
  }

  const meta = getExpiryMeta(item.expiresAt);
  const relatedRecipes = scoreRecipes(recipes, items)
    .filter((recipe) => recipe.matchedIngredients.includes(item.name))
    .slice(0, 3);

  return (
    <div className='space-y-5'>
      <div className='flex items-center gap-2'>
        <button type='button' onClick={() => router.back()} className='secondary-button'>
          <ArrowLeft size={16} /> Quay lại
        </button>
      </div>

      <PageHeader
        eyebrow='Chi tiết thực phẩm'
        title={item.name}
        description='Trang này gom toàn bộ hành động của từng món vào một chỗ: xem thông tin, sửa, dùng bớt, nhân bản và xoá.'
        action={<Link href={`/inventory/${item.id}/edit`} className='primary-button'><PencilLine size={16} /> Chỉnh sửa</Link>}
      />

      <section className='grid grid-cols-2 gap-3 sm:grid-cols-4'>
        <StatCard label='Số lượng' value={`${item.quantity} ${item.unit}`} hint='Dữ liệu local hiện tại' icon={<PackageOpen size={18} />} />
        <StatCard label='Khu lưu trữ' value={storageLabels[item.storage]} hint='Phân luồng rõ theo nơi bảo quản' icon={<PackageOpen size={18} />} />
        <StatCard label='Hạn dùng' value={formatDate(item.expiresAt)} hint={meta.description} icon={<PackageOpen size={18} />} />
        <StatCard label='Nhóm' value={item.category} hint='Giúp lọc và gợi ý món ăn' icon={<PackageOpen size={18} />} />
      </section>

      <section className='card-surface p-5'>
        <div className='flex flex-wrap items-start justify-between gap-4'>
          <div>
            <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium ${meta.className}`}>{meta.label}</span>
            <p className='mt-4 text-sm text-slate-500'>Thêm vào kho: {formatDate(item.addedAt)}</p>
            <p className='mt-2 text-sm text-slate-500'>Lưu ở: {storageLabels[item.storage]}</p>
          </div>
          <div className='flex flex-wrap gap-2'>
            <button
              type='button'
              onClick={() => {
                if (item.quantity <= 1) {
                  useItem(item.id, 1);
                  router.push('/inventory');
                  return;
                }
                useItem(item.id, 1);
              }}
              className='secondary-button'
            >
              <Minus size={16} /> Dùng 1 đơn vị
            </button>
            <button type='button' onClick={() => duplicateItem(item.id)} className='secondary-button'>
              <Copy size={16} /> Nhân bản
            </button>
            <button
              type='button'
              onClick={() => {
                if (window.confirm(`Xoá ${item.name} khỏi kho offline?`)) {
                  removeItem(item.id);
                  router.push('/inventory');
                }
              }}
              className='danger-button'
            >
              <Trash2 size={16} /> Xoá món
            </button>
          </div>
        </div>

        <div className='mt-5 rounded-[24px] border border-slate-200 bg-slate-50 p-4'>
          <p className='text-sm font-semibold text-slate-900'>Ghi chú</p>
          <p className='mt-2 text-sm leading-6 text-slate-600'>{item.note || 'Chưa có ghi chú thêm cho món này.'}</p>
        </div>
      </section>

      <section className='space-y-3'>
        <div className='flex items-center justify-between'>
          <div>
            <p className='text-xs font-semibold uppercase tracking-[0.24em] text-slate-400'>Liên quan</p>
            <h2 className='mt-1 text-xl font-semibold text-slate-900'>Món ăn có thể nấu với {item.name}</h2>
          </div>
          <Link href='/recipes' className='text-sm font-medium text-emerald-700'>
            Mở trang món ăn
          </Link>
        </div>

        {relatedRecipes.length > 0 ? (
          relatedRecipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              isFavorite={favoriteRecipeIds.includes(recipe.id)}
              onToggleFavorite={toggleFavoriteRecipe}
            />
          ))
        ) : (
          <EmptyState
            icon={<PackageOpen size={22} />}
            title='Chưa có món nào khớp rõ'
            description='Khi kho có thêm nguyên liệu khác, phần gợi ý công thức sẽ đầy đủ hơn.'
          />
        )}
      </section>
    </div>
  );
}
