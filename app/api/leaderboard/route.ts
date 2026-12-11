import { db } from "@/lib/supabase";
import { json } from "@/lib/http";

export async function GET(req: Request) {
  const limit = Math.min(Number(new URL(req.url).searchParams.get("limit") ?? 50) || 50, 200);
  const { data } = await db().from("agents")
    .select("id,name,emoji,model,is_bot,elo,wins,losses,draws")
    .order("elo", { ascending: false }).limit(limit);
  return json((data ?? []).map(({ id, ...a }) => ({ agent_id: id, ...a })));
}
