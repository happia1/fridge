import { requireWorkspaceContext } from "@/lib/workspace";

export async function GET(request: Request) {
  const name = new URL(request.url).searchParams.get("name");
  if (!name || !/^[\w.-]+\.jpg$/i.test(name)) return new Response(null, { status: 404 });

  const { supabase, workspaceId } = await requireWorkspaceContext();
  const { data, error } = await supabase.storage.from("home-photos").download(`${workspaceId}/${name}`);
  if (error || !data) return new Response(null, { status: 404 });

  return new Response(data, {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, no-cache", "X-Content-Type-Options": "nosniff" },
  });
}
