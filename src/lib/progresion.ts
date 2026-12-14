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
  if (!e.conPeso || !e.ratio || !p.pesoCorporal) return null;
  let kg = e.ratio * p.pesoCorporal;
  kg *= p.nivel === 1 ? 0.6 : p.nivel === 2 ? 1 : 1.25;
  if (p.sexo === "mujer") kg *= e.superior ? 0.55 : 0.7;
  if (p.edad && p.edad >= 60) kg *= 0.75; else if (p.edad && p.edad >= 50) kg *= 0.85;
  if (p.objetivo === "lesion") kg *= 0.6;
  const r = parseInt(reps, 10);
  if (r && r <= 6) kg *= 1.12; else if (r && r >= 12) kg *= 0.88;
  if (e.id === "lanzamiento") return Math.min(6, Math.max(3, Math.round(p.pesoCorporal * 0.05)));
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
