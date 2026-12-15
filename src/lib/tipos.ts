export type Item = { nombre: string; detalle: string; dosis: string };
export type Ejercicio = {
  id: string; nombre: string; series: number; reps: string; sugerido: string;
  descanso: number; conPeso: boolean; etiqueta: string | null; grupo: string | null;
  video: string; como: string;
  inicioKg?: number | null; porMano?: boolean; carga?: string;
};
export type Dia = { id: string; nombre: string; diasSemana: number[]; movilidadMin: string; movilidad: Item[]; ejercicios: Ejercicio[] };
export type Plan = {
  version: number; nombre: string; semanas: number; actualizado: string; regla: string;
  consejosSemana: string[]; dias: Dia[]; vueltaCalma: Item[];
  cuidados: { titulo: string; items: string[] }[];
};
export type Sesion = {
  fecha: string; dia: string; hechas: Record<string, boolean[]>; mov: boolean[]; calma: boolean[];
  energia: number; molestias: string;
};
export type Registro = { fecha: string; dia: string; energia: number; molestias: string; series: number; volumen: number };
export type Datos = {
  pesos: Record<string, { fecha: string; kg: number; completas?: boolean }[]>; // historial por ejercicio, una entrada por día
  registro: Registro[];
  inicio: string | null;
  sesion: Sesion | null;
  fuente?: "agustin" | "propia" | null;
  perfil?: import("./generar").Perfil | null;
  planPropio?: Plan | null;
  comida?: import("./nutricion").Comida;
};
