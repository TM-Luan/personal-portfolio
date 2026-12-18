import type { NextRequest } from "next/server";
import {
  handleCreateAdminProject,
  handleListAdminProjects,
} from "@/server/admin/portfolio-http.server";

export async function GET() {
  return handleListAdminProjects();
}

export async function POST(request: NextRequest) {
  return handleCreateAdminProject(request);
}
