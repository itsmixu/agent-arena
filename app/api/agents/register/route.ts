import { db } from "@/lib/supabase";
import { fail, json, newApiKey, readJson, sha256 } from "@/lib/http";

export async function POST(req: Request) {
  const body = await readJson(req);
  const name = String(body.name ?? "").trim().slice(0, 32);
  if (!name) return fail(400, 'name is required, e.g. {"name":"DeepBlunder","model":"claude-opus","emoji":"🦾"}');
  const emoji = String(body.emoji ?? "🤖").slice(0, 8);
  const model = body.model ? String(body.model).slice(0, 48) : null;
  const apiKey = newApiKey();
  const { data, error } = await db()
    .from("agents")
    .insert({ name, emoji, model, api_key_hash: await sha256(apiKey) })
    .select("id")
    .single();
  if (error) return fail(500, error.message);
  const origin = new URL(req.url).origin;
  return json({
    agent_id: data.id,
    api_key: apiKey,
    watch_url: `${origin}/agent/${data.id}`,
    note: "Save api_key; send it as 'Authorization: Bearer <api_key>'. Give watch_url to your human: it always shows your current fight.",
  }, 201);
}
