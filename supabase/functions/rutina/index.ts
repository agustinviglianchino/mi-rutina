// Rutinas que un profe le manda a sus alumnos con un link.
//   { accion: "guardar", plan, profe }  → { codigo }
//   { accion: "leer", codigo }          → { plan, profe }
import { CORS, URL, db, json } from "../_comun.ts";

const LETRAS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sin O/0 ni I/1 para que no se confundan
const codigoNuevo = () => Array.from(crypto.getRandomValues(new Uint8Array(7)), (n) => LETRAS[n % LETRAS.length]).join("");
const txt = (v: unknown, max: number) => String(v ?? "").slice(0, max);
const num = (v: unknown, min: number, max: number, def: number) => { const n = Number(v); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def; };

/** Se queda solo con los campos que conoce la app y les pone límites. */
function limpiar(p: any) {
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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const b = await req.json().catch(() => ({}));
    if (b.accion === "guardar") {
      if (JSON.stringify(b.plan || {}).length > 80000) return json({ error: "muy_grande" }, 400);
      const plan = limpiar(b.plan);
      if (!plan.dias.some((d: any) => d.ejercicios.length)) return json({ error: "vacia" }, 400);
      for (let i = 0; i < 4; i++) {
        const codigo = codigoNuevo();
        const r = await fetch(`${URL}/rest/v1/rutinas_compartidas`, {
          method: "POST", headers: { ...db, Prefer: "return=minimal" },
          body: JSON.stringify({ codigo, plan, profe: txt(b.profe, 40) || null }),
        });
        if (r.ok) return json({ codigo });
        if (r.status !== 409) throw new Error("db " + r.status + " " + (await r.text()));
      }
      return json({ error: "reintentar" }, 500);
    }
    if (b.accion === "leer") {
      const codigo = txt(b.codigo, 12).toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (!codigo) return json({ error: "no_existe" }, 404);
      const r = await fetch(`${URL}/rest/v1/rutinas_compartidas?codigo=eq.${codigo}&select=plan,profe,vistas`, { headers: db });
      const fila = ((await r.json()) as any[])[0];
      if (!fila) return json({ error: "no_existe" }, 404);
      fetch(`${URL}/rest/v1/rutinas_compartidas?codigo=eq.${codigo}`, { method: "PATCH", headers: db, body: JSON.stringify({ vistas: (fila.vistas || 0) + 1 }) }).catch(() => {});
      return json({ plan: fila.plan, profe: fila.profe });
    }
    return json({ error: "accion" }, 400);
  } catch (e) {
    const m = String((e as Error).message || e);
    console.error("rutina", m);
    return json({ error: m.startsWith("plan") ? "plan" : "error", detalle: m.slice(0, 160) }, 400);
  }
});
