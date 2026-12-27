// Panel del profe: llama a la función "profe" de Supabase con la sesión de la cuenta.
import { SUPA_KEY, SUPA_URL } from "./config";
import { sesionActual } from "./pro";
import { baseApp } from "./rutinaLink";
import type { Plan, Registro } from "./tipos";

export type AlumnoFila = { id: string; nombre: string; codigo: string; vinculado: boolean; rutina: boolean; ultimo: string | null; semana: number; total: number };
export type AlumnoDetalle = {
  alumno: { id: string; nombre: string; codigo: string; vinculado: boolean };
  rutina: Plan | null; registro: Registro[]; pesos: Record<string, { fecha: string; kg: number }[]>;
};

async function llamar(cuerpo: object): Promise<any> {
  const s = await sesionActual();
  if (!s) throw new Error("SIN_SESION");
  let r: Response;
  try {
    r = await fetch(`${SUPA_URL}/functions/v1/profe`, { method: "POST", headers: { apikey: SUPA_KEY, Authorization: `Bearer ${s.access}`, "Content-Type": "application/json" }, body: JSON.stringify(cuerpo) });
  } catch { throw new Error("No hay conexión. Revisá internet y probá de nuevo."); }
  const j = await r.json().catch(() => ({}));
  if (r.status === 401) throw new Error("SIN_SESION");
  if (!r.ok) throw new Error(j.error === "vacia" ? "La rutina está vacía: agregá al menos un ejercicio." : "No pudimos conectar. Probá de nuevo en un rato.");
  return j;
}

export const profeYo = async (): Promise<{ nombre: string } | null> => (await llamar({ accion: "yo" })).profe;
export const profeActivar = (nombre: string) => llamar({ accion: "activar", nombre });
export const profeAlumnos = async (): Promise<AlumnoFila[]> => (await llamar({ accion: "alumnos" })).alumnos || [];
export const profeNuevo = (nombre: string): Promise<{ id: string; codigo: string }> => llamar({ accion: "nuevo", nombre });
export const profeRutina = (id: string, plan: Plan) => llamar({ accion: "rutina", id, plan });
export const profeDetalle = (id: string): Promise<AlumnoDetalle> => llamar({ accion: "detalle", id });
export const profeBorrar = (id: string) => llamar({ accion: "borrar", id });
export const linkAlumno = (codigo: string) => baseApp() + "/r/?c=" + codigo;

/** "hoy", "ayer", "hace 3 días". */
export function haceCuanto(fecha: string | null) {
  if (!fecha) return "nunca";
  const d = Math.round((Date.parse(new Date().toISOString().slice(0, 10)) - Date.parse(fecha.slice(0, 10))) / 864e5);
  return d <= 0 ? "hoy" : d === 1 ? "ayer" : `hace ${d} días`;
}
