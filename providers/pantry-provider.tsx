'use client';

import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { demoInventory, offlineRecipes } from '@/lib/mock-data';
import { InventoryItem, NewInventoryItem, PantryBackup, Recipe } from '@/lib/types';
import { addDaysToDate } from '@/lib/utils';

const STORAGE_KEY_ITEMS = 'ai-pantry-ui/items';
const STORAGE_KEY_FAVORITES = 'ai-pantry-ui/favorite-recipes';

interface PantryContextValue {
  items: InventoryItem[];
  recipes: Recipe[];
  favoriteRecipeIds: string[];
  isReady: boolean;
  online: boolean;
  addItem: (payload: NewInventoryItem) => void;
  updateItem: (id: string, payload: NewInventoryItem) => void;
  removeItem: (id: string) => void;
  duplicateItem: (id: string) => void;
  useItem: (id: string, amount?: number) => void;
  bumpExpiry: (id: string, days: number) => void;
  getItemById: (id: string) => InventoryItem | undefined;
  toggleFavoriteRecipe: (id: string) => void;
  seedDemo: () => void;
  clearAll: () => void;
  exportBackup: () => void;
  importBackup: (file: File) => Promise<{ ok: boolean; message: string }>;
}

const PantryContext = createContext<PantryContextValue | null>(null);

const createId = () =>
  globalThis.crypto?.randomUUID?.() ?? `item-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;

const toInventoryItem = (payload: NewInventoryItem): InventoryItem => ({
  id: createId(),
  addedAt: new Date().toISOString(),
  ...payload,
});

const loadArray = <T,>(key: string, fallback: T[]): T[] => {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T[];
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

export function PantryProvider({ children }: PropsWithChildren) {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [favoriteRecipeIds, setFavoriteRecipeIds] = useState<string[]>([]);
  const [online, setOnline] = useState(true);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const syncOnline = () => setOnline(window.navigator.onLine);
    syncOnline();

    setItems(loadArray<InventoryItem>(STORAGE_KEY_ITEMS, demoInventory));
    setFavoriteRecipeIds(loadArray<string>(STORAGE_KEY_FAVORITES, []));
    setIsReady(true);

    window.addEventListener('online', syncOnline);
    window.addEventListener('offline', syncOnline);

    return () => {
      window.removeEventListener('online', syncOnline);
      window.removeEventListener('offline', syncOnline);
    };
  }, []);

  useEffect(() => {
    if (!isReady) return;
    window.localStorage.setItem(STORAGE_KEY_ITEMS, JSON.stringify(items));
  }, [isReady, items]);

  useEffect(() => {
    if (!isReady) return;
    window.localStorage.setItem(STORAGE_KEY_FAVORITES, JSON.stringify(favoriteRecipeIds));
  }, [favoriteRecipeIds, isReady]);

  const value = useMemo<PantryContextValue>(
    () => ({
      items,
      recipes: offlineRecipes,
      favoriteRecipeIds,
      isReady,
      online,
      addItem: (payload: NewInventoryItem) => setItems((current) => [toInventoryItem(payload), ...current]),
      updateItem: (id: string, payload: NewInventoryItem) =>
        setItems((current) => current.map((item) => (item.id === id ? { ...item, ...payload } : item))),
      removeItem: (id: string) => setItems((current) => current.filter((item) => item.id !== id)),
      duplicateItem: (id: string) =>
        setItems((current) => {
          const target = current.find((item) => item.id === id);
          if (!target) return current;
          return [
            {
              ...target,
              id: createId(),
              name: `${target.name} (bản sao)`,
              addedAt: new Date().toISOString(),
            },
            ...current,
          ];
        }),
      useItem: (id: string, amount = 1) =>
        setItems((current) =>
          current.flatMap((item) => {
            if (item.id !== id) return [item];
            const nextQuantity = item.quantity - amount;
            if (nextQuantity <= 0) return [];
            return [{ ...item, quantity: nextQuantity }];
          }),
        ),
      bumpExpiry: (id: string, days: number) =>
        setItems((current) =>
          current.map((item) =>
            item.id === id ? { ...item, expiresAt: addDaysToDate(item.expiresAt, days) } : item,
          ),
        ),
      getItemById: (id: string) => items.find((item) => item.id === id),
      toggleFavoriteRecipe: (id: string) =>
        setFavoriteRecipeIds((current) =>
          current.includes(id) ? current.filter((value) => value !== id) : [id, ...current],
        ),
      seedDemo: () => {
        setItems(demoInventory);
        setFavoriteRecipeIds([]);
      },
      clearAll: () => {
        setItems([]);
        setFavoriteRecipeIds([]);
      },
      exportBackup: () => {
        const backup: PantryBackup = {
          version: 2,
          exportedAt: new Date().toISOString(),
          items,
          favoriteRecipeIds,
        };

        const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = `ai-pantry-backup-${new Date().toISOString().slice(0, 10)}.json`;
        anchor.click();
        URL.revokeObjectURL(url);
      },
      importBackup: async (file: File) => {
        try {
          const raw = await file.text();
          const parsed = JSON.parse(raw) as PantryBackup;
          if (!Array.isArray(parsed.items)) {
            return { ok: false, message: 'File backup không đúng định dạng.' };
          }
          setItems(parsed.items);
          setFavoriteRecipeIds(Array.isArray(parsed.favoriteRecipeIds) ? parsed.favoriteRecipeIds : []);
          return { ok: true, message: 'Đã khôi phục dữ liệu thành công.' };
        } catch {
          return { ok: false, message: 'Không đọc được file backup.' };
        }
      },
    }),
    [favoriteRecipeIds, isReady, items, online],
  );

  return <PantryContext.Provider value={value}>{children}</PantryContext.Provider>;
}

export function usePantry() {
  const context = useContext(PantryContext);
  if (!context) {
    throw new Error('usePantry must be used within PantryProvider');
  }
  return context;
}
