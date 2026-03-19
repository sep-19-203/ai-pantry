export type StorageZone = 'fridge' | 'freezer' | 'pantry';

export type FoodCategory =
  | 'Rau củ'
  | 'Thịt cá'
  | 'Sữa trứng'
  | 'Đồ khô'
  | 'Gia vị'
  | 'Đồ uống'
  | 'Trái cây';

export type RecipeDifficulty = 'Dễ' | 'Vừa' | 'Nâng cao';
export type RecipeFocus = 'Nhanh gọn' | 'Ăn lành mạnh' | 'Ưu tiên đồ sắp hết hạn';

export interface InventoryItem {
  id: string;
  name: string;
  category: FoodCategory;
  quantity: number;
  unit: string;
  storage: StorageZone;
  addedAt: string;
  expiresAt: string;
  note?: string;
}

export interface NewInventoryItem {
  name: string;
  category: FoodCategory;
  quantity: number;
  unit: string;
  storage: StorageZone;
  expiresAt: string;
  note?: string;
}

export interface Recipe {
  id: string;
  name: string;
  cuisine: string;
  duration: number;
  difficulty: RecipeDifficulty;
  focus: RecipeFocus;
  ingredients: string[];
  optionalIngredients?: string[];
  instructions: string[];
}

export interface RecipeMatch extends Recipe {
  score: number;
  matchedIngredients: string[];
  missingIngredients: string[];
}

export interface PantryBackup {
  version: number;
  exportedAt: string;
  items: InventoryItem[];
  favoriteRecipeIds?: string[];
}
