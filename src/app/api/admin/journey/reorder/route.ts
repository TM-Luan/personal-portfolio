import type { NextRequest } from "next/server";
import { handleReorderAdminJourney } from "@/server/admin/portfolio-http.server";

export async function POST(request: NextRequest) {
  return handleReorderAdminJourney(request);
}
