import { redirect } from "next/navigation";
import { AdminDashboard } from "@/modules/admin/dashboard/AdminDashboard";
import { getAdminSession } from "@/modules/admin/session.server";
import { listContactMessages } from "@/modules/contact/service.server";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const { items, counts } = await listContactMessages();

  return (
    <AdminDashboard
      username={session.sub}
      initialMessages={items}
      initialCounts={counts}
    />
  );
}
