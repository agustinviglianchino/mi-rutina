// Cuenta (con código por mail), estado de la suscripción Pro y respaldo de datos.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SUPA_KEY, SUPA_URL } from "./config";

const KS = "plena.sesion.v1";
const KE = "plena.pro.v1";
export type Sesion = { access: string; refresh: string; vence: number; email: string; uid: string };
export type EstadoPro = "activo" | "pendiente" | "pausado" | "cancelado" | "ninguna";

const h = (token?: string) => ({ apikey: SUPA_KEY, Authorization: `Bearer ${token || SUPA_KEY}`, "Content-Type": "application/json" });

async function guardar(s: Sesion | null) {
  if (s) await AsyncStorage.setItem(KS, JSON.stringify(s)); else await AsyncStorage.removeItem(KS);
}
const deRespuesta = (j: any): Sesion => ({
  access: j.access_token, refresh: j.refresh_token, vence: Date.now() + (j.expires_in || 3600) * 1000,
  email: j.user?.email || "", uid: j.user?.id || "",
});

/** Manda un link al mail para entrar. Al abrirlo, vuelve a `volver` con la sesión. */
export async function pedirLink(email: string, volver: string) {
  const r = await fetch(`${SUPA_URL}/auth/v1/otp?redirect_to=${encodeURIComponent(volver)}`, {
    method: "POST", headers: h(), body: JSON.stringify({ email, create_user: true }),
  });
  if (!r.ok) {
    const j = await r.json().catch(() => ({}));
    throw new Error(r.status === 429 ? "Mandamos muchos mails seguidos. Esperá unos minutos y probá de nuevo." : j.msg || j.error_description || "No pudimos mandar el mail.");
  }
}

/** Si la página se abrió desde el link del mail, toma la sesión que viene en la dirección. */
export async function sesionDesdeLink(): Promise<Sesion | "error" | null> {
  if (typeof location === "undefined" || !location.hash) return null;
  const q = new URLSearchParams(location.hash.slice(1));
  const limpiar = () => history.replaceState(null, "", location.pathname + location.search);
  if (q.get("error")) { limpiar(); return "error"; }
  const access = q.get("access_token"), refresh = q.get("refresh_token");
  if (!access || !refresh) return null;
  limpiar();
  const r = await fetch(`${SUPA_URL}/auth/v1/user`, { headers: h(access) });
  if (!r.ok) return "error";
  const u = await r.json();
  const s: Sesion = { access, refresh, vence: Date.now() + Number(q.get("expires_in") || 3600) * 1000, email: u.email || "", uid: u.id || "" };
  await guardar(s);
  return s;
}

/** Sesión guardada, renovada si está por vencer. */
export async function sesionActual(): Promise<Sesion | null> {
  let s: Sesion | null = null;
  try { s = JSON.parse((await AsyncStorage.getItem(KS)) || "null"); } catch {}
  if (!s) return null;
  if (s.vence - Date.now() > 120_000) return s;
  try {
    const r = await fetch(`${SUPA_URL}/auth/v1/token?grant_type=refresh_token`, { method: "POST", headers: h(), body: JSON.stringify({ refresh_token: s.refresh }) });
    if (r.ok) { const n = deRespuesta(await r.json()); await guardar(n); return n; }
    if (r.status === 400 || r.status === 401) { await guardar(null); return null; }
  } catch {}
  return s; // sin internet: seguimos con la que hay
}

export async function salir() { await guardar(null); await AsyncStorage.removeItem(KE); }

async function funcion(s: Sesion, cuerpo: object) {
  const r = await fetch(`${SUPA_URL}/functions/v1/pro`, { method: "POST", headers: h(s.access), body: JSON.stringify(cuerpo) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error === "mail_invalido" ? "Revisá el mail de Mercado Pago." : "No pudimos conectar con el cobro. Probá de nuevo en un rato.");
  return j;
}

/** Pregunta el estado real (y lo recuerda para cuando no haya internet). */
export async function verificarPro(s: Sesion): Promise<EstadoPro> {
  const j = await funcion(s, { accion: "verificar" });
  const e = (j.estado || "ninguna") as EstadoPro;
  await AsyncStorage.setItem(KE, JSON.stringify({ estado: e, uid: s.uid, fecha: Date.now() }));
  return e;
}
/** Último estado conocido, sin internet. Vale 7 días si estaba activo. */
export async function proGuardado(): Promise<EstadoPro> {
  try {
    const g = JSON.parse((await AsyncStorage.getItem(KE)) || "null");
    if (!g) return "ninguna";
    if (g.estado === "activo" && Date.now() - g.fecha > 7 * 864e5) return "pendiente";
    return g.estado;
  } catch { return "ninguna"; }
}

export async function linkDePago(s: Sesion, emailMP: string, volver: string): Promise<string> {
  const j = await funcion(s, { accion: "suscribir", email_mp: emailMP, volver });
  return j.link;
}

// Respaldo: una copia de los datos de la app atada a la cuenta.
export async function subirRespaldo(s: Sesion, datos: unknown) {
  await fetch(`${SUPA_URL}/rest/v1/respaldos?on_conflict=user_id`, {
    method: "POST", headers: { ...h(s.access), Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ user_id: s.uid, datos, actualizado: new Date().toISOString() }),
  });
}
export async function bajarRespaldo(s: Sesion): Promise<any | null> {
  const r = await fetch(`${SUPA_URL}/rest/v1/respaldos?user_id=eq.${s.uid}&select=datos`, { headers: h(s.access) });
  if (!r.ok) return null;
  return ((await r.json()) as any[])[0]?.datos || null;
}
