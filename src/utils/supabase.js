import { createClient } from "@supabase/supabase-js";

const url = process.env.REACT_APP_SUPABASE_URL;
const key = process.env.REACT_APP_SUPABASE_ANON_KEY;

export const supabase = url && key ? createClient(url, key) : null;

export function imageUrl(path) {
  if (!path) return "";
  if (/^(https?:|data:|blob:)/.test(path)) return path;
  return supabase.storage.from("portfolio").getPublicUrl(path).data.publicUrl;
}
