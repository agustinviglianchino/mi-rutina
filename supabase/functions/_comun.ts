// Piezas compartidas por las funciones de PLENA FIT Pro.
export const URL = Deno.env.get("SUPABASE_URL")!;
// Clave secreta del proyecto: la nueva (sb_secret_…) o, si no está, la vieja service_role.
function claveSecreta(): string {
  try {
    const j = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
    const v = j.default || Object.values(j)[0];
    if (v) return String(v);
  } catch { /* sigue */ }
  return Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
}
const SR = claveSecreta();
export const MP = Deno.env.get("MP_ACCESS_TOKEN") || "";
export const PRECIO = Number(Deno.env.get("PRO_PRECIO") || "6990");

export const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
export const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...CORS, "Content-Type": "application/json" } });

/** Usuario dueño del token que manda la app, o null. */
export async function usuario(req: Request): Promise<{ id: string; email: string } | null> {
  const t = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (!t) return null;
  const r = await fetch(`${URL}/auth/v1/user`, { headers: { apikey: SR, Authorization: `Bearer ${t}` } });
  if (!r.ok) return null;
  const u = await r.json();
  return u?.id ? { id: u.id, email: u.email || "" } : null;
}

// Las claves nuevas (sb_…) van solo en "apikey"; las viejas (JWT) también como Bearer.
export const db: Record<string, string> = SR.startsWith("sb_")
  ? { apikey: SR, "Content-Type": "application/json" }
  : { apikey: SR, Authorization: `Bearer ${SR}`, "Content-Type": "application/json" };
export async function leerSuscripcion(uid: string) {
  const r = await fetch(`${URL}/rest/v1/suscripciones?user_id=eq.${uid}&select=*`, { headers: db });
  return ((await r.json()) as any[])[0] || null;
}
export async function guardarSuscripcion(fila: Record<string, unknown>) {
  const r = await fetch(`${URL}/rest/v1/suscripciones?on_conflict=user_id`, {
    method: "POST", headers: { ...db, Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ ...fila, actualizado: new Date().toISOString() }),
  });
  if (!r.ok) throw new Error("db " + r.status + " " + (await r.text()));
}

/** Estado de Mercado Pago → estado nuestro. */
export const estadoDe = (s: string) =>
  s === "authorized" ? "activo" : s === "paused" ? "pausado" : s === "cancelled" ? "cancelado" : "pendiente";

export async function leerPreapproval(id: string) {
  const r = await fetch(`https://api.mercadopago.com/preapproval/${encodeURIComponent(id)}`, { headers: { Authorization: `Bearer ${MP}` } });
  if (!r.ok) throw new Error("mp " + r.status);
  return await r.json();
}
