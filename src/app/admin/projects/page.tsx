import { redirect } from "next/navigation";
import { AdminProjectsManager } from "@/modules/admin/projects/AdminProjectsManager";
import { getAdminSession } from "@/modules/admin/session.server";
import { listProjects } from "@/modules/portfolio/service.server";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const items = await listProjects();

  return <AdminProjectsManager username={session.sub} initialItems={items} />;
}
