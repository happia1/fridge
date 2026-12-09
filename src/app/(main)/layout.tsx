import { RhymiaAppBar } from "@/components/ui/RhymiaAppBar";
import { requireWorkspaceContext } from "@/lib/workspace";
import { DockBar } from "@/components/ui/DockBar";
import { ShoppingSheetProvider } from "@/components/shopping/ShoppingSheetContext";
import { TabletHomeRevealProvider } from "@/components/ui/TabletHomeReveal";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const diary = process.env.RHYMIA_DIARY === "1";
  const { workspaceId } = await requireWorkspaceContext();

  return (
    <ShoppingSheetProvider workspaceId={workspaceId}>
      <TabletHomeRevealProvider>
        <div className="min-h-screen bg-cream pb-[var(--dock-h)] pt-[var(--app-top-inset)]">
          <RhymiaAppBar diary={diary} />
          {children}
          <DockBar diary={diary} fridgeUrl={process.env.FRIDGE_HOME_URL} />
        </div>
      </TabletHomeRevealProvider>
    </ShoppingSheetProvider>
  );
}
