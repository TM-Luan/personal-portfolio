import type { NextRequest } from "next/server";
import { handleListAdminMessages } from "@/server/admin/messages-http.server";

export async function GET(request: NextRequest) {
  return handleListAdminMessages(request);
}
