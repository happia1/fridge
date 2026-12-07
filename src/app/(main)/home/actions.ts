"use server";

import { requireWorkspaceContext } from "@/lib/workspace";
import { MAX_HOME_PHOTOS } from "@/lib/homePhotos";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { HOME_SECTION_IDS, type HomeSectionId } from "@/lib/homeLayout";

export async function addShoppingItem(workspaceId: string, name: string) {
  const trimmed = name.trim();
  if (!trimmed) return;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { error } = await supabase
    .from("shopping_item")
    .insert({ workspace_id: workspaceId, name: trimmed, added_by: user.id });

  if (error) throw new Error(error.message);

  revalidatePath("/home");
}

export async function toggleShoppingPurchased(itemId: string, purchased: boolean) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const { error } = await supabase
    .from("shopping_item")
    .update({
      is_purchased: purchased,
      purchased_at: purchased ? new Date().toISOString() : null,
      purchased_by: purchased ? user.id : null,
    })
    .eq("id", itemId);

  if (error) throw new Error(error.message);

  revalidatePath("/home");
}

export async function deleteShoppingItem(itemId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("shopping_item").delete().eq("id", itemId);
  if (error) throw new Error(error.message);
  revalidatePath("/home");
}

export async function toggleMealParticipation(
  mealId: string,
  currentStatus: boolean | null
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const nextStatus = currentStatus !== true;

  const { error } = await supabase
    .from("meal_participation")
    .upsert(
      { meal_id: mealId, user_id: user.id, status: nextStatus },
      { onConflict: "meal_id,user_id" }
    );

  if (error) throw new Error(error.message);

  revalidatePath("/home");
  revalidatePath("/food");
}

export async function updateHomeLayout(order: HomeSectionId[]) {
  const validOrder = order.filter((id) => HOME_SECTION_IDS.includes(id));

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("로그인이 필요해요.");

  const { error } = await supabase
    .from("users")
    .update({ home_layout: validOrder })
    .eq("id", user.id);

  if (error) throw new Error(error.message);

  revalidatePath("/home");
}

export async function uploadHomePhoto(data: FormData) {
  const photo = data.get("photo");
  if (!(photo instanceof File) || photo.type !== "image/jpeg" || !photo.size || photo.size > 950_000) return null;

  const { supabase, workspaceId } = await requireWorkspaceContext();
  const bucket = supabase.storage.from("home-photos");
  const { data: files, error: listError } = await bucket.list(workspaceId);
  if (listError || !files || files.filter(({ name }) => name !== ".emptyFolderPlaceholder").length >= MAX_HOME_PHOTOS) return null;

  const name = `${crypto.randomUUID()}.jpg`;
  const { error } = await bucket.upload(`${workspaceId}/${name}`, photo, { contentType: "image/jpeg" });
  if (error) return null;

  revalidatePath("/home");
  return { name, url: `/api/home-photo?name=${name}` };
}

export async function deleteHomePhoto(name: string) {
  if (!/^[\w.-]+\.jpg$/i.test(name)) return false;

  const { supabase, workspaceId } = await requireWorkspaceContext();
  const { error } = await supabase.storage.from("home-photos").remove([`${workspaceId}/${name}`]);
  if (error) return false;

  revalidatePath("/home");
  return true;
}
