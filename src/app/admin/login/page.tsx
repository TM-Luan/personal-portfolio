import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/modules/admin/login/AdminLoginForm";
import { getAdminSession } from "@/modules/admin/session.server";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  return <AdminLoginForm />;
}
