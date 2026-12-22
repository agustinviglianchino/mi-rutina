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
export type Registrado = { id: string; n: string; kcal: number };
export type Comida = { perfil: PerfilComida | null; elecciones: Record<string, number>; pesos: { fecha: string; kg: number }[]; ultimoAjuste?: string;
  diario?: Record<string, Registrado[]> }; // lo que comió cada día (contador de calorías), últimos 30 días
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

// peso: parte de las calorías, carbohidratos y grasas · pp: parte de la proteína (más en almuerzo y cena).
export type Slot = { id: string; nombre: string; tipo: "desayuno" | "principal" | "colacion"; peso: number; pp: number };
export function slots(n: 3 | 4 | 5): Slot[] {
  if (n === 3) return [
    { id: "des", nombre: "Desayuno", tipo: "desayuno", peso: 0.25, pp: 0.22 }, { id: "alm", nombre: "Almuerzo", tipo: "principal", peso: 0.4, pp: 0.39 },
    { id: "cen", nombre: "Cena", tipo: "principal", peso: 0.35, pp: 0.39 }];
  if (n === 4) return [
    { id: "des", nombre: "Desayuno", tipo: "desayuno", peso: 0.25, pp: 0.18 }, { id: "alm", nombre: "Almuerzo", tipo: "principal", peso: 0.3, pp: 0.35 },
    { id: "mer", nombre: "Merienda", tipo: "desayuno", peso: 0.15, pp: 0.12 }, { id: "cen", nombre: "Cena", tipo: "principal", peso: 0.3, pp: 0.35 }];
  return [
    { id: "des", nombre: "Desayuno", tipo: "desayuno", peso: 0.2, pp: 0.16 }, { id: "col", nombre: "Colación", tipo: "colacion", peso: 0.1, pp: 0.08 },
    { id: "alm", nombre: "Almuerzo", tipo: "principal", peso: 0.3, pp: 0.33 }, { id: "mer", nombre: "Merienda", tipo: "desayuno", peso: 0.15, pp: 0.1 },
    { id: "cen", nombre: "Cena", tipo: "principal", peso: 0.25, pp: 0.33 }];
}
export function porcionDia(c: Calculo): Porcion { return { p: c.prot, c: c.carbo, g: c.grasa, v: 0 }; }
/** Gramos de proteína, carbohidratos y grasa para una comida. */
export function porcionComida(c: Calculo, s: Slot): Porcion {
  return { p: c.prot * s.pp, c: c.carbo * s.peso, g: c.grasa * s.peso, v: s.tipo === "principal" ? 1 : 0 };
}
export const fmt = (x: number) => {
  const e = Math.floor(x + 1e-9), r = x - e;
  const fr = r >= 0.625 ? "¾" : r >= 0.375 ? "½" : r >= 0.125 ? "¼" : "";
  return e === 0 ? fr || "0" : String(e) + fr;
};

// ---------- Alimentos, con cuánto aporta cada uno ----------
// u: "g" y "ml" → valores cada 100 g/ml. "u" (unidad), "cda" (cucharada sopera) y "palta" → valores por unidad.
type Ali = {
  n: string; u: "g" | "ml" | "u" | "cda" | "palta"; P: number; C: number; G: number;
  uno?: string; varios?: string; paso?: number; max?: number; tags?: Tag[]; lact?: boolean; crudo?: number;
};
export const ALI: Record<string, Ali> = {
  // proteínas
  huevo: { n: "huevo", u: "u", uno: "huevo", varios: "huevos", P: 6, C: 0.5, G: 5, paso: 1, max: 4, tags: ["huevo"] },
  yogur: { n: "yogur griego o natural", u: "g", P: 8, C: 5, G: 3, paso: 10, max: 300, tags: ["lacteo"], lact: true },
  leche: { n: "leche descremada", u: "ml", P: 3.2, C: 4.8, G: 0.5, paso: 50, max: 400, tags: ["lacteo"], lact: true },
  quesoblanco: { n: "queso blanco descremado", u: "cda", P: 2, C: 0.6, G: 0.5, paso: 1, max: 8, tags: ["lacteo"], lact: true },
  quesofresco: { n: "queso fresco", u: "g", P: 20, C: 1, G: 22, paso: 10, max: 80, tags: ["lacteo"], lact: true },
  pollo: { n: "pollo sin piel (cocido)", u: "g", P: 30, C: 0, G: 4, paso: 10, max: 300, tags: ["pollo"] },
  bife: { n: "carne magra (cocida)", u: "g", P: 28, C: 0, G: 8, paso: 10, max: 300, tags: ["carne"] },
  picada: { n: "carne picada magra (cocida)", u: "g", P: 26, C: 0, G: 10, paso: 10, max: 300, tags: ["carne"] },
  milanesa: { n: "milanesa al horno (carne o pollo)", u: "g", P: 22, C: 12, G: 8, paso: 10, max: 300, tags: ["carne", "huevo", "gluten"] },
  cerdo: { n: "lomo de cerdo (cocido)", u: "g", P: 27, C: 0, G: 6, paso: 10, max: 300, tags: ["cerdo"] },
  atun: { n: "atún al natural escurrido (1 lata ≈ 120 g)", u: "g", P: 25, C: 0, G: 1, paso: 10, max: 250, tags: ["pescado"] },
  merluza: { n: "merluza (cocida)", u: "g", P: 20, C: 0, G: 2, paso: 10, max: 350, tags: ["pescado"] },
  tofu: { n: "tofu", u: "g", P: 12, C: 2, G: 7, paso: 10, max: 300 },
  lentejas: { n: "lentejas (cocidas)", u: "g", P: 9, C: 20, G: 0.5, paso: 10, max: 300, tags: ["legumbres"], crudo: 2.5 },
  garbanzos: { n: "garbanzos (cocidos)", u: "g", P: 9, C: 27, G: 2.6, paso: 10, max: 250, tags: ["legumbres"], crudo: 2.3 },
  porotos: { n: "porotos negros (cocidos)", u: "g", P: 9, C: 24, G: 0.5, paso: 10, max: 250, tags: ["legumbres"], crudo: 2.3 },
  hummus: { n: "hummus", u: "cda", P: 1.2, C: 2, G: 1.5, paso: 1, max: 6, tags: ["legumbres"] },
  soja: { n: "bebida o yogur de soja", u: "ml", P: 3.3, C: 3, G: 1.8, paso: 50, max: 400 },
  // carbohidratos
  arroz: { n: "arroz (cocido)", u: "g", P: 2.7, C: 28, G: 0.3, paso: 10, max: 400, crudo: 2.7 },
  fideos: { n: "fideos (cocidos)", u: "g", P: 5, C: 30, G: 1, paso: 10, max: 400, tags: ["gluten"], crudo: 2.2 },
  papa: { n: "papa (hervida o al horno)", u: "g", P: 2, C: 17, G: 0.1, paso: 10, max: 500 },
  pure: { n: "puré de papa", u: "g", P: 2, C: 15, G: 0.5, paso: 10, max: 450 },
  batata: { n: "batata al horno", u: "g", P: 1.6, C: 20, G: 0.1, paso: 10, max: 450 },
  choclo: { n: "choclo en granos", u: "g", P: 3, C: 19, G: 1.2, paso: 10, max: 300 },
  pan: { n: "pan integral", u: "u", uno: "rebanada de pan integral", varios: "rebanadas de pan integral", P: 3, C: 12, G: 1, paso: 1, max: 5, tags: ["gluten"] },
  avena: { n: "avena", u: "cda", P: 1.3, C: 6, G: 0.7, paso: 1, max: 8, tags: ["gluten"] },
  fruta: { n: "fruta", u: "u", uno: "fruta (banana, manzana, naranja)", varios: "frutas (banana, manzana, naranja)", P: 0.5, C: 20, G: 0.2, paso: 1, max: 3 },
  galletas: { n: "galletas de arroz", u: "u", uno: "galleta de arroz", varios: "galletas de arroz", P: 0.7, C: 7, G: 0.3, paso: 1, max: 6 },
  copos: { n: "copos de maíz sin azúcar", u: "g", P: 7, C: 84, G: 1, paso: 5, max: 60 },
  tarta: { n: "masa de tarta", u: "u", uno: "porción de masa (⅙ de tapa)", varios: "porciones de masa (⅙ de tapa cada una)", P: 3, C: 20, G: 7, paso: 1, max: 2, tags: ["gluten"] },
  // grasas
  aceite: { n: "aceite de oliva", u: "cda", P: 0, C: 0, G: 13.5, paso: 0.5, max: 3 },
  palta: { n: "palta", u: "palta", P: 3, C: 3, G: 22, paso: 0.25, max: 1 },
  nueces: { n: "nueces o almendras", u: "g", P: 18, C: 10, G: 55, paso: 5, max: 40, tags: ["frutos_secos"] },
  mani: { n: "pasta de maní", u: "cda", P: 4, C: 3, G: 8, paso: 0.5, max: 3, tags: ["frutos_secos"] },
  semillas: { n: "semillas (chía, lino o girasol)", u: "cda", P: 2, C: 2, G: 4, paso: 0.5, max: 3 },
  aceitunas: { n: "aceitunas", u: "u", uno: "aceituna", varios: "aceitunas", P: 0.1, C: 0.2, G: 0.6, paso: 1, max: 12 },
};

// ---------- Biblioteca de comidas ----------
export type Plato = { id: string; nombre: string; tipo: Slot["tipo"]; p: string[]; c: string[]; g: string[]; v?: string };
export const PLATOS: Plato[] = [
  // Desayunos y meriendas
  { id: "tostadas-huevo", nombre: "Tostadas con huevo revuelto", tipo: "desayuno", p: ["huevo"], c: ["pan"], g: ["palta"] },
  { id: "yogur-avena", nombre: "Yogur con avena y fruta", tipo: "desayuno", p: ["yogur"], c: ["avena", "fruta"], g: ["nueces"] },
  { id: "cafe-queso", nombre: "Café con leche y tostadas con queso blanco", tipo: "desayuno", p: ["leche", "quesoblanco"], c: ["pan"], g: ["semillas"] },
  { id: "licuado", nombre: "Licuado de banana", tipo: "desayuno", p: ["leche", "yogur"], c: ["fruta", "avena"], g: ["mani"] },
  { id: "omelette-fruta", nombre: "Omelette con fruta", tipo: "desayuno", p: ["huevo"], c: ["fruta", "galletas"], g: ["palta"] },
  { id: "tofu-tostadas", nombre: "Tostadas con tofu revuelto", tipo: "desayuno", p: ["tofu"], c: ["pan"], g: ["palta"] },
  { id: "bowl-soja", nombre: "Bowl de yogur de soja con fruta", tipo: "desayuno", p: ["soja"], c: ["fruta", "copos"], g: ["semillas"] },
  { id: "galletas-queso", nombre: "Galletas de arroz con queso y tomate", tipo: "desayuno", p: ["quesofresco", "huevo"], c: ["galletas", "fruta"], g: ["palta"] },
  { id: "hummus-tostadas", nombre: "Tostadas con hummus y tomate", tipo: "desayuno", p: ["hummus", "soja"], c: ["pan"], g: ["semillas"] },
  // Almuerzos y cenas
  { id: "pollo-arroz", nombre: "Pollo a la plancha con arroz", tipo: "principal", p: ["pollo"], c: ["arroz"], g: ["aceite"], v: "ensalada de lechuga, tomate y zanahoria" },
  { id: "milanesa-pure", nombre: "Milanesa al horno con puré", tipo: "principal", p: ["milanesa"], c: ["pure"], g: ["aceite"], v: "ensalada de tomate y cebolla" },
  { id: "bife-papas", nombre: "Bife con papas al horno", tipo: "principal", p: ["bife"], c: ["papa"], g: ["aceite"], v: "ensalada de hojas verdes y tomate" },
  { id: "fideos-atun", nombre: "Fideos con atún y tomate", tipo: "principal", p: ["atun"], c: ["fideos"], g: ["aceite"], v: "salsa de tomate con zapallitos" },
  { id: "merluza-arroz", nombre: "Merluza al horno con arroz y calabaza", tipo: "principal", p: ["merluza"], c: ["arroz"], g: ["aceite"], v: "calabaza, chauchas o brócoli" },
  { id: "tarta-verdura", nombre: "Tarta de verdura con huevo y queso", tipo: "principal", p: ["huevo", "quesofresco"], c: ["tarta"], g: ["aceite"], v: "acelga o espinaca en el relleno, y ensalada de tomate" },
  { id: "guiso-lentejas", nombre: "Guiso de lentejas", tipo: "principal", p: ["lentejas"], c: ["arroz"], g: ["aceite"], v: "zanahoria, cebolla y morrón" },
  { id: "wok-tofu", nombre: "Wok de tofu y verduras con arroz", tipo: "principal", p: ["tofu"], c: ["arroz"], g: ["aceite"], v: "morrón, cebolla, zanahoria y brócoli" },
  { id: "hamb-garbanzo", nombre: "Hamburguesas de garbanzo con batata", tipo: "principal", p: ["garbanzos"], c: ["batata"], g: ["aceite"], v: "ensalada de hojas" },
  { id: "cerdo-batata", nombre: "Lomo de cerdo con batata", tipo: "principal", p: ["cerdo"], c: ["batata"], g: ["aceite"], v: "ensalada de repollo y zanahoria" },
  { id: "pollo-horno", nombre: "Pollo al horno con papa y batata", tipo: "principal", p: ["pollo"], c: ["papa", "batata"], g: ["aceite"], v: "zapallo, cebolla y morrón al horno" },
  { id: "omelette-verdura", nombre: "Omelette de verduras con papa", tipo: "principal", p: ["huevo", "quesofresco"], c: ["papa"], g: ["aceite"], v: "espinaca, tomate y cebolla" },
  { id: "ensalada-completa", nombre: "Ensalada completa con huevo y garbanzos", tipo: "principal", p: ["huevo", "garbanzos"], c: ["choclo"], g: ["aceite"], v: "lechuga, tomate, zanahoria y pepino" },
  { id: "fideos-pollo", nombre: "Fideos con pollo y verduras", tipo: "principal", p: ["pollo"], c: ["fideos"], g: ["aceite"], v: "zapallitos y morrón salteados" },
  { id: "carne-arroz", nombre: "Carne picada magra con arroz", tipo: "principal", p: ["picada"], c: ["arroz"], g: ["aceite"], v: "salsa de tomate, ensalada de lechuga y zanahoria" },
  { id: "porotos-arroz", nombre: "Porotos con arroz y verduras", tipo: "principal", p: ["porotos", "tofu"], c: ["arroz"], g: ["palta"], v: "tomate, cebolla y morrón" },
  // Colaciones
  { id: "yogur-fruta", nombre: "Yogur con fruta", tipo: "colacion", p: ["yogur"], c: ["fruta"], g: ["semillas"] },
  { id: "leche-fruta", nombre: "Leche con fruta y frutos secos", tipo: "colacion", p: ["leche"], c: ["fruta"], g: ["nueces"] },
  { id: "huevo-fruta", nombre: "Huevo duro y fruta", tipo: "colacion", p: ["huevo"], c: ["fruta"], g: ["aceitunas"] },
  { id: "hummus", nombre: "Hummus con galletas de arroz", tipo: "colacion", p: ["hummus", "soja"], c: ["galletas"], g: ["semillas"] },
  { id: "soja-fruta", nombre: "Bebida de soja con fruta", tipo: "colacion", p: ["soja"], c: ["fruta"], g: ["semillas"] },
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
  return PLATOS.filter((x) => x.tipo === tipo && [...x.p, ...x.c, ...x.g].every((k) => !ALI[k].tags?.some((t) => no.has(t))));
}

/** El plato de un día y comida. Rota para no repetir, y "Cambiar" corre al siguiente. */
export function platoDe(p: PerfilComida, dia: number, s: Slot, elecciones: Record<string, number>): Plato | null {
  const ops = opciones(p, s.tipo);
  if (!ops.length) return null;
  const desfase = s.id === "cen" ? 3 : s.id === "mer" ? 2 : 0;
  const i = (dia + desfase + (elecciones[dia + "-" + s.id] || 0)) % ops.length;
  return ops[i];
}

export type Cant = { k: string; q: number };
/** Cuánto de cada alimento para llegar a los gramos de la comida, descontando lo que ya aporta cada uno. */
export function cantidades(pl: Plato, po: Porcion): Cant[] {
  let P = po.p, Cc = po.c, G = po.g;
  const out: Cant[] = [];
  const poner = (keys: string[], macro: "P" | "C" | "G", objetivo: number) => {
    for (const k of keys) {
      const a = ALI[k], por = a.u === "g" || a.u === "ml" ? 100 : 1;
      const meta = objetivo / keys.length;
      if (meta <= 0 || a[macro] <= 0) continue;
      let q = (meta / a[macro]) * por;
      const paso = a.paso || 1;
      q = Math.min(a.max ?? Infinity, Math.round(q / paso) * paso);
      if (q < paso) q = macro === "G" && meta < (a.G * paso) / por / 3 ? 0 : paso;
      if (!q) continue;
      out.push({ k, q });
      P -= (a.P * q) / por; Cc -= (a.C * q) / por; G -= (a.G * q) / por;
    }
  };
  poner(pl.p, "P", P);
  poner(pl.c, "C", Cc);
  poner(pl.g, "G", G);
  return out;
}
const nombre = (p: PerfilComida, a: Ali) => (p.sinLactosa && a.lact ? a.n + " deslactosada" : a.n).replace("deslactosada", a.n.startsWith("yogur") || a.n.startsWith("queso") ? "deslactosado" : "deslactosada");
export function textoCant(p: PerfilComida, c: Cant): string {
  const a = ALI[c.k], n = nombre(p, a);
  if (a.u === "g") return `${c.q} g de ${n}`;
  if (a.u === "ml") return `${c.q} ml de ${n}${c.q >= 200 ? ` (${fmt(c.q / 200)} ${c.q / 200 > 1 ? "vasos" : "vaso"})` : ""}`;
  if (a.u === "cda") return `${fmt(c.q)} ${c.q > 1 ? "cucharadas" : "cucharada"} de ${n}`;
  if (a.u === "palta") return `${fmt(c.q)} de palta`;
  return `${fmt(c.q)} ${c.q > 1 ? a.varios : a.uno}`;
}
export function lineas(p: PerfilComida, pl: Plato, po: Porcion): string[] {
  const l = cantidades(pl, po).map((c) => "• " + textoCant(p, c));
  if (pl.v && po.v) l.push("• Verduras libres (medio plato): " + pl.v);
  return l;
}

const VERDURAS = ["lechuga", "tomate", "zanahoria", "cebolla", "morrón", "zapallitos", "zapallo", "calabaza", "chauchas", "brócoli", "acelga", "espinaca", "repollo", "pepino", "hojas"];
/** Lista del súper de la semana, con cantidades totales (en crudo cuando corresponde). */
export function listaSuper(p: PerfilComida, elecciones: Record<string, number>, calc: Calculo): { grupo: string; items: string[] }[] {
  const tot: Record<string, number> = {}, verduras = new Set<string>();
  for (let d = 0; d < 7; d++) for (const s of slots(p.comidas)) {
    const pl = platoDe(p, d, s, elecciones); if (!pl) continue;
    for (const c of cantidades(pl, porcionComida(calc, s))) tot[c.k] = (tot[c.k] || 0) + c.q;
    if (pl.v) VERDURAS.filter((x) => pl.v!.includes(x)).forEach((x) => verduras.add(x));
  }
  const grupo = (k: string) => (pl_g.has(k) ? "Grasas" : pl_c.has(k) ? "Carbohidratos" : "Proteínas");
  const pl_c = new Set(PLATOS.flatMap((x) => x.c)), pl_g = new Set(PLATOS.flatMap((x) => x.g));
  const g: Record<string, string[]> = { "Proteínas": [], "Carbohidratos": [], "Grasas": [] };
  for (const [k, q] of Object.entries(tot)) {
    const a = ALI[k], n = nombre(p, a).replace(/ \((cocid[oa]s?|hervida o al horno)\)/, "");
    let t: string;
    if (a.u === "g") { const w = a.crudo ? q / a.crudo : q; const r = Math.round(w / 50) * 50 || 50; t = `${n}: ${r >= 1000 ? String(r / 1000).replace(".", ",") + " kg" : r + " g"}${a.crudo ? " (en crudo)" : ""}`; }
    else if (a.u === "ml") t = `${n}: ${String(Math.ceil(q / 500) / 2).replace(".", ",")} litros`;
    else if (a.u === "cda") t = `${n}: ${Math.ceil(q)} ${Math.ceil(q) > 1 ? "cucharadas" : "cucharada"} en la semana`;
    else if (a.u === "palta") t = `palta: ${Math.ceil(q)} unidades`;
    else t = `${a.varios}: ${Math.ceil(q)}`;
    g[grupo(k)].push(t);
  }
  const out = Object.entries(g).filter(([, v]) => v.length).map(([grupo, items]) => ({ grupo, items }));
  if (verduras.size) out.push({ grupo: "Verduras", items: [...verduras] });
  return out;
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


// ---------- Contador de calorías ----------
/** Calorías de un plato del menú con sus cantidades (4 kcal por g de proteína y carbohidrato, 9 por g de grasa). */
export function kcalPlato(pl: Plato, po: Porcion): number {
  let k = 0;
  for (const c of cantidades(pl, po)) {
    const a = ALI[c.k], por = a.u === "g" || a.u === "ml" ? 100 : 1;
    k += ((a.P * 4 + a.C * 4 + a.G * 9) * c.q) / por;
  }
  return Math.round(k / 10) * 10 + (pl.v && po.v ? 30 : 0);
}

// Comidas comunes con calorías APROXIMADAS por porción típica (referencia: tablas de composición de alimentos
// del USDA FoodData Central y etiquetas habituales en Argentina). Sirven para orientarse, no son exactas.
export const COMUNES: Registrado[] = [
  { id: "cafeleche", n: "Café con leche (taza)", kcal: 130 },
  { id: "medialuna", n: "Medialuna", kcal: 180 },
  { id: "tostada", n: "Tostada de pan blanco", kcal: 80 },
  { id: "banana", n: "Banana", kcal: 105 },
  { id: "manzana", n: "Manzana", kcal: 95 },
  { id: "huevoduro", n: "Huevo duro", kcal: 75 },
  { id: "yogurbeb", n: "Yogur bebible (vaso)", kcal: 150 },
  { id: "frutossecos", n: "Puñado de frutos secos (30 g)", kcal: 180 },
  { id: "alfajor", n: "Alfajor de chocolate", kcal: 250 },
  { id: "empanada", n: "Empanada de carne", kcal: 280 },
  { id: "pizza", n: "Porción de pizza de muzzarella", kcal: 280 },
  { id: "milanesa", n: "Milanesa al horno (mediana)", kcal: 300 },
  { id: "fideos", n: "Plato de fideos con salsa", kcal: 450 },
  { id: "hamburguesa", n: "Hamburguesa con pan", kcal: 500 },
  { id: "asado", n: "Porción de asado (200 g)", kcal: 580 },
  { id: "gaseosa", n: "Gaseosa común (lata)", kcal: 140 },
  { id: "cerveza", n: "Cerveza (lata grande)", kcal: 200 },
  { id: "vino", n: "Copa de vino", kcal: 125 },
];
