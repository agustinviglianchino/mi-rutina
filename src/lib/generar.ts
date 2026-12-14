import { EJERCICIOS, type Ej, type Lugar, type Patron, type Zona } from "../data/ejercicios";
import { hoyISO } from "./fechas";
import { kgInicial } from "./progresion";
import type { Dia, Ejercicio, Item, Plan } from "./tipos";

export type Objetivo = "rendimiento" | "prevencion" | "fuerza" | "musculo" | "grasa" | "lesion" | "padel";
export type Deporte = "ninguno" | "futbol" | "padel" | "tenis" | "running" | "basquet" | "voley" | "rugby" | "hockey" | "natacion" | "ciclismo" | "otro";
export type NivelDeporte = "recreativo" | "amateur" | "alto";
export type Temporada = "pretemporada" | "competencia" | "descanso";
export type Perfil = {
  nombre: string; objetivo: Objetivo; dias: 2 | 3 | 4 | 5; nivel: 1 | 2 | 3; lugar: Lugar; cuidar: Zona[];
  deporte?: Deporte; nivelDeporte?: NivelDeporte; temporada?: Temporada;
  extras?: Objetivo[]; // objetivos adicionales al principal
  sexo?: "hombre" | "mujer" | "otro"; edad?: number; pesoCorporal?: number;
  refs?: { sentadilla?: number; banca?: number; jalon?: number }; // kg que mueve hoy para ~10 reps
};
const tiene = (p: Perfil, o: Objetivo) => p.objetivo === o || !!p.extras?.includes(o);

export const DEPORTES: { id: Deporte; t: string; e: string }[] = [
  { id: "ninguno", t: "Ninguno", e: "🏋️" }, { id: "futbol", t: "Fútbol", e: "⚽" }, { id: "padel", t: "Pádel", e: "🎾" },
  { id: "tenis", t: "Tenis", e: "🎾" }, { id: "running", t: "Running", e: "🏃" }, { id: "basquet", t: "Básquet", e: "🏀" },
  { id: "voley", t: "Vóley", e: "🏐" }, { id: "rugby", t: "Rugby", e: "🏉" }, { id: "hockey", t: "Hockey", e: "🏑" },
  { id: "natacion", t: "Natación", e: "🏊" }, { id: "ciclismo", t: "Ciclismo", e: "🚴" }, { id: "otro", t: "Otro deporte", e: "🏅" },
];
export const NIVELES_DEPORTE: { id: NivelDeporte; t: string; d: string }[] = [
  { id: "recreativo", t: "Recreativo", d: "Juego por diversión, sin torneos" },
  { id: "amateur", t: "Amateur competitivo", d: "Juego torneos, ligas o carreras" },
  { id: "alto", t: "Alto rendimiento", d: "Federado o profesional, entreno casi todos los días" },
];
export const TEMPORADAS: { id: Temporada; t: string; d: string }[] = [
  { id: "pretemporada", t: "Pretemporada", d: "Preparándome para lo que viene" },
  { id: "competencia", t: "En competencia", d: "Juego o compito todas las semanas" },
  { id: "descanso", t: "Fuera de temporada", d: "Parado o con poca actividad" },
];
export const OBJETIVOS: { id: Objetivo; t: string; d: string; e: string; deporte?: boolean }[] = [
  { id: "rendimiento", t: "Rendir más en mi deporte", d: "Potencia, velocidad y fuerza que se notan en la cancha", e: "🚀", deporte: true },
  { id: "prevencion", t: "Prevenir lesiones", d: "Reforzar las zonas que más se lesionan en tu deporte", e: "🛡️", deporte: true },
  { id: "fuerza", t: "Ganar fuerza", d: "Levantar más con buena técnica", e: "🏋️" },
  { id: "musculo", t: "Ganar músculo", d: "Más volumen y forma", e: "💪" },
  { id: "grasa", t: "Bajar grasa", d: "Fuerza + ritmo, descansos cortos", e: "🔥" },
  { id: "lesion", t: "Volver de una lesión", d: "Cargas suaves y progresión lenta", e: "🩹" },
];
export const nombreDeporte = (d?: Deporte) => DEPORTES.find((x) => x.id === d)?.t || "";

// Qué necesita cada deporte: énfasis de piernas, de torso y del día específico, y prevención típica.
const PERFIL_DEPORTE: Record<Exclude<Deporte, "ninguno">, { piernas: Patron[]; torso: Patron[]; especifico: Patron[]; prevencion: Patron[] }> = {
  futbol: { piernas: ["sentadilla", "bisagra", "unilateral", "potencia", "gemelo"], torso: ["empuje_h", "tiron_h", "tiron_v", "core"], especifico: ["unilateral", "lateral", "potencia", "rotacion", "acondicionamiento"], prevencion: ["prevencion_isquios", "prevencion_aductor"] },
  padel: { piernas: ["sentadilla", "bisagra", "unilateral", "potencia", "gemelo"], torso: ["empuje_h", "tiron_h", "tiron_v", "rotacion", "core"], especifico: ["unilateral", "lateral", "rotacion", "acondicionamiento"], prevencion: ["prevencion_hombro", "prevencion_aductor"] },
  tenis: { piernas: ["sentadilla", "bisagra", "unilateral", "potencia", "gemelo"], torso: ["empuje_h", "tiron_h", "tiron_v", "rotacion", "core"], especifico: ["unilateral", "lateral", "rotacion", "acondicionamiento"], prevencion: ["prevencion_hombro", "prevencion_aductor"] },
  running: { piernas: ["sentadilla", "bisagra", "unilateral", "gemelo", "core"], torso: ["tiron_h", "empuje_h", "core"], especifico: ["unilateral", "potencia", "gemelo", "core"], prevencion: ["prevencion_isquios"] },
  basquet: { piernas: ["sentadilla", "bisagra", "unilateral", "potencia", "gemelo"], torso: ["empuje_h", "tiron_h", "empuje_v", "tiron_v", "core"], especifico: ["potencia", "lateral", "unilateral", "core"], prevencion: ["prevencion_aductor"] },
  voley: { piernas: ["sentadilla", "bisagra", "unilateral", "potencia", "gemelo"], torso: ["empuje_h", "tiron_h", "tiron_v", "core"], especifico: ["potencia", "lateral", "rotacion", "core"], prevencion: ["prevencion_hombro"] },
  rugby: { piernas: ["sentadilla", "bisagra", "unilateral", "potencia"], torso: ["empuje_h", "tiron_h", "empuje_v", "tiron_v", "core"], especifico: ["potencia", "acondicionamiento", "rotacion", "core"], prevencion: ["prevencion_isquios", "prevencion_hombro"] },
  hockey: { piernas: ["sentadilla", "bisagra", "unilateral", "potencia", "gemelo"], torso: ["empuje_h", "tiron_h", "rotacion", "core"], especifico: ["unilateral", "lateral", "rotacion", "acondicionamiento"], prevencion: ["prevencion_aductor", "prevencion_isquios"] },
  natacion: { piernas: ["sentadilla", "bisagra", "unilateral", "core"], torso: ["tiron_v", "tiron_h", "empuje_h", "empuje_v", "core"], especifico: ["tiron_v", "rotacion", "core", "potencia"], prevencion: ["prevencion_hombro"] },
  ciclismo: { piernas: ["sentadilla", "bisagra", "unilateral", "gemelo", "core"], torso: ["tiron_h", "empuje_h", "core"], especifico: ["unilateral", "bisagra", "core"], prevencion: ["prevencion_isquios"] },
  otro: { piernas: ["sentadilla", "bisagra", "unilateral", "potencia", "gemelo"], torso: ["empuje_h", "tiron_h", "tiron_v", "core"], especifico: ["unilateral", "lateral", "rotacion", "acondicionamiento"], prevencion: ["prevencion_isquios"] },
};

const DOSIS: Record<Objetivo, { reps: string; repsAcc: string; desc: number; descAcc: number; sug: string }> = {
  fuerza: { reps: "5–6", repsAcc: "8–10", desc: 150, descAcc: 75, sug: "Pesado, pero que te sobren 2 reps" },
  musculo: { reps: "8–12", repsAcc: "10–15", desc: 90, descAcc: 60, sug: "Que te sobren 1–2 reps" },
  grasa: { reps: "10–12", repsAcc: "12–15", desc: 60, descAcc: 45, sug: "Que te sobren 2–3 reps" },
  padel: { reps: "6–8", repsAcc: "10–12", desc: 105, descAcc: 60, sug: "Que te sobren 3 reps, técnica limpia" },
  rendimiento: { reps: "4–6", repsAcc: "8–10", desc: 120, descAcc: 60, sug: "Pesado y rápido al subir, que te sobren 2–3 reps" },
  prevencion: { reps: "8–10", repsAcc: "10–12", desc: 90, descAcc: 60, sug: "Moderado, que te sobren 3 reps" },
  lesion: { reps: "10–12", repsAcc: "12", desc: 75, descAcc: 60, sug: "Liviano: que te sobren 4 reps, sin dolor" },
};

const PRINCIPALES: Patron[] = ["sentadilla", "bisagra", "empuje_h", "tiron_h", "tiron_v", "empuje_v", "unilateral"];

// Días tipo según cantidad de días, deporte y objetivo.
function esquema(p: Perfil): { nombre: string; patrones: Patron[] }[] {
  const dep = p.deporte && p.deporte !== "ninguno" ? p.deporte : p.objetivo === "padel" ? "padel" : null;
  if (dep) {
    const x = PERFIL_DEPORTE[dep];
    const nom = nombreDeporte(dep);
    const prev = tiene(p, "prevencion") ? x.prevencion.concat(x.prevencion) : x.prevencion;
    const sinPotencia = (l: Patron[]) => (tiene(p, "lesion") || (p.nivel === 1 && !tiene(p, "rendimiento")) ? l.filter((q) => q !== "potencia") : l);
    const P1 = { nombre: "Piernas y potencia", patrones: sinPotencia([...x.piernas, prev[0]]) };
    const P2 = { nombre: "Torso y core", patrones: [...x.torso, prev[1] || prev[0]] };
    const P3 = { nombre: "Específico " + nom, patrones: sinPotencia([...x.especifico, prev[0]]) };
    const P4 = { nombre: "Fuerza total", patrones: ["sentadilla", "empuje_h", "tiron_v", "tiron_h", "bisagra", "core", prev[1] || prev[0]] as Patron[] };
    return [[{ ...P4, nombre: "Fuerza total" }, P3], [P1, P2, P3], [P1, P2, P3, { ...P4, nombre: "Fuerza total" }], [P1, P2, P3, { ...P1, nombre: "Piernas y potencia B" }, { ...P2, nombre: "Torso y core B" }]][p.dias - 2]
      .map((d) => ({ ...d, patrones: d.patrones.filter((q, i, a) => a.indexOf(q) === i || q.startsWith("prevencion")) }));
  }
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

export function aEjercicio(e: Ej, obj: Objetivo, nivel: number, principal: boolean, perfil?: Perfil | null): Ejercicio {
  const d = DOSIS[obj];
  const series = obj === "lesion" ? 2 : principal ? (nivel === 1 ? 3 : nivel === 2 ? 3 : 4) : nivel === 3 ? 3 : 2;
  const prev = e.patron.startsWith("prevencion");
  const reps = e.tiempo ? (e.id === "bici-intervalos" ? "30 s fuerte / 60 s suave" : obj === "lesion" ? "20–30 s" : "30–40 s") : principal ? d.reps : d.repsAcc;
  return {
    id: e.id, nombre: e.nombre, series: e.id === "bici-intervalos" ? 6 : prev ? 2 : series, reps: e.patron === "potencia" ? (e.id === "swing" ? "10" : "5–6") : reps, descanso: principal ? d.desc : d.descAcc,
    sugerido: e.patron === "potencia" ? "Explosivo, máxima calidad" : e.conPeso ? d.sug : e.tiempo ? "A tu ritmo" : "Con tu peso", conPeso: e.conPeso, etiqueta: prev ? "Prevención" : null, grupo: null,
    video: e.video || e.nombre, como: e.como,
    carga: e.carga, porMano: e.porMano,
    inicioKg: perfil ? kgInicial(e, perfil, principal ? d.reps : d.repsAcc) : null,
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
  rendimiento: ["Técnica y velocidad: cada repetición rápida al subir. No llegues cansado al deporte.", "Subí apenas el peso en los principales si la velocidad no cae.", "Mantené la potencia: pocas reps, máxima calidad, descanso completo.", "Semana más liviana antes de competir: mitad de series, misma intensidad."],
  prevencion: ["Aprendé bien los ejercicios de prevención: son los que más protegen.", "Sumá reps en los de prevención si no hay molestias.", "Sumá una serie a los de prevención. No los saltees nunca.", "Mantené y hacelos también en temporada: 2 veces por semana alcanza."],
  fuerza: ["Aprendé la técnica con pesos cómodos. Anotá todo.", "Subí 2,5 kg en los principales si todas las series salieron limpias.", "Seguí subiendo de a poco. Si una serie se rompe, repetí el peso.", "Semana más liviana: bajá 20% el peso y recuperá. Después, plan nuevo."],
  musculo: ["Encontrá pesos con los que llegues al rango de reps con 2 de reserva.", "Sumá 1–2 reps por serie o un poco de peso.", "Sumá una serie a los ejercicios que más te cuestan.", "Semana más liviana: mitad de series. Recuperá para el próximo bloque."],
  grasa: ["Descansos cortos desde el día uno, pero técnica primero.", "Achicá 10 segundos los descansos si te sentís bien.", "Sumá una vuelta al ejercicio de ritmo del final.", "Mantené, dormí bien y medí cómo te queda la ropa, no solo la balanza."],
  padel: ["Pesos livianos, con 3–4 reps en reserva. Técnica antes que todo.", "Si no hubo dolor, subí apenas el peso en 1 o 2 ejercicios.", "Sumá una serie a un ejercicio principal si recuperás bien.", "Consolidá: nada de máximos y ojo con la carga de partidos."],
  lesion: ["Todo sin dolor. Si algo molesta, achicá el rango o salteá el ejercicio.", "Si la semana pasada no hubo molestias, sumá 1–2 reps.", "Probá subir el peso mínimo en un ejercicio que no moleste.", "Consolidá y anotá cómo responde la zona. Consultá antes de pasar a más carga."],
};

export function generarPlan(p0: Perfil): Plan {
  // Si uno de los objetivos es volver de una lesión, manda ese (lo más seguro).
  const p: Perfil = tiene(p0, "lesion") ? { ...p0, objetivo: "lesion", extras: [p0.objetivo, ...(p0.extras || [])].filter((o) => o !== "lesion") } : p0;
  const usados = new Set<string>();
  const dias: Dia[] = esquema(p).map((d0, i) => {
    const d = { ...d0, patrones: [...d0.patrones] };
    if (tiene(p, "grasa") && !d.patrones.includes("acondicionamiento")) d.patrones.push("acondicionamiento");
    if (tiene(p, "musculo") && p.objetivo !== "musculo" && /Torso|superior|Fuerza total|completo/.test(d.nombre)) d.patrones.push("biceps", "triceps");
    if (tiene(p, "prevencion") && !(p.deporte && p.deporte !== "ninguno") && !d.patrones.some((q) => q.startsWith("prevencion")))
      d.patrones.push(i % 2 ? "prevencion_hombro" : "prevencion_isquios");
    const ej: Ejercicio[] = [];
    d.patrones.forEach((pat) => {
      const e = elegir(p, pat, usados, i);
      if (!e || ej.some((x) => x.id === e.id)) return;
      usados.add(e.id);
      ej.push(aEjercicio(e, p.objetivo, p.nivel, PRINCIPALES.includes(pat), p));
    });
    const inferior = d.patrones.filter((x) => ["sentadilla", "bisagra", "unilateral", "gemelo", "potencia", "lateral"].includes(x)).length >= d.patrones.length / 2;
    if (p.temporada === "competencia") ej.forEach((x) => { x.series = Math.max(2, x.series - 1); });
    if (p.nivelDeporte === "alto" && p.temporada !== "competencia") ej.forEach((x, k) => { if (k < 2) x.series = Math.min(4, x.series + 1); });
    return { id: "d" + (i + 1), nombre: d.nombre, diasSemana: [DIAS_SEMANA[p.dias][i]], movilidadMin: "6–8 min", movilidad: inferior ? MOV_INF : MOV_SUP, ejercicios: ej };
  });
  const zonas: Record<Zona, string> = { rodilla: "rodilla", hombro: "hombro", espalda: "espalda", muneca: "muñeca" };
  return {
    version: 1,
    nombre: (p.deporte && p.deporte !== "ninguno" ? nombreDeporte(p.deporte) + " · " : "") + (OBJETIVOS.find((o) => o.id === p.objetivo)?.t || "Mi rutina") + (p.extras?.length ? " +" + p.extras.length : "") + (p.nombre ? " · " + p.nombre : ""),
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
      ...(p.deporte && p.deporte !== "ninguno" ? [{ titulo: "Gimnasio y " + nombreDeporte(p.deporte), items: [
        "No hagas piernas pesadas el día antes de un partido o competencia. Si podés, entrená el gimnasio después de jugar o en días sin cancha.",
        p.temporada === "competencia" ? "Estás en competencia: menos series, misma calidad. El objetivo es llegar fresco." : "Fuera de competencia es el momento de subir cargas.",
        ...(p.nivelDeporte === "alto" ? ["En alto rendimiento, coordiná este plan con tu preparador físico."] : []),
      ] }] : []),
      ...(p.extras?.length ? [{ titulo: "Tus objetivos", items: [
        "Principal: " + (OBJETIVOS.find((o) => o.id === p.objetivo)?.t || "") + ". Define series, repeticiones y descansos.",
        "También: " + p.extras.map((o) => OBJETIVOS.find((x) => x.id === o)?.t.toLowerCase()).join(", ") + ". Sumamos ejercicios para eso.",
      ] }] : []),
      ...(p.cuidar.length ? [{ titulo: "Zonas que cuidás", items: [`Elegimos ejercicios que no cargan tu ${p.cuidar.map((z) => zonas[z]).join(", ")}.`, "Si algo molesta igual, cambialo desde Editar rutina por otra opción."] }] : []),
      { titulo: "Importante", items: ["Esta rutina es orientativa y no reemplaza a un profesor ni a un médico.", "Ante dolor, lesión o una condición de salud, consultá a un profesional antes de entrenar."] },
    ],
  };
}
