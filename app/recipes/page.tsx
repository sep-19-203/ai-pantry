'use client';

import { useMemo, useState } from 'react';
import { ChefHat, Heart, Search, Sparkles } from 'lucide-react';

import { EmptyState } from '@/components/empty-state';
import { PageHeader } from '@/components/page-header';
import { PaginationControls } from '@/components/pagination-controls';
import { RecipeCard } from '@/components/recipe-card';
import { StatCard } from '@/components/stat-card';
import { RecipeDifficulty, RecipeFocus } from '@/lib/types';
import { paginate, scoreRecipes } from '@/lib/utils';
import { usePantry } from '@/providers/pantry-provider';

const focusFilters: Array<{ value: 'all' | RecipeFocus; label: string }> = [
  { value: 'all', label: 'Tất cả focus' },
  { value: 'Nhanh gọn', label: 'Nhanh gọn' },
  { value: 'Ăn lành mạnh', label: 'Ăn lành mạnh' },
  { value: 'Ưu tiên đồ sắp hết hạn', label: 'Ưu tiên đồ sắp hết hạn' },
];

const difficultyFilters: Array<{ value: 'all' | RecipeDifficulty; label: string }> = [
  { value: 'all', label: 'Mọi độ khó' },
  { value: 'Dễ', label: 'Dễ' },
  { value: 'Vừa', label: 'Vừa' },
  { value: 'Nâng cao', label: 'Nâng cao' },
];

const pageSize = 4;

export default function RecipesPage() {
  const { isReady, items, recipes, favoriteRecipeIds, toggleFavoriteRecipe } = usePantry();
  const [search, setSearch] = useState('');
  const [focus, setFocus] = useState<'all' | RecipeFocus>('all');
  const [difficulty, setDifficulty] = useState<'all' | RecipeDifficulty>('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [page, setPage] = useState(1);
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);

  const filteredRecipes = useMemo(() => {
    const all = scoreRecipes(recipes, items);
    const keyword = search.trim().toLowerCase();
    return all.filter((recipe) => {
      const matchesSearch =
        !keyword ||
        recipe.name.toLowerCase().includes(keyword) ||
        recipe.ingredients.some((ingredient) => ingredient.toLowerCase().includes(keyword));
      const matchesFocus = focus === 'all' || recipe.focus === focus;
      const matchesDifficulty = difficulty === 'all' || recipe.difficulty === difficulty;
      const matchesFavorite = !onlyFavorites || favoriteRecipeIds.includes(recipe.id);
      return matchesSearch && matchesFocus && matchesDifficulty && matchesFavorite;
    });
  }, [difficulty, favoriteRecipeIds, focus, items, onlyFavorites, recipes, search]);

  const pagination = paginate(filteredRecipes, page, pageSize);
  const selectedRecipe = filteredRecipes.find((recipe) => recipe.id === selectedRecipeId) ?? pagination.items[0] ?? null;
  const highMatchCount = filteredRecipes.filter((recipe) => recipe.score >= 70).length;
  const readyToCookCount = filteredRecipes.filter((recipe) => recipe.missingIngredients.length === 0).length;

  if (!isReady) {
    return <div className='card-surface p-6 text-sm text-slate-500'>Đang tải món ăn offline...</div>;
  }

  return (
    <div className='space-y-5'>
      <PageHeader
        eyebrow='Món ăn offline'
        title='Trang món ăn đã rõ ràng và có phần xem chi tiết thật'
        description='Mình làm lại khu này theo hướng dễ dùng hơn: có tìm kiếm, lọc theo focus, độ khó, lưu món yêu thích và xem cách nấu chi tiết ngay trên cùng màn hình.'
      />

      <section className='grid grid-cols-2 gap-3 sm:grid-cols-4'>
        <StatCard label='Tổng món' value={recipes.length} hint='Bộ công thức offline đi kèm' icon={<ChefHat size={18} />} />
        <StatCard label='Match cao' value={highMatchCount} hint='Khớp từ 70% nguyên liệu trở lên' icon={<Sparkles size={18} />} accent='bg-emerald-50 text-emerald-700' />
        <StatCard label='Nấu được ngay' value={readyToCookCount} hint='Đã đủ nguyên liệu cốt lõi' icon={<ChefHat size={18} />} accent='bg-sky-50 text-sky-700' />
        <StatCard label='Yêu thích' value={favoriteRecipeIds.length} hint='Món đã lưu' icon={<Heart size={18} />} accent='bg-pink-50 text-pink-700' />
      </section>

      <section className='card-surface p-4'>
        <div className='flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3'>
          <Search size={18} className='text-slate-400' />
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            className='w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400'
            placeholder='Tìm theo tên món hoặc nguyên liệu...'
          />
        </div>

        <div className='mt-4 space-y-4'>
          <div>
            <p className='text-xs font-semibold uppercase tracking-[0.2em] text-slate-400'>Focus bữa ăn</p>
            <div className='mt-3 flex flex-wrap gap-2'>
              {focusFilters.map((filter) => (
                <button
                  key={filter.value}
                  type='button'
                  onClick={() => {
                    setFocus(filter.value);
                    setPage(1);
                  }}
                  className={`chip-button ${focus === filter.value ? 'chip-button-active' : ''}`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className='text-xs font-semibold uppercase tracking-[0.2em] text-slate-400'>Độ khó</p>
            <div className='mt-3 flex flex-wrap gap-2'>
              {difficultyFilters.map((filter) => (
                <button
                  key={filter.value}
                  type='button'
                  onClick={() => {
                    setDifficulty(filter.value);
                    setPage(1);
                  }}
                  className={`chip-button ${difficulty === filter.value ? 'chip-button-active' : ''}`}
                >
                  {filter.label}
                </button>
              ))}
              <button
                type='button'
                onClick={() => {
                  setOnlyFavorites((value) => !value);
                  setPage(1);
                }}
                className={`chip-button ${onlyFavorites ? 'chip-button-active' : ''}`}
              >
                Chỉ món đã lưu
              </button>
            </div>
          </div>
        </div>
      </section>

      <PaginationControls
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        onPageChange={setPage}
        summary={pagination.totalItems > 0 ? `Đang hiển thị ${pagination.startIndex}–${pagination.endIndex} / ${pagination.totalItems} món ăn` : 'Không có món phù hợp'}
      />

      {pagination.items.length === 0 ? (
        <EmptyState
          icon={<ChefHat size={22} />}
          title='Không tìm thấy món phù hợp'
          description='Hãy đổi bộ lọc hoặc bổ sung thêm nguyên liệu để app gợi ý được nhiều món hơn.'
        />
      ) : (
        <section className='grid gap-5 lg:grid-cols-[1fr_0.95fr]'>
          <div className='space-y-3'>
            {pagination.items.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                isFavorite={favoriteRecipeIds.includes(recipe.id)}
                onToggleFavorite={toggleFavoriteRecipe}
                onView={setSelectedRecipeId}
              />
            ))}
          </div>

          {selectedRecipe ? (
            <aside className='card-surface h-fit p-5 lg:sticky lg:top-24'>
              <p className='text-xs font-semibold uppercase tracking-[0.24em] text-slate-400'>Cách nấu chi tiết</p>
              <h2 className='mt-2 text-2xl font-semibold text-slate-900'>{selectedRecipe.name}</h2>
              <p className='mt-2 text-sm text-slate-500'>
                {selectedRecipe.cuisine} • {selectedRecipe.duration} phút • {selectedRecipe.difficulty}
              </p>

              <div className='mt-5 rounded-[24px] bg-slate-50 p-4'>
                <p className='text-sm font-semibold text-slate-900'>Nguyên liệu chính</p>
                <div className='mt-3 flex flex-wrap gap-2'>
                  {selectedRecipe.ingredients.map((ingredient) => (
                    <span key={ingredient} className='rounded-full bg-white px-3 py-1 text-sm text-slate-700'>
                      {ingredient}
                    </span>
                  ))}
                </div>
              </div>

              {selectedRecipe.optionalIngredients?.length ? (
                <div className='mt-4 rounded-[24px] border border-slate-200 p-4'>
                  <p className='text-sm font-semibold text-slate-900'>Nguyên liệu tùy chọn</p>
                  <div className='mt-3 flex flex-wrap gap-2'>
                    {selectedRecipe.optionalIngredients.map((ingredient) => (
                      <span key={ingredient} className='rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600'>
                        {ingredient}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className='mt-4'>
                <p className='text-sm font-semibold text-slate-900'>Các bước nấu</p>
                <ol className='mt-3 space-y-3'>
                  {selectedRecipe.instructions.map((step, index) => (
                    <li key={step} className='rounded-[24px] border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-600'>
                      <span className='mb-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-sm font-semibold text-emerald-700'>
                        {index + 1}
                      </span>
                      <p className='mt-2'>{step}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </aside>
          ) : null}
        </section>
      )}
    </div>
  );
}
