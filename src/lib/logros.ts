// Racha y medallas: salen de lo que la persona ya anota (entrenamientos, medidas, fotos, desafíos).
import type { Datos } from "./tipos";

const iso = (d: Date) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
export const lunesDe = (f: string) => { const d = new Date(f + "T12:00"); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return iso(d); };

/** Cuántos entrenamientos por semana pide su plan. */
export const metaSemanal = (d: Datos, diasPlan: number) => Math.max(1, diasPlan || d.perfil?.dias || 3);

/** Semanas seguidas cumpliendo la meta. La semana actual suma si ya la cumplió; si todavía no, no corta la racha. */
export function racha(d: Datos, meta: number) {
  const porSemana: Record<string, number> = {};
  for (const r of d.registro) { const l = lunesDe(r.fecha); porSemana[l] = (porSemana[l] || 0) + 1; }
  const hoy = new Date(); let n = 0;
  const actual = lunesDe(iso(hoy));
  const lun = new Date(actual + "T12:00");
  if ((porSemana[actual] || 0) >= meta) n++;
  for (let i = 0; i < 200; i++) {
    lun.setDate(lun.getDate() - 7);
    if ((porSemana[iso(lun)] || 0) >= meta) n++; else break;
  }
  return { semanas: n, estaSemana: porSemana[actual] || 0 };
}

/** Días seguidos entrenando (para la tarjeta del día). */
export function diasSeguidos(d: Datos) {
  const f = new Set(d.registro.map((r) => r.fecha));
  const x = new Date(); let n = 0;
  if (!f.has(iso(x))) x.setDate(x.getDate() - 1);
  while (f.has(iso(x))) { n++; x.setDate(x.getDate() - 1); }
  return n;
}

export type Medalla = { id: string; e: string; t: string; d: string; ok: boolean };
export function medallas(d: Datos, meta: number, fotos = 0): Medalla[] {
  const n = d.registro.length, vol = d.registro.reduce((a, r) => a + (r.volumen || 0), 0), r = racha(d, meta).semanas;
  const desafios = Object.values(d.desafios || {}).filter((x) => x.hechos.length >= 30).length;
  const m = (id: string, e: string, t: string, dd: string, ok: boolean): Medalla => ({ id, e, t, d: dd, ok });
  return [
    m("primero", "🏁", "Arrancaste", "Tu primer entrenamiento", n >= 1),
    m("e5", "💪", "5 entrenamientos", "Ya es un hábito en construcción", n >= 5),
    m("e10", "🔥", "10 entrenamientos", "Dos dígitos", n >= 10),
    m("e25", "⚡", "25 entrenamientos", "Esto ya es en serio", n >= 25),
    m("e50", "🏆", "50 entrenamientos", "Medio centenar", n >= 50),
    m("e100", "👑", "100 entrenamientos", "Leyenda", n >= 100),
    m("s1", "📅", "Semana completa", "Cumpliste todos los días de una semana", r >= 1),
    m("s4", "🗓️", "Un mes sin fallar", "4 semanas seguidas cumpliendo", r >= 4),
    m("t1", "🏋️", "Una tonelada", "1.000 kg movidos en total", vol >= 1000),
    m("t10", "🦍", "Diez toneladas", "10.000 kg movidos en total", vol >= 10000),
    m("medida", "📏", "Te mediste", "Tu primera medida del cuerpo", (d.medidas || []).length >= 1),
    m("medida4", "📐", "Un mes midiendo", "4 semanas de medidas", (d.medidas || []).length >= 4),
    m("foto", "📸", "Primera foto", "Tu foto de arranque", fotos >= 1),
    m("desafio", "🥇", "Desafío cumplido", "Terminaste un desafío de 30 días", desafios >= 1),
  ];
}
