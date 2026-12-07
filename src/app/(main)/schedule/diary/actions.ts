"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireWorkspaceContext } from "@/lib/workspace";
import { isDiaryDate } from "./date";

export async function saveDiary(formData: FormData) {
  const date = formData.get("date");
  const text = formData.get("content");
  if (!isDiaryDate(date) || typeof text !== "string" || text.length > 20_000 || !text.trim()) {
    throw new Error("날짜와 일기 내용을 확인해 주세요.");
  }

  const { supabase, workspaceId, user } = await requireWorkspaceContext();
  const { error } = await supabase.from("diary").upsert({
    workspace_id: workspaceId,
    author_id: user.id,
    date,
    content: text.trim(),
    day_of_week: new Date(`${date}T00:00:00Z`).getUTCDay(),
  }, { onConflict: "workspace_id,author_id,date" });
  if (error) throw new Error("일기를 저장하지 못했어요.");

  revalidatePath("/schedule/diary");
  redirect(`/schedule/diary?date=${date}&saved=1`);
}
