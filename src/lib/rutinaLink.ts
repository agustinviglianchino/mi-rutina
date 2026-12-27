// Rutinas que un profe le manda a un alumno con un link (función "rutina" de Supabase).
import { Platform } from "react-native";
import { SUPA_KEY, SUPA_URL } from "./config";
import type { Plan } from "./tipos";

async function llamar(cuerpo: object, token?: string) {
  const r = await fetch(`${SUPA_URL}/functions/v1/rutina`, {
    method: "POST", headers: { apikey: SUPA_KEY, Authorization: `Bearer ${token || SUPA_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify(cuerpo),
  });
  const j = await r.json().catch(() => ({}));
  return { ok: r.ok, j };
}

/** Guarda la rutina en el servidor y devuelve el link para mandarle al alumno. */
export async function crearLink(plan: Plan, profe: string): Promise<string> {
  const { ok, j } = await llamar({ accion: "guardar", plan, profe });
  if (!ok || !j.codigo) throw new Error("No pudimos crear el link. Revisá la conexión y probá de nuevo.");
  return baseApp() + "/r/?c=" + j.codigo;
}

/** Baja la rutina de un link. */
export type RutinaLeida = { plan: Plan; profe: string | null; alumno?: string; actualizada?: string };
export async function leerRutina(codigo: string): Promise<RutinaLeida> {
  const { ok, j } = await llamar({ accion: "leer", codigo });
  if (!ok || !j.plan) throw new Error(j.error === "no_existe" ? "Este link no existe o está mal copiado. Pedile a tu profe que te lo mande de nuevo." : "No pudimos bajar la rutina. Revisá la conexión y probá de nuevo.");
  return { plan: j.plan as Plan, profe: j.profe || null, alumno: j.alumno, actualizada: j.actualizada };
}

/** https://plenafit.com.ar/app (o /prueba en la versión de prueba). */
export function baseApp() {
  if (Platform.OS === "web" && typeof location !== "undefined") {
    const p = location.pathname.startsWith("/prueba") ? "/prueba" : "/app";
    return location.origin + p;
  }
  return "https://plenafit.com.ar/app";
}

/** Anota al alumno (con su cuenta) en la lista de su profe, así el profe ve su progreso. */
export async function vincular(codigo: string, token: string): Promise<boolean> {
  const { ok, j } = await llamar({ accion: "vincular", codigo }, token);
  return ok || j.error === "ya_vinculado" || j.error === "no_existe";
}
