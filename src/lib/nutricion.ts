// Plan de comidas: calorías, macros, porciones con la mano y menú de ejemplo.
// Es una guía general, no una dieta médica.

export type Dieta = "omni" | "vegetariano" | "vegano";
export type ObjComida = "bajar" | "mantener" | "subir";
export type Trabajo = 1 | 2 | 3; // sentado, de pie / camina, físico
export type Tag = "carne" | "pollo" | "pescado" | "cerdo" | "huevo" | "lacteo" | "gluten" | "legumbres" | "frutos_secos";

export type PerfilComida = {
  sexo: "hombre" | "mujer" | "otro"; edad: number; peso: number; altura: number;
  trabajo: Trabajo; diasEntreno: number; objetivo: ObjComida; comidas: 3 | 4 | 5;
  dieta: Dieta; sinTacc: boolean; sinLactosa: boolean; noCome: Tag[]; condiciones: string[];
  ajuste: number; // kcal sumadas o restadas por el ajuste semanal
};
export type Comida = { perfil: PerfilComida | null; elecciones: Record<string, number>; pesos: { fecha: string; kg: number }[]; ultimoAjuste?: string };
export const COMIDA_VACIA: Comida = { perfil: null, elecciones: {}, pesos: [] };

export const CONDICIONES = ["Diabetes", "Embarazo o lactancia", "Enfermedad renal", "Trastorno de la conducta alimentaria", "Otra condición médica que afecte lo que comés"];
export const NO_COME: { id: Tag; t: string }[] = [
  { id: "pescado", t: "Pescado" }, { id: "cerdo", t: "Cerdo" }, { id: "huevo", t: "Huevo" },
  { id: "legumbres", t: "Legumbres" }, { id: "frutos_secos", t: "Frutos secos" },
];

/** Motivo por el que no armamos plan (y derivamos a un profesional). null = se puede. */
export function bloqueo(p: PerfilComida): string | null {
  if (p.edad < 18) return "Para menores de 18 años el plan de comidas lo tiene que armar un profesional.";
  if (p.condiciones.length) return "Con " + p.condiciones.join(", ").toLowerCase() + " lo que comés tiene que estar indicado por un médico o nutricionista. Consultá con uno antes de cambiar tu alimentación.";
  return null;
}

const imc = (p: PerfilComida) => p.peso / Math.pow(p.altura / 100, 2);
/** Objetivo efectivo: con bajo peso nunca armamos déficit. */
export const objetivoReal = (p: PerfilComida): ObjComida => (p.objetivo === "bajar" && imc(p) < 18.5 ? "mantener" : p.objetivo);

export type Calculo = { basal: number; gasto: number; kcal: number; prot: number; grasa: number; carbo: number; agua: number; pesoRef: number; aviso?: string };

export function calcular(p: PerfilComida): Calculo {
  const base = 10 * p.peso + 6.25 * p.altura - 5 * p.edad;
  const basal = base + (p.sexo === "hombre" ? 5 : p.sexo === "mujer" ? -161 : -78); // Mifflin-St Jeor
  const factor = (p.trabajo === 1 ? 1.2 : p.trabajo === 2 ? 1.35 : 1.5) + Math.min(6, p.diasEntreno) * 0.04;
  const gasto = basal * factor;
  const obj = objetivoReal(p);
  let kcal = gasto * (obj === "bajar" ? 0.8 : obj === "subir" ? 1.08 : 1) + (p.ajuste || 0);
  const piso = Math.max(basal, p.sexo === "hombre" ? 1600 : p.sexo === "mujer" ? 1300 : 1450);
  kcal = Math.round(Math.max(kcal, piso) / 50) * 50;
  // Para personas con mucho peso, las proteínas se calculan sobre un peso de referencia.
  const pesoRef = Math.min(p.peso, 27 * Math.pow(p.altura / 100, 2));
  const prot = Math.round(pesoRef * (obj === "bajar" ? 2 : obj === "subir" ? 1.8 : 1.6));
  const grasa = Math.round(Math.min(kcal * 0.35 / 9, Math.max(pesoRef * 0.8, kcal * 0.25 / 9)));
  const carbo = Math.max(0, Math.round((kcal - prot * 4 - grasa * 9) / 4));
  const agua = Math.round((p.peso * 0.035 + (p.diasEntreno ? 0.5 : 0)) * 10) / 10;
  const aviso = obj !== p.objetivo ? "Con tu peso y altura no conviene bajar más: armamos un plan para mantener." : undefined;
  return { basal: Math.round(basal), gasto: Math.round(gasto), kcal, prot, grasa, carbo, agua, pesoRef, aviso };
}

// ---------- Porciones con la mano ----------
// Palma ≈ 25 g de proteína · Mano ahuecada ≈ 25 g de carbohidratos · Pulgar ≈ 10 g de grasa · Puño de verduras.
export type Porcion = { p: number; c: number; g: number; v: number };
const medio = (x: number) => Math.max(0, Math.round(x * 2) / 2);

export type Slot = { id: string; nombre: string; tipo: "desayuno" | "principal" | "colacion"; peso: number };
export function slots(n: 3 | 4 | 5): Slot[] {
  if (n === 3) return [
    { id: "des", nombre: "Desayuno", tipo: "desayuno", peso: 0.25 }, { id: "alm", nombre: "Almuerzo", tipo: "principal", peso: 0.4 }, { id: "cen", nombre: "Cena", tipo: "principal", peso: 0.35 }];
  if (n === 4) return [
    { id: "des", nombre: "Desayuno", tipo: "desayuno", peso: 0.25 }, { id: "alm", nombre: "Almuerzo", tipo: "principal", peso: 0.3 },
    { id: "mer", nombre: "Merienda", tipo: "desayuno", peso: 0.15 }, { id: "cen", nombre: "Cena", tipo: "principal", peso: 0.3 }];
  return [
    { id: "des", nombre: "Desayuno", tipo: "desayuno", peso: 0.2 }, { id: "col", nombre: "Colación", tipo: "colacion", peso: 0.1 },
    { id: "alm", nombre: "Almuerzo", tipo: "principal", peso: 0.3 }, { id: "mer", nombre: "Merienda", tipo: "desayuno", peso: 0.15 },
    { id: "cen", nombre: "Cena", tipo: "principal", peso: 0.25 }];
}
export function porcionDia(c: Calculo): Porcion { return { p: c.prot / 25, c: c.carbo / 25, g: c.grasa / 10, v: 0 }; }
export function porcionComida(c: Calculo, s: Slot): Porcion {
  const d = porcionDia(c);
  return { p: Math.max(0.5, medio(d.p * s.peso)), c: medio(d.c * s.peso), g: Math.max(0.5, medio(d.g * s.peso)), v: s.tipo === "principal" ? 2 : 0 };
}
export const fmt = (x: number) => {
  const e = Math.floor(x), m = x - e >= 0.5;
  return e === 0 && m ? "½" : String(e) + (m ? "½" : "");
};
const plural = (x: number, s: string, pl: string) => (x > 1 ? pl : s);

// ---------- Biblioteca de comidas ----------
type Parte = { t: string; tags?: Tag[] };
export type Plato = { id: string; nombre: string; tipo: Slot["tipo"]; p: Parte; c: Parte; g: Parte; v?: string };
const P = (t: string, ...tags: Tag[]): Parte => ({ t, tags });

export const PLATOS: Plato[] = [
  // Desayunos y meriendas
  { id: "tostadas-huevo", nombre: "Tostadas con huevo revuelto", tipo: "desayuno", p: P("huevo revuelto (2 huevos por palma)", "huevo"), c: P("pan integral", "gluten"), g: P("palta") },
  { id: "yogur-avena", nombre: "Yogur con avena y fruta", tipo: "desayuno", p: P("yogur natural o griego", "lacteo"), c: P("avena y fruta", "gluten"), g: P("nueces o almendras", "frutos_secos") },
  { id: "cafe-queso", nombre: "Café con leche y tostadas con queso", tipo: "desayuno", p: P("queso blanco (más la leche del café)", "lacteo"), c: P("pan con un poco de mermelada", "gluten"), g: P("semillas de girasol o chía") },
  { id: "licuado", nombre: "Licuado de banana", tipo: "desayuno", p: P("leche y yogur", "lacteo"), c: P("banana y avena", "gluten"), g: P("pasta de maní", "frutos_secos") },
  { id: "omelette-fruta", nombre: "Omelette con fruta", tipo: "desayuno", p: P("huevos", "huevo"), c: P("fruta y galletas de arroz"), g: P("palta") },
  { id: "tofu-tostadas", nombre: "Tostadas con tofu revuelto", tipo: "desayuno", p: P("tofu revuelto"), c: P("pan integral", "gluten"), g: P("palta") },
  { id: "bowl-soja", nombre: "Bowl de yogur de soja", tipo: "desayuno", p: P("yogur o bebida de soja"), c: P("fruta y copos de maíz"), g: P("semillas de chía") },
  { id: "arepa-queso", nombre: "Galletas de arroz con queso y tomate", tipo: "desayuno", p: P("queso fresco", "lacteo"), c: P("galletas de arroz y fruta"), g: P("aceite de oliva") },
  { id: "hummus-tostadas", nombre: "Tostadas con hummus y tomate", tipo: "desayuno", p: P("hummus de garbanzo", "legumbres"), c: P("pan integral y fruta", "gluten"), g: P("semillas de girasol") },
  // Almuerzos y cenas
  { id: "pollo-arroz", nombre: "Pollo a la plancha con arroz", tipo: "principal", p: P("pollo", "pollo"), c: P("arroz"), g: P("aceite de oliva"), v: "ensalada de lechuga, tomate y zanahoria" },
  { id: "milanesa-pure", nombre: "Milanesa al horno con puré", tipo: "principal", p: P("milanesa de carne o pollo al horno", "carne", "huevo"), c: P("puré de papa (el pan rallado ya suma)", "gluten"), g: P("aceite"), v: "ensalada de tomate y cebolla" },
  { id: "bife-papas", nombre: "Bife con papas al horno", tipo: "principal", p: P("bife de carne magra", "carne"), c: P("papas al horno"), g: P("aceite de oliva"), v: "ensalada verde" },
  { id: "fideos-atun", nombre: "Fideos con atún y tomate", tipo: "principal", p: P("atún al natural", "pescado"), c: P("fideos", "gluten"), g: P("aceite de oliva"), v: "salsa de tomate con zapallitos" },
  { id: "merluza-calabaza", nombre: "Merluza al horno con calabaza", tipo: "principal", p: P("merluza", "pescado"), c: P("calabaza y arroz"), g: P("aceite de oliva"), v: "chauchas o brócoli" },
  { id: "tarta-verdura", nombre: "Tarta de verdura", tipo: "principal", p: P("huevo y queso", "huevo", "lacteo"), c: P("masa de tarta", "gluten"), g: P("aceite"), v: "acelga o espinaca, y ensalada" },
  { id: "guiso-lentejas", nombre: "Guiso de lentejas", tipo: "principal", p: P("lentejas", "legumbres"), c: P("arroz o papa"), g: P("aceite"), v: "zanahoria, cebolla y morrón" },
  { id: "wok-tofu", nombre: "Wok de tofu y verduras", tipo: "principal", p: P("tofu"), c: P("arroz"), g: P("aceite"), v: "morrón, cebolla, zanahoria y brócoli" },
  { id: "hamb-garbanzo", nombre: "Hamburguesas de garbanzo con batata", tipo: "principal", p: P("garbanzos", "legumbres"), c: P("batata al horno"), g: P("aceite de oliva"), v: "ensalada de hojas" },
  { id: "cerdo-batata", nombre: "Lomo de cerdo con batata", tipo: "principal", p: P("lomo de cerdo", "cerdo"), c: P("batata al horno"), g: P("aceite de oliva"), v: "ensalada de repollo y zanahoria" },
  { id: "pollo-horno", nombre: "Pollo al horno con vegetales", tipo: "principal", p: P("pollo sin piel", "pollo"), c: P("papa y batata"), g: P("aceite de oliva"), v: "zapallo, cebolla y morrón al horno" },
  { id: "omelette-verdura", nombre: "Omelette de verduras con papa", tipo: "principal", p: P("huevos y queso", "huevo", "lacteo"), c: P("papa hervida"), g: P("aceite"), v: "espinaca, tomate y cebolla" },
  { id: "ensalada-completa", nombre: "Ensalada completa con huevo y garbanzos", tipo: "principal", p: P("huevo duro y garbanzos", "huevo", "legumbres"), c: P("arroz o choclo"), g: P("aceite de oliva y semillas"), v: "lechuga, tomate, zanahoria y pepino" },
  { id: "fideos-pollo", nombre: "Fideos con pollo y verduras", tipo: "principal", p: P("pollo", "pollo"), c: P("fideos", "gluten"), g: P("aceite de oliva"), v: "zapallitos y morrón salteados" },
  { id: "carne-arroz", nombre: "Carne picada magra con arroz", tipo: "principal", p: P("carne picada magra", "carne"), c: P("arroz"), g: P("aceite"), v: "salsa de tomate y ensalada" },
  { id: "porotos-arroz", nombre: "Porotos con arroz y verduras", tipo: "principal", p: P("porotos negros", "legumbres"), c: P("arroz"), g: P("palta"), v: "tomate, cebolla y morrón" },
  // Colaciones
  { id: "yogur-fruta", nombre: "Yogur con fruta", tipo: "colacion", p: P("yogur", "lacteo"), c: P("fruta"), g: P("semillas") },
  { id: "frutos-fruta", nombre: "Fruta y frutos secos", tipo: "colacion", p: P("un vaso de leche o yogur", "lacteo"), c: P("fruta"), g: P("frutos secos", "frutos_secos") },
  { id: "huevo-fruta", nombre: "Huevo duro y fruta", tipo: "colacion", p: P("huevo duro", "huevo"), c: P("fruta"), g: P("unas aceitunas") },
  { id: "hummus", nombre: "Hummus con bastones de zanahoria", tipo: "colacion", p: P("hummus de garbanzo", "legumbres"), c: P("galletas de arroz"), g: P("aceite de oliva") },
  { id: "soja-fruta", nombre: "Bebida de soja con fruta", tipo: "colacion", p: P("bebida o yogur de soja"), c: P("fruta"), g: P("semillas de chía") },
];

const prohibidos = (p: PerfilComida): Set<Tag> => {
  const s = new Set<Tag>(p.noCome);
  if (p.dieta !== "omni") ["carne", "pollo", "pescado", "cerdo"].forEach((x) => s.add(x as Tag));
  if (p.dieta === "vegano") ["huevo", "lacteo"].forEach((x) => s.add(x as Tag));
  if (p.sinTacc) s.add("gluten");
  return s;
};
export function opciones(p: PerfilComida, tipo: Slot["tipo"]): Plato[] {
  const no = prohibidos(p);
  return PLATOS.filter((x) => x.tipo === tipo && ![x.p, x.c, x.g].some((pt) => pt.tags?.some((t) => no.has(t))));
}

/** El plato de un día y comida. Rota para no repetir, y "Cambiar" corre al siguiente. */
export function platoDe(p: PerfilComida, dia: number, s: Slot, elecciones: Record<string, number>): Plato | null {
  const ops = opciones(p, s.tipo);
  if (!ops.length) return null;
  const desfase = s.id === "cen" ? 3 : s.id === "mer" ? 2 : 0;
  const i = (dia + desfase + (elecciones[dia + "-" + s.id] || 0)) % ops.length;
  return ops[i];
}

const lact = (p: PerfilComida, x: Parte) => (p.sinLactosa && x.tags?.includes("lacteo") ? x.t + " (deslactosado)" : x.t);
export function lineas(p: PerfilComida, pl: Plato, po: Porcion): string[] {
  const l = [
    `✋ ${fmt(po.p)} ${plural(po.p, "palma", "palmas")} de ${lact(p, pl.p)}`,
    po.c > 0 ? `🤲 ${fmt(po.c)} ${plural(po.c, "puñado", "puñados")} de ${lact(p, pl.c)}` : null,
    `👍 ${fmt(po.g)} ${plural(po.g, "pulgar", "pulgares")} de ${lact(p, pl.g)}`,
    pl.v && po.v ? `✊ ${po.v} puños de verduras: ${pl.v}` : null,
  ];
  return l.filter(Boolean) as string[];
}

/** Lista del súper de la semana: qué comprar y cuántas veces aparece. */
export function listaSuper(p: PerfilComida, elecciones: Record<string, number>): { grupo: string; items: string[] }[] {
  const g: Record<string, Record<string, number>> = { "Proteínas": {}, "Carbohidratos": {}, "Grasas": {}, "Verduras": {} };
  const sum = (k: string, t: string) => { const n = t.replace(/\s*\(.*?\)/g, "").trim(); g[k][n] = (g[k][n] || 0) + 1; };
  for (let d = 0; d < 7; d++) for (const s of slots(p.comidas)) {
    const pl = platoDe(p, d, s, elecciones); if (!pl) continue;
    sum("Proteínas", lact(p, pl.p)); sum("Carbohidratos", pl.c.t); sum("Grasas", pl.g.t); if (pl.v) sum("Verduras", pl.v);
  }
  return Object.entries(g).map(([grupo, o]) => ({ grupo, items: Object.entries(o).sort((a, b) => b[1] - a[1]).map(([t, n]) => (n > 1 ? `${t} (×${n})` : t)) })).filter((x) => x.items.length);
}

// ---------- Ajuste semanal ----------
export type Sugerencia = { delta: number; texto: string } | { delta: 0; texto: string };
/** Mira la tendencia del peso (kg por semana) en las últimas 4 semanas. */
export function tendencia(pesos: { fecha: string; kg: number }[]): number | null {
  const hoy = Date.now();
  const xs = pesos.map((x) => ({ t: (new Date(x.fecha + "T12:00:00").getTime() - hoy) / (7 * 864e5), kg: x.kg })).filter((x) => x.t >= -4.2);
  if (xs.length < 3 || xs[xs.length - 1].t - xs[0].t < 2) return null;
  const mt = xs.reduce((a, x) => a + x.t, 0) / xs.length, mk = xs.reduce((a, x) => a + x.kg, 0) / xs.length;
  const num = xs.reduce((a, x) => a + (x.t - mt) * (x.kg - mk), 0), den = xs.reduce((a, x) => a + (x.t - mt) ** 2, 0);
  return den ? num / den : null;
}
export function sugerirAjuste(p: PerfilComida, pesos: { fecha: string; kg: number }[], ultimoAjuste?: string): Sugerencia {
  const r = tendencia(pesos);
  if (r === null) return { delta: 0, texto: "Anotá tu peso una vez por semana, siempre el mismo día y en ayunas. Con 3 registros en 2 semanas te decimos si hay que ajustar." };
  if (ultimoAjuste && Date.now() - new Date(ultimoAjuste + "T12:00:00").getTime() < 14 * 864e5)
    return { delta: 0, texto: "Ajustamos hace poco: esperá 2 semanas para ver el efecto." };
  const v = (r >= 0 ? "+" : "") + r.toFixed(2).replace(".", ",") + " kg por semana";
  const obj = objetivoReal(p);
  if (obj === "bajar") {
    if (r > -0.15) return { delta: -150, texto: `Vas ${v}: casi no estás bajando. Te sugerimos 150 kcal menos por día.` };
    if (r < -0.01 * p.peso) return { delta: 150, texto: `Vas ${v}: estás bajando muy rápido. Te sugerimos 150 kcal más para no perder músculo.` };
  } else if (obj === "subir") {
    if (r < 0.1) return { delta: 150, texto: `Vas ${v}: casi no estás subiendo. Te sugerimos 150 kcal más por día.` };
    if (r > 0.4) return { delta: -100, texto: `Vas ${v}: subís muy rápido y puede ser grasa. Te sugerimos 100 kcal menos.` };
  } else if (Math.abs(r) > 0.25) {
    return { delta: r > 0 ? -100 : 100, texto: `Vas ${v}: tu peso se está moviendo. Te sugerimos ${r > 0 ? "100 kcal menos" : "100 kcal más"} para mantenerlo.` };
  }
  return { delta: 0, texto: `Vas ${v}: es justo lo esperado para tu objetivo. Seguí así 👌` };
}
