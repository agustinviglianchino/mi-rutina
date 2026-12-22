// Productos de la tienda (links de afiliado de Mercado Libre, los mismos de plenafit.com.ar/#tienda)
// y cuáles mostrar según la rutina de cada persona.
import type { Perfil } from "../lib/generar";

export type Producto = { id: string; e: string; n: string; d: string; link: string };
export const PRODUCTOS: Record<string, Producto> = {
  kit: { id: "kit", e: "🏋️", n: "Kit mancuernas + barra · 20 kg", d: "Armás mancuernas o barra. Ideal para entrenar en casa.", link: "https://meli.la/1ZkuxQq" },
  bandas: { id: "bandas", e: "🟢", n: "Bandas elásticas (set)", d: "Para piernas, glúteos y movilidad.", link: "https://meli.la/1ryvcFA" },
  colchoneta: { id: "colchoneta", e: "🧘", n: "Colchoneta", d: "Abdominales y piso sin lastimarte.", link: "https://meli.la/2U2rt7t" },
  rusa: { id: "rusa", e: "🔔", n: "Pesa rusa (kettlebell)", d: "Un solo elemento para todo el cuerpo.", link: "https://meli.la/2Zx331h" },
  banco: { id: "banco", e: "🛋️", n: "Banco plano", d: "Press de pecho, remo y más con mancuernas.", link: "https://meli.la/2JtZPE6" },
  dominadas: { id: "dominadas", e: "🚪", n: "Barra de dominadas", d: "Va en el marco de la puerta.", link: "https://meli.la/1G1KJj8" },
  guantes: { id: "guantes", e: "🧤", n: "Guantes de entrenamiento", d: "Mejor agarre en la barra.", link: "https://meli.la/2kTcBJt" },
  botella: { id: "botella", e: "💧", n: "Botella de 1 litro", d: "Para tomar agua de verdad.", link: "https://meli.la/2owyDgU" },
  soga: { id: "soga", e: "🪢", n: "Soga de saltar", d: "Cardio en 10 minutos.", link: "https://meli.la/2mmM4hU" },
  bolso: { id: "bolso", e: "🧺", n: "Bolso deportivo", d: "Con lugar para zapatillas aparte.", link: "https://meli.la/2KzWEwT" },
  proteina: { id: "proteina", e: "🥤", n: "Proteína en polvo", d: "Para llegar a la proteína del día.", link: "https://meli.la/2xGVfLu" },
  creatina: { id: "creatina", e: "⚡", n: "Creatina monohidrato", d: "El suplemento con más estudios a favor.", link: "https://meli.la/2KreZLM" },
  shaker: { id: "shaker", e: "🫙", n: "Shaker", d: "Para la proteína, sin grumos.", link: "https://meli.la/1HcLMoE" },
  reloj: { id: "reloj", e: "⌚", n: "Reloj inteligente", d: "Pasos, pulso y entrenamientos.", link: "https://meli.la/2jVUDZa" },
  auris: { id: "auris", e: "🎧", n: "Auriculares deportivos", d: "Que no se caigan cuando entrenás.", link: "https://meli.la/1R9YDdj" },
};

/** Hasta 3 productos que tienen sentido para esta rutina. */
export function paraTuRutina(p: Perfil | null | undefined): Producto[] {
  const ids: string[] = [];
  if (!p || p.lugar === "gym") ids.push("guantes", "bolso", "botella");
  else if (p.lugar === "mancuernas") ids.push("banco", "bandas", "dominadas");
  else ids.push("kit", "bandas", "colchoneta");
  if (p?.objetivo === "fuerza" || p?.objetivo === "musculo") ids.splice(2, 1, "proteina");
  if (p?.deporte && p.deporte !== "ninguno") ids.splice(1, 1, p.deporte === "running" ? "reloj" : "soga");
  return [...new Set(ids)].slice(0, 3).map((i) => PRODUCTOS[i]).filter((x) => x?.link);
}
