import { RhymiaAppBar } from "@/components/ui/RhymiaAppBar";
import { requireWorkspaceContext } from "@/lib/workspace";
import { MobileFridgeShell } from "@/components/ui/MobileFridgeShell";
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
        <MobileFridgeShell diary={diary} appBar={<RhymiaAppBar diary={diary} />}
          diaryUrl={process.env.FRIDGE_DIARY_URL} ledgerUrl={process.env.FRIDGE_LEDGER_URL}>
          {children}
        </MobileFridgeShell>
      </TabletHomeRevealProvider>
    </ShoppingSheetProvider>
  );
}
