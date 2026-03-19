'use client';

import { Clock3, Flame, Heart, Sparkles, UtensilsCrossed } from 'lucide-react';

import { RecipeMatch } from '@/lib/types';
import { cn } from '@/lib/utils';

export function RecipeCard({
  recipe,
  isFavorite = false,
  compact = false,
  onToggleFavorite,
  onView,
}: {
  recipe: RecipeMatch;
  isFavorite?: boolean;
  compact?: boolean;
  onToggleFavorite?: (id: string) => void;
  onView?: (id: string) => void;
}) {
  return (
    <article className='card-surface p-4'>
      <div className='flex items-start justify-between gap-3'>
        <div>
          <div className='mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700'>
            <Sparkles size={14} />
            Match {recipe.score}%
          </div>
          <h3 className='text-lg font-semibold tracking-tight text-slate-900'>{recipe.name}</h3>
          <div className='mt-2 flex flex-wrap gap-2 text-xs text-slate-500'>
            <span className='inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1'>
              <Clock3 size={14} /> {recipe.duration} phút
            </span>
            <span className='inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1'>
              <Flame size={14} /> {recipe.difficulty}
            </span>
            <span className='inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1'>
              <UtensilsCrossed size={14} /> {recipe.focus}
            </span>
          </div>
        </div>

        {onToggleFavorite ? (
          <button
            type='button'
            onClick={() => onToggleFavorite(recipe.id)}
            className={cn(
              'flex h-11 w-11 items-center justify-center rounded-2xl transition',
              isFavorite ? 'bg-pink-50 text-pink-700' : 'bg-slate-100 text-slate-500 hover:text-slate-900',
            )}
            aria-label={isFavorite ? 'Bỏ lưu món ăn' : 'Lưu món ăn'}
          >
            <Heart size={18} className={isFavorite ? 'fill-current' : ''} />
          </button>
        ) : null}
      </div>

      <div className='mt-4 grid gap-3 sm:grid-cols-2'>
        <div>
          <p className='mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400'>Có sẵn</p>
          <div className='flex flex-wrap gap-2'>
            {recipe.matchedIngredients.length === 0 ? (
              <span className='rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-500'>Chưa khớp nguyên liệu nào</span>
            ) : (
              recipe.matchedIngredients.map((ingredient) => (
                <span key={ingredient} className='rounded-full bg-emerald-50 px-2.5 py-1 text-xs text-emerald-700'>
                  {ingredient}
                </span>
              ))
            )}
          </div>
        </div>
        <div>
          <p className='mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400'>Thiếu thêm</p>
          <div className='flex flex-wrap gap-2'>
            {recipe.missingIngredients.length === 0 ? (
              <span className='rounded-full bg-sky-50 px-2.5 py-1 text-xs text-sky-700'>Đủ nguyên liệu cốt lõi</span>
            ) : (
              recipe.missingIngredients.map((ingredient) => (
                <span key={ingredient} className='rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600'>
                  {ingredient}
                </span>
              ))
            )}
          </div>
        </div>
      </div>

      {!compact ? (
        <div className='mt-4 flex flex-wrap gap-2'>
          {onView ? (
            <button type='button' onClick={() => onView(recipe.id)} className='primary-button'>
              Xem cách nấu
            </button>
          ) : null}
          <button
            type='button'
            onClick={() => onToggleFavorite?.(recipe.id)}
            className='secondary-button'
          >
            {isFavorite ? 'Bỏ lưu' : 'Lưu món'}
          </button>
        </div>
      ) : null}
    </article>
  );
}
