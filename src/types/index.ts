export interface Profile {
  id: string;
  username: string;
  full_name: string;
  group_id: string;
  is_admin: boolean;
  created_at: string;
}

export interface Event {
  id: string;
  name: string;
  total_slots: number;
  picking_enabled: boolean;
  matching_enabled: boolean;
  created_by: string | null;
  created_at: string;
}

export interface NumberPick {
  id: string;
  event_id: string;
  user_id: string;
  number: number;
  created_at: string;
}

export interface Match {
  id: string;
  event_id: string;
  giver_id: string;
  receiver_number: number;
  gift_item: string;
  food_item: string;
  created_at: string;
}

export interface GiftItem {
  id: string;
  event_id: string;
  name: string;
  created_at: string;
}

export interface FoodItem {
  id: string;
  event_id: string;
  name: string;
  created_at: string;
}

export interface AppState {
  user: Profile | null;
  event: Event | null;
  numberPicks: NumberPick[];
  matches: Match[];
  giftItems: GiftItem[];
  foodItems: FoodItem[];
  loading: boolean;
}