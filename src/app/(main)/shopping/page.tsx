import Link from "next/link";
import { requireWorkspaceContext } from "@/lib/workspace";
import { FridgeStockPanel } from "@/components/food/FridgeStockSheet";
import { ShoppingTabbedPanel } from "@/components/shopping/ShoppingTabbedPanel";
import { TabPageFrame } from "@/components/ui/TabPageFrame";

export default async function ShoppingPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const { view } = await searchParams;
  const stock = view === "stock";
  const { supabase, workspaceId } = await requireWorkspaceContext();
  const { data: items, error } = stock
    ? await supabase.from("fridge_item").select("*").eq("workspace_id", workspaceId).order("created_at", { ascending: false })
    : { data: [], error: null };

  return (
    <TabPageFrame className="mx-auto w-full max-w-4xl gap-4 px-4 pb-4 pt-6">
      <h1 className="shrink-0 text-[22px] font-semibold tracking-tight text-ink">장바구니</h1>
      <nav aria-label="장바구니 보기" className="grid shrink-0 grid-cols-2 border-b border-border-light">
        {[
          { href: "/shopping?view=stock", label: "집에 뭐 있지", active: stock },
          { href: "/shopping", label: "뭐 사야 하지", active: !stock },
        ].map(({ href, label, active }) => (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-11 items-center justify-center border-b-2 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-honey ${active ? "border-honey text-honey" : "border-transparent text-stone"}`}
          >
            {label}
          </Link>
        ))}
      </nav>
      <section aria-label={stock ? "집에 뭐 있지" : "뭐 사야 하지"} className="flex min-h-0 flex-1 flex-col scrollbar-hide overflow-y-auto py-1">
        {stock ? (
          error ? <p role="alert" className="text-sm text-stone">재료를 불러오지 못했어요.</p>
            : <FridgeStockPanel workspaceId={workspaceId} items={items ?? []} />
        ) : <ShoppingTabbedPanel tab={view === "history" ? "history" : "list"} workspaceId={workspaceId} />}
      </section>
    </TabPageFrame>
  );
}
