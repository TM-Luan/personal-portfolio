import type { NextRequest } from "next/server";
import { handleAdminLogin } from "@/server/admin/auth-http.server";

export async function POST(request: NextRequest) {
  return handleAdminLogin(request);
}
