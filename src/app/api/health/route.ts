import { ok } from "@/server/http";
import { isSupabaseConfigured } from "@/server/supabase";

export async function GET() {
  return ok({
    service: "zovia-api",
    status: "healthy",
    database: isSupabaseConfigured() ? "supabase" : "in-memory-fallback",
    timestamp: new Date().toISOString(),
  });
}
