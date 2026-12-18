import type { NextRequest } from "next/server";
import {
  handleCreateAdminJourney,
  handleListAdminJourney,
} from "@/server/admin/portfolio-http.server";

export async function GET() {
  return handleListAdminJourney();
}

export async function POST(request: NextRequest) {
  return handleCreateAdminJourney(request);
}
