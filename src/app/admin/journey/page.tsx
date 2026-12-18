import { redirect } from "next/navigation";
import { AdminJourneyManager } from "@/modules/admin/journey/AdminJourneyManager";
import { getAdminSession } from "@/modules/admin/session.server";
import { listJourneyItems } from "@/modules/portfolio/service.server";

export const dynamic = "force-dynamic";

export default async function AdminJourneyPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const items = await listJourneyItems();

  return <AdminJourneyManager username={session.sub} initialItems={items} />;
}
