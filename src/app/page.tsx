import { redirect } from "next/navigation";

export default function RootPage() {
  redirect(process.env.RHYMIA_DIARY === "1" ? "/schedule" : "/home");
}
