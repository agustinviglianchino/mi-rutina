// Desafíos de 30 días: cada día dice qué hacer. Cada 4.º día es descanso activo.
// Progresión suave y conservadora (se puede partir en series durante el día).
export type Tarea = { t: string; n: number; u: "reps" | "seg"; ej?: string }; // ej: id del ejercicio para la cámara
export type Desafio = { id: string; e: string; t: string; d: string; nivel: string; dia: (n: number) => Tarea[] | null };

const descanso = (n: number) => n % 4 === 0;
const sube = (n: number, desde: number, hasta: number) => Math.round(desde + ((hasta - desde) * (n - 1)) / 29);

export const DESAFIOS: Desafio[] = [
  { id: "flexiones", e: "💪", t: "100 flexiones", nivel: "Intermedio",
    d: "Del día 1 al 30 llegás a hacer 100 flexiones en el día, partidas en las series que necesites.",
    dia: (n) => descanso(n) ? null : [{ t: "Flexiones (en las series que necesites)", n: sube(n, 20, 100), u: "reps", ej: "flexiones" }] },
  { id: "abdomen", e: "🧱", t: "Abdomen firme", nivel: "Todos",
    d: "Plancha y abdominales que suben de a poco. Termina en 2 minutos de plancha.",
    dia: (n) => descanso(n) ? null : [
      { t: "Plancha frontal", n: sube(n, 20, 120), u: "seg", ej: "plancha" },
      { t: "Abdominales cortos (crunch)", n: sube(n, 15, 45), u: "reps" },
      { t: "Plancha lateral, cada lado", n: sube(n, 10, 45), u: "seg" }] },
  { id: "gluteos", e: "🍑", t: "Piernas y glúteos", nivel: "Todos",
    d: "Sentadillas y puentes de glúteo con tu peso. Termina en 100 sentadillas en el día.",
    dia: (n) => descanso(n) ? null : [
      { t: "Sentadillas", n: sube(n, 25, 100), u: "reps", ej: "sentadilla-libre" },
      { t: "Puente de glúteos", n: sube(n, 20, 60), u: "reps" },
      { t: "Zancadas, cada pierna", n: sube(n, 8, 20), u: "reps" }] },
];

/** Día del desafío que toca hoy (1 a 30) según la fecha de inicio. */
export function diaDeHoy(inicio: string) {
  const a = new Date(inicio + "T12:00").getTime(), b = new Date(); b.setHours(12, 0, 0, 0);
  return Math.min(30, Math.max(1, Math.round((b.getTime() - a) / 864e5) + 1));
}
