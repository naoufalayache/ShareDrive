import "react-native-url-polyfill/auto";
import "expo-sqlite/localStorage/install";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabasePublishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error(
    "Les variables Supabase sont manquantes. Vérifie le fichier .env.",
  );
}

const authStorage = {
  getItem: async (key: string): Promise<string | null> => {
    if (typeof localStorage === "undefined") return null;
    return localStorage.getItem(key);
  },

  setItem: async (key: string, value: string): Promise<void> => {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(key, value);
  },

  removeItem: async (key: string): Promise<void> => {
    if (typeof localStorage === "undefined") return;
    localStorage.removeItem(key);
  },
};

export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    storage: authStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    flowType: "pkce",
  },
});
