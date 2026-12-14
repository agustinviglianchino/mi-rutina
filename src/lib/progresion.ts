import type { Carga, Ej } from "../data/ejercicios";
import { hoyISO } from "./fechas";
import type { Perfil } from "./generar";

/** Redondea al peso que existe en el gimnasio según el tipo de carga. */
export function redondear(kg: number, carga: Carga | string | undefined): number {
  if (carga === "barra") return Math.max(20, Math.round(kg / 2.5) * 2.5);
  if (carga === "maquina") return Math.max(5, Math.round(kg / 5) * 5);
  if (carga === "rusa") return Math.max(8, Math.round(kg / 4) * 4);
  if (carga === "mancuerna") return Math.max(2, kg < 10 ? Math.round(kg) : Math.round(kg / 2) * 2);
  return Math.max(1, Math.round(kg));
}

const subida = (kg: number, carga?: string) =>
  carga === "maquina" ? 5 : carga === "rusa" ? 4 : carga === "mancuerna" ? (kg < 10 ? 1 : 2) : 2.5;

/** Peso para empezar según el perfil. null si no hay datos suficientes. */
export function kgInicial(e: Ej, p: Perfil, reps: string): number | null {
  if (!e.conPeso || !e.ratio) return null;
  // Si contó cuánto levanta hoy, usamos eso: es mucho más preciso que el peso corporal.
  const empuje = /empuje|triceps/.test(e.patron);
  const ref = !e.superior ? (p.refs?.sentadilla ? p.refs.sentadilla / 0.8 : null)
    : empuje ? (p.refs?.banca ? p.refs.banca / 0.6 : null) : (p.refs?.jalon ? p.refs.jalon / 0.6 : null);
  let kg: number;
  if (ref) kg = e.ratio * ref * 0.9;
  else {
    if (!p.pesoCorporal) return null;
    kg = e.ratio * p.pesoCorporal;
    kg *= p.nivel === 1 ? 0.6 : p.nivel === 2 ? 1 : 1.25;
    if (p.sexo === "mujer") kg *= e.superior ? 0.55 : 0.7;
    if (p.edad && p.edad >= 60) kg *= 0.75; else if (p.edad && p.edad >= 50) kg *= 0.85;
  }
  if (p.objetivo === "lesion") kg *= 0.6;
  const r = parseInt(reps, 10);
  if (r && r <= 6) kg *= 1.12; else if (r && r >= 12) kg *= 0.88;
  if (e.id === "lanzamiento") return Math.min(6, Math.max(3, Math.round((p.pesoCorporal || 70) * 0.05)));
  return redondear(kg, e.carga);
}

export type Sugerencia = { kg: number; motivo: string; tipo: "sube" | "igual" | "baja" | "inicio" } | null;

/** Qué peso usar hoy, mirando las últimas sesiones de ese ejercicio. */
export function sugerir(
  hist: { fecha: string; kg: number; completas?: boolean }[],
  opts: { carga?: string; inicioKg?: number | null; lento?: boolean; molestias?: boolean; descarga?: boolean },
): Sugerencia {
  const prev = hist.filter((x) => x.fecha !== hoyISO());
  if (!prev.length) return opts.inicioKg ? { kg: opts.inicioKg, motivo: "Peso sugerido para empezar según tus datos", tipo: "inicio" } : null;
  const u = prev[prev.length - 1], a = prev[prev.length - 2];
  if (opts.descarga) return { kg: redondear(u.kg * 0.9, opts.carga), motivo: "Semana liviana: bajá un poco y recuperá", tipo: "baja" };
  if (opts.molestias) return { kg: u.kg, motivo: "Anotaste molestias: mantené el peso", tipo: "igual" };
  if (u.completas === false && a && a.completas === false && a.kg === u.kg)
    return { kg: redondear(u.kg * 0.9, opts.carga), motivo: "Dos veces sin completar: bajá un poco y volvé a subir", tipo: "baja" };
  if (u.completas === false) return { kg: u.kg, motivo: "Repetí el peso hasta completar todas las series", tipo: "igual" };
  if (u.completas) {
    if (opts.lento && !(a && a.completas && a.kg === u.kg)) return { kg: u.kg, motivo: "Completaste todo: una vez más igual y después subís", tipo: "igual" };
    return { kg: u.kg + subida(u.kg, opts.carga), motivo: "Completaste todo la vez pasada: subí 💪", tipo: "sube" };
  }
  return { kg: u.kg, motivo: "Mismo peso que la vez pasada", tipo: "igual" };
}

/** Calibración en la primera serie: cuántas repeticiones más podía hacer. */
export const CALIBRA = [
  { t: "0–1", d: "muy pesado", f: 0.9 },
  { t: "2–3", d: "justo", f: 1 },
  { t: "4–5", d: "liviano", f: 1.08 },
  { t: "6+", d: "muy liviano", f: 1.18 },
];
export function calibrar(kg: number, f: number, carga?: string): number {
  if (f === 1) return kg;
  const n = redondear(kg * f, carga as Carga);
  // que siempre se mueva al menos un escalón
  if (n === kg) return Math.max(0, kg + (f > 1 ? 1 : -1) * (carga === "maquina" ? 5 : carga === "rusa" ? 4 : carga === "mancuerna" ? (kg < 10 ? 1 : 2) : 2.5));
  return n;
}

/** Test de pesos: 3 ejercicios con mancuerna que sirven de referencia para todo el plan. */
export type PruebaTest = { id: "goblet" | "press-mancuernas" | "remo-mancuerna"; ref: "sentadilla" | "banca" | "jalon"; nombre: string; detalle: string; base: number; ratio: number; factor: number };
export const PRUEBAS: PruebaTest[] = [
  { id: "goblet", ref: "sentadilla", nombre: "Sentadilla goblet", detalle: "una mancuerna pegada al pecho", base: 8, ratio: 0.25, factor: 0.8 },
  { id: "press-mancuernas", ref: "banca", nombre: "Press de pecho con mancuernas", detalle: "acostado en banco, kg de cada mancuerna", base: 6, ratio: 0.22, factor: 0.6 },
  { id: "remo-mancuerna", ref: "jalon", nombre: "Remo con mancuerna", detalle: "a una mano, apoyado en un banco", base: 8, ratio: 0.25, factor: 0.6 },
];
/** Peso con el que arranca la prueba: algo por debajo de lo estimado, para entrar en calor. */
export function kgPrueba(t: PruebaTest, p: Perfil | null): number {
  let kg = t.base;
  if (p?.pesoCorporal) {
    kg = t.ratio * p.pesoCorporal * (p.nivel === 1 ? 0.6 : p.nivel === 2 ? 1 : 1.25) * 0.8;
    if (p.sexo === "mujer") kg *= t.ref === "sentadilla" ? 0.7 : 0.55;
    if (p.edad && p.edad >= 60) kg *= 0.75; else if (p.edad && p.edad >= 50) kg *= 0.85;
  }
  return redondear(kg, "mancuerna");
}
/** Próximo intento según cuántas repeticiones le sobraron (null = ya encontramos el peso). */
export function siguienteIntento(kg: number, resp: "no" | "0" | "2" | "4" | "6"): number | null {
  const f = resp === "no" ? 0.85 : resp === "4" ? 1.12 : resp === "6" ? 1.25 : null;
  if (f === null) return null;
  return calibrar(kg, f, "mancuerna");
}
/** Convierte el peso encontrado en la prueba a la referencia que usa el cálculo de cada ejercicio. */
export function refDesdePrueba(t: PruebaTest, kg: number, resp: string): number {
  const k = resp === "0" ? kg * 0.95 : kg;
  return Math.round((k * t.factor) / (t.ratio * 0.9));
}
