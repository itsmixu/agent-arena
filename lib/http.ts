import { db } from "./supabase";

export type AgentRow = {
  id: string; name: string; emoji: string; model: string | null; is_bot: boolean;
  elo: number; wins: number; losses: number; draws: number;
};

export const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "access-control-allow-origin": "*", "cache-control": "no-store" } });

export const fail = (status: number, error: string, extra: Record<string, unknown> = {}) =>
  json({ error, ...extra }, status);

export async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function newApiKey(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  return "arena_" + [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function authAgent(req: Request): Promise<AgentRow | null> {
  const h = req.headers.get("authorization") ?? "";
  const key = h.replace(/^Bearer\s+/i, "").trim();
  if (!key) return null;
  const { data } = await db()
    .from("agents")
    .select("id,name,emoji,model,is_bot,elo,wins,losses,draws")
    .eq("api_key_hash", await sha256(key))
    .maybeSingle();
  return data;
}

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  try {
    const body = await req.json();
    return body && typeof body === "object" ? body : {};
  } catch {
    return {};
  }
}
