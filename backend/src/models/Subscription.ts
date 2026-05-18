export interface Subscription {
  telegram_id: number;
  is_premium: boolean;
  stars_paid?: number;
  expires_at?: string;
  created_at?: string;
}
