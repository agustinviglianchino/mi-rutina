// Rutinas que un profe le manda a sus alumnos con un link.
//   { accion: "guardar", plan, profe }  → { codigo }
//   { accion: "leer", codigo }          → { plan, profe, alumno?, actualizada? }  (link suelto o de un alumno del panel)
//   { accion: "vincular", codigo }      → con sesión: el alumno queda anotado con su profe
import { CORS, URL, db, json, usuario } from "../_comun.ts";

import { codigoNuevo, limpiar, txt } from "../_rutina.ts";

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
    if (b.accion === "leer" || b.accion === "vincular") {
      const codigo = txt(b.codigo, 12).toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (!codigo) return json({ error: "no_existe" }, 404);
      // ¿Es un alumno del panel de un profe?
      const ra = await fetch(`${URL}/rest/v1/alumnos_profe?codigo=eq.${codigo}&select=id,nombre,rutina,rutina_actualizada,alumno_id,profes(nombre)`, { headers: db });
      const al = ra.ok ? ((await ra.json()) as any[])[0] : null;
      if (b.accion === "vincular") {
        const u = await usuario(req);
        if (!u) return json({ error: "sin_sesion" }, 401);
        if (!al) return json({ error: "no_existe" }, 404);
        if (al.alumno_id && al.alumno_id !== u.id) return json({ error: "ya_vinculado" }, 409);
        if (!al.alumno_id) await fetch(`${URL}/rest/v1/alumnos_profe?id=eq.${al.id}`, { method: "PATCH", headers: db, body: JSON.stringify({ alumno_id: u.id, vinculado: new Date().toISOString() }) });
        return json({ ok: true });
      }
      if (al) {
        if (!al.rutina) return json({ error: "sin_rutina" }, 404);
        return json({ plan: al.rutina, profe: al.profes?.nombre || null, alumno: al.nombre, actualizada: al.rutina_actualizada, vinculado: !!al.alumno_id });
      }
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
