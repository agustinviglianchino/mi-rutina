// "Revisá tu técnica": cuenta repeticiones y avisa errores comunes a partir de los puntos del cuerpo
// que detecta la cámara (MediaPipe Pose: 33 puntos, x/y de 0 a 1). Todo corre en el celu.
import { EJERCICIOS } from "../data/ejercicios";

export type Punto = { x: number; y: number; visibility?: number };
export type Modo = "rodilla" | "cadera" | "flexion" | "press" | "plancha";
export type Aviso = { texto: string; ok: boolean };

const MODO_ID: Record<string, Modo> = { flexiones: "flexion", plancha: "plancha" };
const MODO_PATRON: Partial<Record<string, Modo>> = { sentadilla: "rodilla", unilateral: "rodilla", bisagra: "cadera", empuje_v: "press" };

export function modoDe(id: string): Modo | null {
  if (MODO_ID[id]) return MODO_ID[id];
  const e = EJERCICIOS.find((x) => x.id === id);
  if (!e || e.tiempo) return null;
  return MODO_PATRON[e.patron] || null;
}
export const EJERCICIOS_CON_CAMARA = EJERCICIOS.filter((e) => modoDe(e.id));

export const COMO_PONERSE: Record<Modo, string> = {
  rodilla: "Apoyá el celu de costado a tu cuerpo, a 2 o 3 metros, que se vea de la cabeza a los pies.",
  cadera: "Apoyá el celu de costado a tu cuerpo, a 2 o 3 metros, que se vea de la cabeza a los pies.",
  flexion: "Poné el celu en el piso, de costado a tu cuerpo, a unos 2 metros.",
  press: "Poné el celu de frente o de costado, que se vean tus brazos completos estirados arriba.",
  plancha: "Poné el celu en el piso, de costado a tu cuerpo, a unos 2 metros.",
};

/** Ángulo en b (grados) formado por a-b-c. */
export function angulo(a: Punto, b: Punto, c: Punto) {
  const r = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
  let g = Math.abs((r * 180) / Math.PI);
  if (g > 180) g = 360 - g;
  return g;
}
/** Inclinación del tronco respecto de la vertical (0 = parado derecho). */
const inclinacion = (hombro: Punto, cadera: Punto) => Math.abs((Math.atan2(hombro.x - cadera.x, cadera.y - hombro.y) * 180) / Math.PI);

/** Toma el lado del cuerpo que mejor se ve (izquierdo o derecho). */
function lado(l: Punto[]) {
  const v = (i: number) => l[i]?.visibility ?? 0;
  const izq = v(11) + v(23) + v(25) + v(27) + v(13) + v(15);
  const der = v(12) + v(24) + v(26) + v(28) + v(14) + v(16);
  const [h, c, k, t, co, mu] = izq >= der ? [11, 23, 25, 27, 13, 15] : [12, 24, 26, 28, 14, 16];
  const ok = (i: number) => (l[i]?.visibility ?? 0) > 0.5;
  return { hombro: l[h], cadera: l[c], rodilla: l[k], tobillo: l[t], codo: l[co], muneca: l[mu], visibles: (ids: number[]) => ids.every((i) => ok(i)), ids: { h, c, k, t, co, mu } };
}

/** Lleva la cuenta de repeticiones y del peor momento de cada una. */
export class Entrenador {
  reps = 0;
  private abajo = false;
  private minA = 999; private maxA = 0; private extra = 0; private extra2 = 999;
  private ultimo: Aviso = { texto: "", ok: true };
  private inicioPlancha = 0; segundos = 0;
  constructor(public modo: Modo) {}

  /** Analiza un cuadro. Devuelve un aviso nuevo cuando corresponde (para mostrar y decir en voz alta). */
  analizar(l: Punto[] | undefined, ahora: number): Aviso | null {
    if (!l || l.length < 29) return this.cambia({ texto: "No te veo: alejate un poco de la cámara.", ok: false });
    const s = lado(l);
    const { h, c, k, t, co, mu } = s.ids;
    const necesita = this.modo === "rodilla" || this.modo === "cadera" ? [h, c, k, t] : this.modo === "press" ? [h, co, mu] : [h, c, t];
    if (!s.visibles(necesita)) return this.cambia({ texto: "Que se vea todo tu cuerpo de costado.", ok: false });

    if (this.modo === "plancha") {
      const linea = angulo(s.hombro, s.cadera, s.tobillo);
      // Del lado de la cámara, la cadera "caída" queda más abajo (y mayor) que la recta hombro-tobillo.
      const yRecta = s.hombro.y + (s.tobillo.y - s.hombro.y) * ((s.cadera.x - s.hombro.x) / ((s.tobillo.x - s.hombro.x) || 1e-6));
      if (linea > 165) {
        if (!this.inicioPlancha) this.inicioPlancha = ahora;
        this.segundos = Math.floor((ahora - this.inicioPlancha) / 1000);
        return this.cambia({ texto: "¡Bien alineado! Seguí así.", ok: true });
      }
      this.inicioPlancha = 0;
      return this.cambia({ texto: s.cadera.y > yRecta ? "Se te cae la cadera: apretá abdomen y glúteos." : "Bajá un poco la cadera, en línea con hombros y pies.", ok: false });
    }

    // Ángulo principal de cada ejercicio y cuándo cuenta como "abajo" y "arriba".
    const [a, bajo, alto] =
      this.modo === "rodilla" ? [angulo(s.cadera, s.rodilla, s.tobillo), 120, 155] :
      this.modo === "cadera" ? [angulo(s.hombro, s.cadera, s.rodilla), 125, 160] :
      [angulo(s.hombro, s.codo, s.muneca), 100, 150];
    if (this.modo === "flexion" && !s.visibles([co, mu])) return this.cambia({ texto: "Que se vean tus brazos de costado.", ok: false });

    this.minA = Math.min(this.minA, a); this.maxA = Math.max(this.maxA, a);
    if (this.modo === "rodilla") this.extra = Math.max(this.extra, inclinacion(s.hombro, s.cadera));
    if (this.modo === "cadera") this.extra2 = Math.min(this.extra2, angulo(s.cadera, s.rodilla, s.tobillo));
    if (this.modo === "flexion") this.extra2 = Math.min(this.extra2, angulo(s.hombro, s.cadera, s.tobillo));

    if (!this.abajo && a < bajo) this.abajo = true;
    if (this.abajo && a > alto) {
      this.abajo = false; this.reps += 1;
      const aviso = this.evaluar();
      this.minA = 999; this.maxA = 0; this.extra = 0; this.extra2 = 999;
      return this.cambia(aviso, true);
    }
    if (this.reps === 0 && !this.abajo && !this.ultimo.texto) return this.cambia({ texto: "Te veo. Arrancá cuando quieras.", ok: true });
    return null;
  }

  private evaluar(): Aviso {
    const n = `Rep ${this.reps}: `;
    if (this.modo === "rodilla") {
      if (this.minA > 105) return { texto: n + "bajá un poco más, que el muslo llegue casi a paralelo.", ok: false };
      if (this.extra > 50) return { texto: n + "pecho más arriba, no te tires tanto para adelante.", ok: false };
      return { texto: n + "¡buena profundidad!", ok: true };
    }
    if (this.modo === "cadera") {
      if (this.extra2 < 125) return { texto: n + "doblás mucho las rodillas: llevá la cadera hacia atrás.", ok: false };
      if (this.minA > 110) return { texto: n + "inclinate un poco más, con la espalda recta.", ok: false };
      return { texto: n + "¡buena bisagra!", ok: true };
    }
    if (this.modo === "flexion") {
      if (this.extra2 < 155) return { texto: n + "mantené el cuerpo recto, sin aflojar la cadera.", ok: false };
      if (this.minA > 95) return { texto: n + "bajá más el pecho.", ok: false };
      return { texto: n + "¡buena flexión!", ok: true };
    }
    if (this.maxA < 160) return { texto: n + "estirá bien los brazos arriba.", ok: false };
    if (this.minA > 95) return { texto: n + "bajá las mancuernas hasta la altura de los hombros.", ok: false };
    return { texto: n + "¡bien completa!", ok: true };
  }

  private cambia(a: Aviso, siempre = false): Aviso | null {
    if (!siempre && a.texto === this.ultimo.texto) return null;
    this.ultimo = a;
    return a;
  }
}

// Líneas del esqueleto para dibujar arriba del video.
export const HUESOS: [number, number][] = [
  [11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28], [27, 31], [28, 32],
];
