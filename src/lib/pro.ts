// Cuenta (mail y contraseña, o link por mail), estado de la suscripción Pro y respaldo de datos.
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

const errorAuth = (status: number, j: any) => {
  const m = String(j.msg || j.error_description || j.message || j.error || "");
  if (status === 429) return "Muchos intentos seguidos. Esperá unos minutos y probá de nuevo.";
  if (/invalid login credentials/i.test(m)) return "El mail o la contraseña no coinciden.";
  if (/already registered|already exists/i.test(m)) return "Ya hay una cuenta con ese mail. Entrá con tu contraseña o tocá \"¿Te olvidaste?\".";
  if (/password/i.test(m) && /least|short|weak/i.test(m)) return "La contraseña tiene que tener al menos 6 caracteres.";
  if (/email/i.test(m) && /invalid/i.test(m)) return "Revisá el mail: parece que está mal escrito.";
  if (/not confirmed/i.test(m)) return "Todavía no confirmaste tu mail. Revisá tu casilla.";
  return "No pudimos conectar. Revisá la conexión y probá de nuevo.";
};

/** Crea la cuenta con mail y contraseña y deja la sesión abierta. */
export async function registrarse(email: string, clave: string): Promise<Sesion> {
  const r = await fetch(`${SUPA_URL}/auth/v1/signup`, { method: "POST", headers: h(), body: JSON.stringify({ email, password: clave }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(errorAuth(r.status, j));
  // Si Supabase pide confirmar el mail, la cuenta queda creada pero sin sesión hasta que lo confirme.
  if (!j.access_token) throw new Error("CONFIRMAR");
  const s = deRespuesta(j); await guardar(s); return s;
}

/** Entra con mail y contraseña. */
export async function entrarConClave(email: string, clave: string): Promise<Sesion> {
  const r = await fetch(`${SUPA_URL}/auth/v1/token?grant_type=password`, { method: "POST", headers: h(), body: JSON.stringify({ email, password: clave }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(errorAuth(r.status, j));
  const s = deRespuesta(j); await guardar(s); return s;
}

/** Manda el mail para elegir una contraseña nueva. Al abrirlo vuelve a `volver`. */
export async function recuperarClave(email: string, volver: string) {
  const r = await fetch(`${SUPA_URL}/auth/v1/recover?redirect_to=${encodeURIComponent(volver)}`, { method: "POST", headers: h(), body: JSON.stringify({ email }) });
  if (!r.ok) throw new Error(errorAuth(r.status, await r.json().catch(() => ({}))));
}

/** Cambia la contraseña de la cuenta con la sesión abierta. */
export async function cambiarClave(s: Sesion, clave: string) {
  const r = await fetch(`${SUPA_URL}/auth/v1/user`, { method: "PUT", headers: h(s.access), body: JSON.stringify({ password: clave }) });
  if (!r.ok) throw new Error(errorAuth(r.status, await r.json().catch(() => ({}))));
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
  if (q.get("type") === "recovery" && typeof sessionStorage !== "undefined") sessionStorage.setItem("plena.nuevaClave", "1");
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
