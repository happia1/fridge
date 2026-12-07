import "server-only";
import { createClient } from "@/lib/supabase/server";
import { type HomePhoto } from "@/lib/homePhotos";

const BUCKET = "home-photos";

export async function listHomePhotos(workspaceId: string): Promise<HomePhoto[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.storage.from(BUCKET).list(workspaceId, {
    sortBy: { column: "created_at", order: "desc" },
  });

  if (error || !data) return [];

  return data
    .filter((f) => f.name !== ".emptyFolderPlaceholder")
    .map((f) => ({ name: f.name, url: `/api/home-photo?name=${encodeURIComponent(f.name)}` }));
}
