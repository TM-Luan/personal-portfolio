import type { NextRequest } from "next/server";
import {
  handleCreateAdminTechStack,
  handleListAdminTechStack,
} from "@/server/admin/portfolio-http.server";

export async function GET() {
  return handleListAdminTechStack();
}

export async function POST(request: NextRequest) {
  return handleCreateAdminTechStack(request);
}
