import { createAdminClient } from "@/lib/supabase/admin";
import { requireWorkspaceContext } from "@/lib/workspace";

export async function GET(_request: Request, { params }: { params: { key: string } }) {
  if (!/^[a-f0-9]{32}-[a-f0-9]{16}\.(?:jpg|png|webp|gif|avif)$/.test(params.key)) {
    return new Response(null, { status: 404 });
  }

  const { workspaceId } = await requireWorkspaceContext();
  const { data, error } = await createAdminClient().storage
    .from("notion-recipe-photos")
    .download(`${workspaceId}/${params.key}`);

  if (error || !data) return new Response(null, { status: 404 });

  return new Response(data, {
    headers: {
      "Content-Type": data.type,
      "Cache-Control": "private, no-cache",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
