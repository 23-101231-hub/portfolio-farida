import { useSyncExternalStore } from "react";
import { ALL_WORK, CATEGORIES } from "../components/intro/projects";
import { imageUrl, supabase } from "./supabase";

const LOCAL_WORK = ALL_WORK.filter((p) => p.image);
const bySlug = Object.fromEntries(LOCAL_WORK.map((p) => [p.slug, p]));

let state = { all: LOCAL_WORK, categories: CATEGORIES, ready: !supabase };
const listeners = new Set();

const siteSlug = (row) => (row.live_url || "").match(/\/work\/([^/?#]+)/)?.[1];
const uploaded = (path) => Boolean(path) && (path.startsWith("uploads/") || /^https?:/.test(path));

function toItem(row, category, images) {
  const local = bySlug[siteSlug(row)] || bySlug[row.slug];
  const thumb = uploaded(row.thumbnail_path) ? imageUrl(row.thumbnail_path) : null;
  const gallery = images.filter((i) => uploaded(i.image_path)).map((i) => imageUrl(i.image_path));

  if (local)
    return {
      ...local,
      title: row.title,
      category,
      ...(thumb && { image: thumb, full: thumb }),
      ...(gallery.length && { gallery }),
    };

  return {
    slug: row.slug,
    title: row.title,
    category,
    image: thumb,
    full: thumb,
    gallery,
    group: row.project_type && row.project_type !== "general" ? row.project_type : undefined,
    device: category === "UX/UI" ? undefined : "render",
    statement: row.short_description || row.description,
  };
}

async function load() {
  const [cats, rows, imgs] = await Promise.all([
    supabase.from("categories").select("category_id, name").order("display_order"),
    supabase.from("projects").select("*").eq("status", "published").order("display_order"),
    supabase.from("project_images").select("project_id, image_path, display_order").order("display_order"),
  ]);
  const error = cats.error || rows.error || imgs.error;
  if (error) throw error;

  const names = Object.fromEntries(cats.data.map((c) => [c.category_id, c.name]));
  const all = rows.data
    .map((r) => toItem(r, names[r.category_id], imgs.data.filter((i) => i.project_id === r.project_id)))
    .filter((p) => p.image);
  return { all, categories: cats.data.map((c) => c.name), ready: true };
}

function emit(next) {
  state = next;
  listeners.forEach((l) => l());
}

if (supabase)
  load()
    .then(emit)
    .catch(() => emit({ ...state, ready: true }));

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export default function useWork() {
  const { all, categories, ready } = useSyncExternalStore(subscribe, () => state);
  const visible = all.filter((p) => p.work !== false);
  return {
    all,
    visible,
    categories,
    ready,
    find: (slug) => all.find((p) => p.slug === slug),
  };
}
