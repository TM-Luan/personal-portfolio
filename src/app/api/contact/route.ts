import type { NextRequest } from "next/server";
import { handleCreateContactMessage } from "@/server/contact/contact-http.server";

export async function POST(request: NextRequest) {
  return handleCreateContactMessage(request);
}
