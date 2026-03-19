import { FoodCategory, InventoryItem, Recipe, RecipeMatch, StorageZone } from '@/lib/types';

export const cn = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(' ');

export const storageLabels: Record<StorageZone, string> = {
  fridge: 'Ngăn mát',
  freezer: 'Ngăn đông',
  pantry: 'Tủ khô',
};

export const categoryStyles: Record<FoodCategory, string> = {
  'Rau củ': 'bg-emerald-50 text-emerald-700',
  'Thịt cá': 'bg-rose-50 text-rose-700',
  'Sữa trứng': 'bg-amber-50 text-amber-700',
  'Đồ khô': 'bg-orange-50 text-orange-700',
  'Gia vị': 'bg-violet-50 text-violet-700',
  'Đồ uống': 'bg-sky-50 text-sky-700',
  'Trái cây': 'bg-pink-50 text-pink-700',
};

const toDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return new Date();
  }
  return date;
};

export const formatDate = (value: string) =>
  new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(toDate(value));

export const formatDateTime = (value: string) =>
  new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(toDate(value));

export const createDateFromToday = (days: number) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
};

export const daysUntil = (value: string) => {
  const target = toDate(value);
  const now = new Date();
  target.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
};

export const addDaysToDate = (value: string, days: number) => {
  const target = toDate(value);
  target.setDate(target.getDate() + days);
  return target.toISOString().slice(0, 10);
};

export const getExpiryMeta = (value: string) => {
  const diff = daysUntil(value);

  if (diff < 0) {
    return {
      tone: 'danger',
      label: `Quá hạn ${Math.abs(diff)} ngày`,
      description: 'Cần xử lý ngay hôm nay',
      className: 'border-rose-200 bg-rose-50 text-rose-700',
    } as const;
  }

  if (diff <= 2) {
    return {
      tone: 'warning',
      label: diff === 0 ? 'Hết hạn hôm nay' : `Còn ${diff} ngày`,
      description: 'Ưu tiên nấu trước',
      className: 'border-amber-200 bg-amber-50 text-amber-700',
    } as const;
  }

  if (diff <= 7) {
    return {
      tone: 'soft',
      label: `Còn ${diff} ngày`,
      description: 'Nên theo dõi sát',
      className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    } as const;
  }

  return {
    tone: 'stable',
    label: `Còn ${diff} ngày`,
    description: 'Ổn định',
    className: 'border-slate-200 bg-slate-50 text-slate-600',
  } as const;
};

export const getItemStatus = (item: InventoryItem) => {
  const diff = daysUntil(item.expiresAt);
  if (diff < 0) return 'expired';
  if (diff <= 3) return 'soon';
  return 'fresh';
};

export const sortInventory = (items: InventoryItem[], sort: string) => {
  const next = [...items];

  next.sort((a, b) => {
    if (sort === 'expiry-desc') {
      return toDate(b.expiresAt).getTime() - toDate(a.expiresAt).getTime();
    }
    if (sort === 'newest') {
      return toDate(b.addedAt).getTime() - toDate(a.addedAt).getTime();
    }
    if (sort === 'oldest') {
      return toDate(a.addedAt).getTime() - toDate(b.addedAt).getTime();
    }
    if (sort === 'name-asc') {
      return a.name.localeCompare(b.name, 'vi');
    }
    if (sort === 'name-desc') {
      return b.name.localeCompare(a.name, 'vi');
    }
    return toDate(a.expiresAt).getTime() - toDate(b.expiresAt).getTime();
  });

  return next;
};

export const updateSearchParams = (
  params: URLSearchParams,
  updates: Record<string, string | number | null | undefined>,
) => {
  Object.entries(updates).forEach(([key, value]) => {
    if (value === null || value === undefined || value === '' || value === 'all') {
      params.delete(key);
    } else {
      params.set(key, String(value));
    }
  });
  return params.toString();
};

export const getInventoryStats = (items: InventoryItem[]) => ({
  total: items.length,
  expiringSoon: items.filter((item) => {
    const diff = daysUntil(item.expiresAt);
    return diff >= 0 && diff <= 3;
  }).length,
  overdue: items.filter((item) => daysUntil(item.expiresAt) < 0).length,
  healthy: items.filter((item) => daysUntil(item.expiresAt) > 3).length,
  fridge: items.filter((item) => item.storage === 'fridge').length,
  freezer: items.filter((item) => item.storage === 'freezer').length,
  pantry: items.filter((item) => item.storage === 'pantry').length,
});

const normalizeIngredient = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();

export const scoreRecipes = (recipes: Recipe[], items: InventoryItem[]) => {
  const inventoryNames = new Set(items.map((item) => normalizeIngredient(item.name)));

  return recipes
    .map((recipe) => {
      const matchedIngredients = recipe.ingredients.filter((ingredient) =>
        inventoryNames.has(normalizeIngredient(ingredient)),
      );
      const missingIngredients = recipe.ingredients.filter(
        (ingredient) => !inventoryNames.has(normalizeIngredient(ingredient)),
      );
      const score = Math.round((matchedIngredients.length / recipe.ingredients.length) * 100);

      return {
        ...recipe,
        matchedIngredients,
        missingIngredients,
        score,
      } satisfies RecipeMatch;
    })
    .sort((a, b) => b.score - a.score || a.duration - b.duration || a.name.localeCompare(b.name, 'vi'));
};

export const paginate = <T,>(items: T[], page: number, pageSize: number) => {
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const startOffset = (currentPage - 1) * pageSize;
  const pageItems = items.slice(startOffset, startOffset + pageSize);

  return {
    items: pageItems,
    currentPage,
    totalPages,
    totalItems,
    startIndex: totalItems === 0 ? 0 : startOffset + 1,
    endIndex: totalItems === 0 ? 0 : startOffset + pageItems.length,
  };
};
