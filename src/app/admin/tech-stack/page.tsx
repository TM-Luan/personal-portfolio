import { redirect } from "next/navigation";
import { getAdminSession } from "@/modules/admin/session.server";
import { AdminTechStackManager } from "@/modules/admin/tech-stack/AdminTechStackManager";
import { listTechStackItems } from "@/modules/portfolio/service.server";

export const dynamic = "force-dynamic";

export default async function AdminTechStackPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const items = await listTechStackItems();

  return <AdminTechStackManager username={session.sub} initialItems={items} />;
}
