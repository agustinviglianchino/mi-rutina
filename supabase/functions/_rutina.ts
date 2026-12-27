// Rutinas: código, límites y limpieza (las usan las funciones "rutina" y "profe").
export const LETRAS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sin O/0 ni I/1 para que no se confundan
export const codigoNuevo = () => Array.from(crypto.getRandomValues(new Uint8Array(7)), (n) => LETRAS[n % LETRAS.length]).join("");
export const txt = (v: unknown, max: number) => String(v ?? "").slice(0, max);
export const num = (v: unknown, min: number, max: number, def: number) => { const n = Number(v); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def; };

/** Se queda solo con los campos que conoce la app y les pone límites. */
export function limpiar(p: any) {
  if (!p || !Array.isArray(p.dias) || !p.dias.length) throw new Error("plan");
  const item = (x: any) => ({ nombre: txt(x?.nombre, 60), detalle: txt(x?.detalle, 160), dosis: txt(x?.dosis, 30) });
  return {
    version: 1, nombre: txt(p.nombre, 40) || "Rutina de mi profe", semanas: 52, actualizado: "", profe: true,
    regla: txt(p.regla, 200), consejosSemana: [],
    vueltaCalma: Array.isArray(p.vueltaCalma) ? p.vueltaCalma.slice(0, 8).map(item) : [],
    cuidados: [],
    dias: p.dias.slice(0, 7).map((d: any, i: number) => ({
      id: "d" + (i + 1), nombre: txt(d?.nombre, 40) || "Día " + (i + 1),
      diasSemana: Array.isArray(d?.diasSemana) ? [...new Set(d.diasSemana.map((n: unknown) => num(n, 0, 6, 1)))] : [],
      movilidadMin: txt(d?.movilidadMin, 20), movilidad: Array.isArray(d?.movilidad) ? d.movilidad.slice(0, 8).map(item) : [],
      ejercicios: (Array.isArray(d?.ejercicios) ? d.ejercicios : []).slice(0, 25).map((e: any) => ({
        id: txt(e?.id, 60).replace(/[^a-z0-9-]/gi, "") || "propio", nombre: txt(e?.nombre, 60), series: num(e?.series, 1, 10, 3),
        reps: txt(e?.reps, 20), sugerido: txt(e?.sugerido, 60), descanso: num(e?.descanso, 0, 600, 90), conPeso: !!e?.conPeso,
        etiqueta: null, grupo: null, video: txt(e?.video, 60), como: txt(e?.como, 400),
        inicioKg: e?.inicioKg ? num(e.inicioKg, 0, 500, 0) : null, porMano: !!e?.porMano, carga: e?.carga ? txt(e.carga, 20) : undefined,
      })),
    })),
  };
}

