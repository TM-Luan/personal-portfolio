import { handleAdminLogout } from "@/server/admin/auth-http.server";

export async function POST() {
  return handleAdminLogout();
}
