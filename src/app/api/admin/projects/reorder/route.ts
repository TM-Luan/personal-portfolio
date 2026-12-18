import type { NextRequest } from "next/server";
import { handleReorderAdminProjects } from "@/server/admin/portfolio-http.server";

export async function POST(request: NextRequest) {
  return handleReorderAdminProjects(request);
}
