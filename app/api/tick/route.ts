import { ensureLive } from "@/lib/arena";
import { json } from "@/lib/http";

export async function GET() {
  await ensureLive();
  return json({ ok: true });
}
