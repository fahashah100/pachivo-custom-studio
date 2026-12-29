import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { SiteImage } from "@/store/site-types";

// The admin screens read and write rows as plain records; the database rules allow writes for admins only.
export const adminDb = supabase as unknown as SupabaseClient;

export type Entry = Record<string, unknown>;
export const str = (value: unknown) => (typeof value === "string" ? value : "");

export function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

const extensions: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };
const uploadLimit = 5 * 1024 * 1024;

// Uploads a photo and returns how the site should show it.
export async function uploadImage(file: File, folder: string): Promise<SiteImage> {
  const extension = extensions[file.type];
  if (!extension) throw new Error("Choose a PNG, JPG or WebP photo.");
  if (file.size > uploadLimit) throw new Error("Photos must be 5 MB or smaller.");

  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) throw new Error("This photo could not be read.");
  const { width, height } = bitmap;
  bitmap.close();

  const path = `${folder}/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from("site-media").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
  if (error) throw new Error("The photo could not be uploaded. Check that you are signed in as an admin.");
  return { src: `/api/public/media/${path}`, alt: "", width, height };
}
