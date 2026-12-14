import { EJERCICIOS, type Ej, type Lugar, type Patron, type Zona } from "../data/ejercicios";
import { hoyISO } from "./fechas";
import type { Dia, Ejercicio, Item, Plan } from "./tipos";

export type Objetivo = "fuerza" | "musculo" | "grasa" | "padel" | "lesion";
export type Perfil = { nombre: string; objetivo: Objetivo; dias: 2 | 3 | 4 | 5; nivel: 1 | 2 | 3; lugar: Lugar; cuidar: Zona[] };

export const OBJETIVOS: { id: Objetivo; t: string; d: string; e: string }[] = [
  { id: "fuerza", t: "Ganar fuerza", d: "Levantar más con buena técnica", e: "🏋️" },
  { id: "musculo", t: "Ganar músculo", d: "Más volumen y forma", e: "💪" },
  { id: "grasa", t: "Bajar grasa", d: "Fuerza + ritmo, descansos cortos", e: "🔥" },
  { id: "padel", t: "Rendir en pádel", d: "Piernas, potencia, giros y desplazamientos", e: "🎾" },
  { id: "lesion", t: "Volver de una lesión", d: "Cargas suaves y progresión lenta", e: "🩹" },
];

const DOSIS: Record<Objetivo, { reps: string; repsAcc: string; desc: number; descAcc: number; sug: string }> = {
  fuerza: { reps: "5–6", repsAcc: "8–10", desc: 150, descAcc: 75, sug: "Pesado, pero que te sobren 2 reps" },
  musculo: { reps: "8–12", repsAcc: "10–15", desc: 90, descAcc: 60, sug: "Que te sobren 1–2 reps" },
  grasa: { reps: "10–12", repsAcc: "12–15", desc: 60, descAcc: 45, sug: "Que te sobren 2–3 reps" },
  padel: { reps: "6–8", repsAcc: "10–12", desc: 105, descAcc: 60, sug: "Que te sobren 3 reps, técnica limpia" },
  lesion: { reps: "10–12", repsAcc: "12", desc: 75, descAcc: 60, sug: "Liviano: que te sobren 4 reps, sin dolor" },
};

const PRINCIPALES: Patron[] = ["sentadilla", "bisagra", "empuje_h", "tiron_h", "tiron_v", "empuje_v", "unilateral"];

// Días tipo según cantidad de días y objetivo.
function esquema(p: Perfil): { nombre: string; patrones: Patron[] }[] {
  const A = { nombre: "Cuerpo completo A", patrones: ["sentadilla", "empuje_h", "tiron_h", "bisagra", "core"] as Patron[] };
  const B = { nombre: "Cuerpo completo B", patrones: ["bisagra", "empuje_v", "tiron_v", "unilateral", "gemelo", "core"] as Patron[] };
  const Cc = { nombre: "Cuerpo completo C", patrones: ["unilateral", "empuje_h", "tiron_h", "biceps", "triceps", "core"] as Patron[] };
  const SUP = { nombre: "Tren superior", patrones: ["empuje_h", "tiron_h", "empuje_v", "tiron_v", "biceps", "triceps"] as Patron[] };
  const INF = { nombre: "Tren inferior", patrones: ["sentadilla", "bisagra", "unilateral", "gemelo", "core"] as Patron[] };
  if (p.objetivo === "padel") {
    const P1 = { nombre: "Piernas y potencia", patrones: ["sentadilla", "bisagra", "unilateral", "potencia", "gemelo", "core"] as Patron[] };
    const P2 = { nombre: "Torso y giros", patrones: ["empuje_h", "tiron_h", "empuje_v", "tiron_v", "rotacion", "core"] as Patron[] };
    const P3 = { nombre: "Fuerza integral y desplazamientos", patrones: ["unilateral", "empuje_h", "tiron_h", "rotacion", "acondicionamiento", "lateral"] as Patron[] };
    return [[P1, P2], [P1, P2, P3], [P1, P2, P3, { ...P1, nombre: "Piernas y potencia B" }], [P1, P2, P3, { ...P1, nombre: "Piernas y potencia B" }, { ...P2, nombre: "Torso y giros B" }]][p.dias - 2];
  }
  const base = [[A, B], [A, B, Cc], [SUP, INF, { ...SUP, nombre: "Tren superior B" }, { ...INF, nombre: "Tren inferior B" }], [SUP, INF, A, { ...SUP, nombre: "Tren superior B" }, { ...INF, nombre: "Tren inferior B" }]][p.dias - 2];
  if (p.objetivo === "grasa") return base.map((d) => ({ ...d, patrones: [...d.patrones, "acondicionamiento" as Patron] }));
  return base;
}

const DIAS_SEMANA: Record<number, number[]> = { 2: [1, 4], 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 5, 6] };

function elegir(p: Perfil, patron: Patron, usados: Set<string>, giro: number): Ej | null {
  const nivel = p.objetivo === "lesion" ? 1 : p.nivel;
  const ok = EJERCICIOS.filter((e) => e.patron === patron && e.lugar.includes(p.lugar) && e.nivel <= nivel && !e.evita.some((z) => p.cuidar.includes(z)));
  if (!ok.length) return null;
  const libres = ok.filter((e) => !usados.has(e.id));
  const lista = libres.length ? libres : ok;
  return lista[giro % lista.length];
}

export function alternativas(p: Perfil | null, patron: Patron): Ej[] {
  return EJERCICIOS.filter((e) => e.patron === patron && (!p || (e.lugar.includes(p.lugar) && !e.evita.some((z) => p.cuidar.includes(z)))));
}

export function aEjercicio(e: Ej, obj: Objetivo, nivel: number, principal: boolean): Ejercicio {
  const d = DOSIS[obj];
  const series = obj === "lesion" ? 2 : principal ? (nivel === 1 ? 3 : nivel === 2 ? 3 : 4) : nivel === 3 ? 3 : 2;
  const reps = e.tiempo ? (e.id === "bici-intervalos" ? "30 s fuerte / 60 s suave" : obj === "lesion" ? "20–30 s" : "30–40 s") : principal ? d.reps : d.repsAcc;
  return {
    id: e.id, nombre: e.nombre, series: e.id === "bici-intervalos" ? 6 : series, reps, descanso: principal ? d.desc : d.descAcc,
    sugerido: e.conPeso ? d.sug : e.tiempo ? "A tu ritmo" : "Con tu peso", conPeso: e.conPeso, etiqueta: null, grupo: null,
    video: e.video || e.nombre, como: e.como,
  };
}

const MOV_INF: Item[] = [
  { nombre: "Caminata o bici suave", detalle: "Subí la temperatura sin cansarte.", dosis: "3 min" },
  { nombre: "Rodilla a la pared (tobillo)", detalle: "Rodilla adelante sin despegar el talón.", dosis: "8 por lado" },
  { nombre: "90/90 de cadera", detalle: "Sentado, pasá las piernas de un lado al otro sin forzar.", dosis: "8 cambios" },
  { nombre: "Puente de glúteos", detalle: "Elevá la pelvis apretando glúteos.", dosis: "10 reps" },
  { nombre: "Sentadilla sin peso", detalle: "Rango cómodo, talones apoyados.", dosis: "10 reps" },
];
const MOV_SUP: Item[] = [
  { nombre: "Caminata o bici suave", detalle: "Subí la temperatura sin cansarte.", dosis: "3 min" },
  { nombre: "Gato-vaca", detalle: "En cuatro apoyos, redondeá y extendé la espalda.", dosis: "8 reps" },
  { nombre: "Rotación torácica", detalle: "En cuatro apoyos, codo al techo con la pelvis quieta.", dosis: "8 por lado" },
  { nombre: "Deslizamientos en pared", detalle: "Brazos arriba solo hasta donde no duela.", dosis: "10 reps" },
  { nombre: "Retracción escapular", detalle: "Omóplatos atrás y abajo, sin encoger hombros.", dosis: "10 reps" },
];

const CONSEJOS: Record<Objetivo, string[]> = {
  fuerza: ["Aprendé la técnica con pesos cómodos. Anotá todo.", "Subí 2,5 kg en los principales si todas las series salieron limpias.", "Seguí subiendo de a poco. Si una serie se rompe, repetí el peso.", "Semana más liviana: bajá 20% el peso y recuperá. Después, plan nuevo."],
  musculo: ["Encontrá pesos con los que llegues al rango de reps con 2 de reserva.", "Sumá 1–2 reps por serie o un poco de peso.", "Sumá una serie a los ejercicios que más te cuestan.", "Semana más liviana: mitad de series. Recuperá para el próximo bloque."],
  grasa: ["Descansos cortos desde el día uno, pero técnica primero.", "Achicá 10 segundos los descansos si te sentís bien.", "Sumá una vuelta al ejercicio de ritmo del final.", "Mantené, dormí bien y medí cómo te queda la ropa, no solo la balanza."],
  padel: ["Pesos livianos, con 3–4 reps en reserva. Técnica antes que todo.", "Si no hubo dolor, subí apenas el peso en 1 o 2 ejercicios.", "Sumá una serie a un ejercicio principal si recuperás bien.", "Consolidá: nada de máximos y ojo con la carga de partidos."],
  lesion: ["Todo sin dolor. Si algo molesta, achicá el rango o salteá el ejercicio.", "Si la semana pasada no hubo molestias, sumá 1–2 reps.", "Probá subir el peso mínimo en un ejercicio que no moleste.", "Consolidá y anotá cómo responde la zona. Consultá antes de pasar a más carga."],
};

export function generarPlan(p: Perfil): Plan {
  const usados = new Set<string>();
  const dias: Dia[] = esquema(p).map((d, i) => {
    const ej: Ejercicio[] = [];
    d.patrones.forEach((pat) => {
      const e = elegir(p, pat, usados, i);
      if (!e || ej.some((x) => x.id === e.id)) return;
      usados.add(e.id);
      ej.push(aEjercicio(e, p.objetivo, p.nivel, PRINCIPALES.includes(pat)));
    });
    const inferior = d.patrones.filter((x) => ["sentadilla", "bisagra", "unilateral", "gemelo", "potencia", "lateral"].includes(x)).length >= d.patrones.length / 2;
    return { id: "d" + (i + 1), nombre: d.nombre, diasSemana: [DIAS_SEMANA[p.dias][i]], movilidadMin: "6–8 min", movilidad: inferior ? MOV_INF : MOV_SUP, ejercicios: ej };
  });
  const zonas: Record<Zona, string> = { rodilla: "rodilla", hombro: "hombro", espalda: "espalda", muneca: "muñeca" };
  return {
    version: 1,
    nombre: (OBJETIVOS.find((o) => o.id === p.objetivo)?.t || "Mi rutina") + (p.nombre ? " · " + p.nombre : ""),
    semanas: 4, actualizado: hoyISO(),
    regla: p.objetivo === "lesion"
      ? "Nada tiene que doler. Terminá cada serie con 4 repeticiones de reserva. Si aparece dolor, pará ese ejercicio."
      : "Terminá cada serie sintiendo que podrías hacer 2 o 3 más. Si la técnica se rompe, bajá el peso.",
    consejosSemana: CONSEJOS[p.objetivo],
    dias,
    vueltaCalma: [
      { nombre: "Caminar suave", detalle: "Con respiraciones lentas.", dosis: "2 min" },
      { nombre: "Estiramientos suaves", detalle: "Lo que trabajaste hoy, sin rebotes.", dosis: "2–3 min" },
    ],
    cuidados: [
      { titulo: "Cómo elegir el peso", items: ["Arrancá liviano y anotá. La app te muestra lo que usaste la vez anterior.", "Si no completás las repeticiones con buena técnica, bajá 10–20%.", "Si te sobran más de 5 repeticiones, subí lo mínimo la próxima vez."] },
      ...(p.cuidar.length ? [{ titulo: "Zonas que cuidás", items: [`Elegimos ejercicios que no cargan tu ${p.cuidar.map((z) => zonas[z]).join(", ")}.`, "Si algo molesta igual, cambialo desde Editar rutina por otra opción."] }] : []),
      { titulo: "Importante", items: ["Esta rutina es orientativa y no reemplaza a un profesor ni a un médico.", "Ante dolor, lesión o una condición de salud, consultá a un profesional antes de entrenar."] },
    ],
  };
}
