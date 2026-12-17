import { hasDatabaseConfig } from "@/server/shared/database.server";
import { jsonOk } from "@/server/shared/http-response.server";

export async function GET() {
  return jsonOk({
    status: "ok",
    database: hasDatabaseConfig() ? "postgres" : "in-memory",
  });
}
