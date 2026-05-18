export interface FoodEntry {
  id?: number;
  telegram_id: number;
  food_name: string;
  calories: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  photo_url?: string;
  confidence?: number;
  created_at?: string;
}
