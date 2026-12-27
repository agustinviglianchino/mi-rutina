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
  profe?: boolean; // rutina cargada por el usuario desde la que le dio su profesor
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
  medidas?: Medida[];                       // medidas del cuerpo, una por semana
  desafios?: Record<string, { inicio: string; hechos: number[] }>; // desafíos de 30 días: días completados (1 a 30)
  medallasVistas?: string[];                // medallas que ya se festejaron
};
export type Medida = { fecha: string; peso?: number; cintura?: number; cadera?: number; pecho?: number; brazo?: number; muslo?: number };
