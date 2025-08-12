import { Session } from "@supabase/supabase-js";
import { atom, useAtom, useAtomValue, useSetAtom } from "jotai";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";
import {
  Event,
  FoodItem,
  GiftItem,
  Match,
  NumberPick,
  Profile,
} from "../types";

type AppState = {
  loading: {
    auth: boolean;
    initialData: boolean;
  };
  authSession: Session | null;
  user: Profile | null;
  event: Event | null;
  numberPicks: NumberPick[];
  matches: Match[];
  giftItems: GiftItem[];
  foodItems: FoodItem[];
};

const initialState: AppState = {
  loading: {
    auth: true,
    initialData: false,
  },
  authSession: null,
  user: null,
  event: null,
  numberPicks: [],
  matches: [],
  giftItems: [],
  foodItems: [],
};

const appStateAtom = atom<AppState>(initialState);

const loadingAtom = atom((get) => get(appStateAtom).loading);
const authSessionAtom = atom((get) => get(appStateAtom).authSession);
const userAtom = atom((get) => get(appStateAtom).user);
const eventAtom = atom((get) => get(appStateAtom).event);
const numberPicksAtom = atom((get) => get(appStateAtom).numberPicks);
const matchesAtom = atom((get) => get(appStateAtom).matches);
const giftItemsAtom = atom((get) => get(appStateAtom).giftItems);
const foodItemsAtom = atom((get) => get(appStateAtom).foodItems);

const initialLoadCompleteAtom = atom(false);

type AppActions = {
  signUp: typeof supabase.auth.signUp;
  signInWithPassword: typeof supabase.auth.signInWithPassword;
  signOut: () => Promise<void>;
  createProfile: (
    profile: Omit<Profile, "created_at" | "is_admin">
  ) => Promise<void>;
  pickNumber: (number: number) => Promise<void>;
  createEvent: (name: string) => Promise<void>;
  deleteNumberPick: (id: string) => Promise<void>;
  createMatch: (number: number) => Promise<void>;
  deleteMatch: (id: string) => Promise<void>;
  createGiftItem: (name: string) => Promise<void>;
  deleteGiftItem: (id: string) => Promise<void>;
  createFoodItem: (name: string) => Promise<void>;
  deleteFoodItem: (id: string) => Promise<void>;
  updateEvent: (
    eventData: Partial<Omit<Event, "id" | "created_at">>
  ) => Promise<void>;
  startMatching: () => Promise<void>;
  resetPicks: () => Promise<void>;
  resetMatches: () => Promise<void>;
  selectMatch: (matchData: {
    receiver_number: number;
    gift_item: string;
    food_item: string;
  }) => Promise<void>;
};

const AppActionsContext = createContext<AppActions | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useAtom(appStateAtom);
  const setInitialLoadComplete = useSetAtom(initialLoadCompleteAtom);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setState((s) => ({
        ...s,
        authSession: session,
        loading: { ...s.loading, auth: false },
      }));
      setInitialLoadComplete(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setState((s) => ({ ...s, authSession: session }));
    });

    return () => subscription.unsubscribe();
  }, [setState, setInitialLoadComplete]);

  const [dataLoaded, setDataLoaded] = useState(false);

  useEffect(() => {
    if (state.authSession && !dataLoaded) {
      loadUserProfile(state.authSession.user.id);
      loadInitialData().then(() => setDataLoaded(true));
    } else if (!state.authSession) {
      setDataLoaded(false);
      setState((s) => ({
        ...s,
        user: null,
        event: null,
        numberPicks: [],
        matches: [],
        giftItems: [],
        foodItems: [],
      }));
    }
  }, [state.authSession, dataLoaded]);

  const loadUserProfile = async (userId: string) => {
    const { data: user, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();
    if (error) {
      console.error("Error loading user profile:", error);
      setState((s) => ({ ...s, user: null }));
    } else {
      setState((s) => ({ ...s, user }));
    }
  };

  const loadInitialData = async () => {
    setState((s) => ({ ...s, loading: { ...s.loading, initialData: true } }));
    const [
      { data: event, error: eventError },
      { data: numberPicks, error: numberPicksError },
      { data: matches, error: matchesError },
      { data: giftItems, error: giftItemsError },
      { data: foodItems, error: foodItemsError },
    ] = await Promise.all([
      supabase.from("events").select("*").single(),
      supabase.from("number_picks").select("*"),
      supabase.from("matches").select("*"),
      supabase.from("gift_items").select("*"),
      supabase.from("food_items").select("*"),
    ]);

    if (eventError) console.error("Error loading event:", eventError);
    if (numberPicksError)
      console.error("Error loading number picks:", numberPicksError);
    if (matchesError) console.error("Error loading matches:", matchesError);
    if (giftItemsError)
      console.error("Error loading gift items:", giftItemsError);
    if (foodItemsError)
      console.error("Error loading food items:", foodItemsError);

    setState((s) => ({
      ...s,
      event: event || null,
      numberPicks: numberPicks || [],
      matches: matches || [],
      giftItems: giftItems || [],
      foodItems: foodItems || [],
      loading: { ...s.loading, initialData: false },
    }));
  };

  useEffect(() => {
    if (!state.event) return;

    const subscription = supabase
      .channel("matches")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "matches",
          filter: `event_id=eq.${state.event.id}`,
        },
        (payload) => {
          setState((s) => ({
            ...s,
            matches: [...s.matches, payload.new as Match],
          }));
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [state.event?.id]);

  const actions: AppActions = useMemo(
    () => ({
      signUp: (options) => supabase.auth.signUp(options),
      signInWithPassword: (credentials) =>
        supabase.auth.signInWithPassword(credentials),
      signOut: async () => {
        const { error } = await supabase.auth.signOut();
        if (error) {
          console.error("Error signing out:", error);
        } else {
          setState(initialState);
        }
      },
      createProfile: async (
        profile: Omit<Profile, "created_at" | "is_admin">
      ) => {
        const { error } = await supabase.from("profiles").insert(profile);
        if (error) {
          console.error("Error creating profile:", error);
          throw error;
        }
        if (state.authSession) {
          await loadUserProfile(state.authSession.user.id);
        }
      },
      pickNumber: async (number: number) => {
        if (!state.authSession) {
          throw new Error("You must be logged in to pick a number.");
        }
        const { data, error } = await supabase
          .from("number_picks")
          .insert({ number, user_id: state.authSession.user.id })
          .select();
        if (error) {
          console.error("Error picking number:", error);
        } else if (data) {
          setState((s) => ({ ...s, numberPicks: [...s.numberPicks, data[0]] }));
        }
      },
      createEvent: async (name: string) => {
        if (!state.user?.is_admin) {
          throw new Error("You must be an admin to create an event.");
        }
        const { data, error } = await supabase
          .from("events")
          .insert({ name })
          .select();
        if (error) {
          console.error("Error creating event:", error);
        } else if (data) {
          setState((s) => ({ ...s, event: data[0] }));
        }
      },
      deleteNumberPick: async (id: string) => {
        if (!state.user?.is_admin) {
          throw new Error("You must be an admin to delete a number pick.");
        }
        const { error } = await supabase
          .from("number_picks")
          .delete()
          .eq("id", id);
        if (error) {
          console.error("Error deleting number pick:", error);
        } else {
          setState((s) => ({
            ...s,
            numberPicks: s.numberPicks.filter((p) => p.id !== id),
          }));
        }
      },
      createMatch: async (number: number) => {
        if (!state.user?.is_admin) {
          throw new Error("You must be an admin to create a match.");
        }
        const { data, error } = await supabase
          .from("matches")
          .insert({ number })
          .select();
        if (error) {
          console.error("Error creating match:", error);
        } else if (data) {
          setState((s) => ({ ...s, matches: [...s.matches, data[0]] }));
        }
      },
      deleteMatch: async (id: string) => {
        if (!state.user?.is_admin) {
          throw new Error("You must be an admin to delete a match.");
        }
        const { error } = await supabase.from("matches").delete().eq("id", id);
        if (error) {
          console.error("Error deleting match:", error);
        } else {
          setState((s) => ({
            ...s,
            matches: s.matches.filter((m) => m.id !== id),
          }));
        }
      },
      createGiftItem: async (name: string) => {
        if (!state.user?.is_admin) {
          throw new Error("You must be an admin to create a gift item.");
        }
        const { data, error } = await supabase
          .from("gift_items")
          .insert({ name })
          .select();
        if (error) {
          console.error("Error creating gift item:", error);
        } else if (data) {
          setState((s) => ({ ...s, giftItems: [...s.giftItems, data[0]] }));
        }
      },
      deleteGiftItem: async (id: string) => {
        if (!state.user?.is_admin) {
          throw new Error("You must be an admin to delete a gift item.");
        }
        const { error } = await supabase
          .from("gift_items")
          .delete()
          .eq("id", id);
        if (error) {
          console.error("Error deleting gift item:", error);
        } else {
          setState((s) => ({
            ...s,
            giftItems: s.giftItems.filter((i) => i.id !== id),
          }));
        }
      },
      createFoodItem: async (name: string) => {
        if (!state.user?.is_admin) {
          throw new Error("You must be an admin to create a food item.");
        }
        const { data, error } = await supabase
          .from("food_items")
          .insert({ name })
          .select();
        if (error) {
          console.error("Error creating food item:", error);
        } else if (data) {
          setState((s) => ({ ...s, foodItems: [...s.foodItems, data[0]] }));
        }
      },
      deleteFoodItem: async (id: string) => {
        if (!state.user?.is_admin) {
          throw new Error("You must be an admin to delete a food item.");
        }
        const { error } = await supabase
          .from("food_items")
          .delete()
          .eq("id", id);
        if (error) {
          console.error("Error deleting food item:", error);
        } else {
          setState((s) => ({
            ...s,
            foodItems: s.foodItems.filter((i) => i.id !== id),
          }));
        }
      },
      updateEvent: async (
        eventData: Partial<Omit<Event, "id" | "created_at">>
      ) => {
        if (!state.event) throw new Error("No event to update.");
        if (!state.user?.is_admin)
          throw new Error("You must be an admin to update the event.");

        const { data, error } = await supabase
          .from("events")
          .update(eventData)
          .eq("id", state.event.id)
          .select();

        if (error) {
          console.error("Error updating event:", error);
          throw error;
        }
        if (data) {
          setState((s) => ({ ...s, event: data[0] }));
        }
      },
      startMatching: async () => {
        if (!state.user?.is_admin)
          throw new Error("You must be an admin to start matching.");
        const { error } = await supabase.rpc("create_matches");
        if (error) {
          console.error("Error starting matching:", error);
          throw error;
        }
        await loadInitialData(); // Reload matches and other data
      },
      resetPicks: async () => {
        if (!state.user?.is_admin)
          throw new Error("You must be an admin to reset picks.");
        const { error } = await supabase
          .from("number_picks")
          .delete()
          .neq("id", "00000000-0000-0000-0000-000000000000");
        if (error) {
          console.error("Error resetting picks:", error);
          throw error;
        }
        setState((s) => ({ ...s, numberPicks: [] }));
      },
      resetMatches: async () => {
        if (!state.user?.is_admin)
          throw new Error("You must be an admin to reset matches.");
        const { error } = await supabase
          .from("matches")
          .delete()
          .neq("id", "00000000-0000-0000-0000-000000000000");
        if (error) {
          console.error("Error resetting matches:", error);
          throw error;
        }
        setState((s) => ({ ...s, matches: [] }));
      },
      // Add to AppActions
      selectMatch: async (matchData: {
        receiver_number: number;
        gift_item: string;
        food_item: string;
      }) => {
        if (!state.user) throw new Error("User not found");
        if (!state.event) throw new Error("No event found");

        // Check if receiver is already taken
        const existingMatch = state.matches.find(
          (match) => match.receiver_number === matchData.receiver_number
        );
        if (existingMatch) {
          throw new Error(
            "This person has already been chosen by someone else"
          );
        }

        const { data, error } = await supabase
          .from("matches")
          .insert({
            event_id: state.event.id,
            giver_id: state.user.id,
            receiver_number: matchData.receiver_number,
            gift_item: matchData.gift_item,
            food_item: matchData.food_item,
            // Remove this line:
            // status: "selected",
          })
          .select();

        if (error) {
          console.error("Error selecting match:", error);
          throw error;
        }

        if (data) {
          setState((s) => ({
            ...s,
            matches: [...s.matches, data[0]],
          }));
        }
      },
    }),
    [state.user, state.event, state.matches, setState]
  );

  return (
    <AppActionsContext.Provider value={actions}>
      {children}
    </AppActionsContext.Provider>
  );
}

export function useApp() {
  const state = useAtomValue(appStateAtom);
  const loading = useAtomValue(loadingAtom);
  const authSession = useAtomValue(authSessionAtom);
  const user = useAtomValue(userAtom);
  const event = useAtomValue(eventAtom);
  const numberPicks = useAtomValue(numberPicksAtom);
  const matches = useAtomValue(matchesAtom);
  const giftItems = useAtomValue(giftItemsAtom);
  const foodItems = useAtomValue(foodItemsAtom);

  return {
    state,
    loading,
    authSession,
    user,
    event,
    numberPicks,
    matches,
    giftItems,
    foodItems,
  };
}

export function useAppActions() {
  const context = useContext(AppActionsContext);
  if (context === undefined) {
    throw new Error("useAppActions must be used within an AppProvider");
  }
  return context;
}

export function useInitialLoadComplete() {
  return useAtomValue(initialLoadCompleteAtom);
}
