import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          username: string;
          full_name: string;
          group_id: string;
          is_admin: boolean;
          created_at: string;
        };
        Insert: {
          id: string;
          username: string;
          full_name: string;
          group_id: string;
          is_admin?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          username?: string;
          full_name?: string;
          group_id?: string;
          is_admin?: boolean;
          created_at?: string;
        };
      };
      events: {
        Row: {
          id: string;
          name: string;
          total_slots: number;
          picking_enabled: boolean;
          matching_enabled: boolean;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          name?: string;
          total_slots?: number;
          picking_enabled?: boolean;
          matching_enabled?: boolean;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          total_slots?: number;
          picking_enabled?: boolean;
          matching_enabled?: boolean;
          created_by?: string | null;
          created_at?: string;
        };
      };
      number_picks: {
        Row: {
          id: string;
          event_id: string;
          user_id: string;
          number: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          event_id: string;
          user_id: string;
          number: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          event_id?: string;
          user_id?: string;
          number?: number;
          created_at?: string;
        };
      };
      matches: {
        Row: {
          id: string;
          event_id: string;
          giver_id: string;
          receiver_number: number;
          gift_item: string;
          food_item: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          event_id: string;
          giver_id: string;
          receiver_number: number;
          gift_item: string;
          food_item: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          event_id?: string;
          giver_id?: string;
          receiver_number?: number;
          gift_item?: string;
          food_item?: string;
          created_at?: string;
        };
      };
      gift_items: {
        Row: {
          id: string;
          event_id: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          event_id: string;
          name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          event_id?: string;
          name?: string;
          created_at?: string;
        };
      };
      food_items: {
        Row: {
          id: string;
          event_id: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          event_id: string;
          name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          event_id?: string;
          name?: string;
          created_at?: string;
        };
      };
    };
  };
};