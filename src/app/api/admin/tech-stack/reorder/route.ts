import type { NextRequest } from "next/server";
import { handleReorderAdminTechStack } from "@/server/admin/portfolio-http.server";

export async function POST(request: NextRequest) {
  return handleReorderAdminTechStack(request);
}
