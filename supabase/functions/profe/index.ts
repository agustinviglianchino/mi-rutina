// Panel del profe (con sesión). Acciones:
//   yo                       → { profe: { nombre } | null }
//   activar { nombre }       → { ok }
//   alumnos                  → { alumnos: [{ id, nombre, codigo, vinculado, rutina, ultimo, semana, total }] }
//   nuevo { nombre }         → { id, codigo }
//   rutina { id, plan }      → { ok }   (al alumno le llega sola la próxima vez que abre la app)
//   detalle { id }           → { alumno, rutina, registro, pesos }
//   borrar { id }            → { ok }
import { CORS, URL, db, json, usuario } from "../_comun.ts";
import { codigoNuevo, limpiar, txt } from "../_rutina.ts";

const get = async (q: string) => { const r = await fetch(`${URL}/rest/v1/${q}`, { headers: db }); if (!r.ok) throw new Error("db " + r.status + " " + (await r.text())); return (await r.json()) as any[]; };
const lunes = () => { const d = new Date(Date.now() - 3 * 3600e3); const w = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - w); return d.toISOString().slice(0, 10); };
const uuid = (v: unknown) => { const s = String(v || ""); return /^[0-9a-f-]{36}$/i.test(s) ? s : ""; };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const u = await usuario(req);
    if (!u) return json({ error: "sin_sesion" }, 401);
    const b = await req.json().catch(() => ({}));
    const yo = (await get(`profes?user_id=eq.${u.id}&select=nombre`))[0] || null;

    if (b.accion === "yo") return json({ profe: yo });
    if (b.accion === "activar") {
      const nombre = txt(b.nombre, 40).trim();
      if (!nombre) return json({ error: "falta_nombre" }, 400);
      const r = await fetch(`${URL}/rest/v1/profes?on_conflict=user_id`, { method: "POST", headers: { ...db, Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify({ user_id: u.id, nombre }) });
      if (!r.ok) throw new Error("db " + r.status + " " + (await r.text()));
      return json({ ok: true });
    }
    if (!yo) return json({ error: "no_es_profe" }, 403);
    const mio = async (id: unknown) => { const i = uuid(id); return i ? (await get(`alumnos_profe?id=eq.${i}&profe_id=eq.${u.id}&select=*`))[0] || null : null; };

    if (b.accion === "alumnos") {
      const als = await get(`alumnos_profe?profe_id=eq.${u.id}&select=id,nombre,codigo,alumno_id,rutina_actualizada,creado&order=creado.desc`);
      const ids = als.map((a) => a.alumno_id).filter(Boolean);
      const resp = ids.length ? await get(`respaldos?user_id=in.(${ids.join(",")})&select=user_id,datos`) : [];
      const desde = lunes();
      return json({ alumnos: als.map((a) => {
        const reg: any[] = resp.find((r) => r.user_id === a.alumno_id)?.datos?.registro || [];
        const fechas = reg.map((x) => String(x.fecha || "")).sort();
        return { id: a.id, nombre: a.nombre, codigo: a.codigo, vinculado: !!a.alumno_id, rutina: !!a.rutina_actualizada,
          ultimo: fechas[fechas.length - 1] || null, semana: fechas.filter((f) => f >= desde).length, total: fechas.length };
      }) });
    }
    if (b.accion === "nuevo") {
      const nombre = txt(b.nombre, 40).trim();
      if (!nombre) return json({ error: "falta_nombre" }, 400);
      for (let i = 0; i < 4; i++) {
        const codigo = codigoNuevo();
        const r = await fetch(`${URL}/rest/v1/alumnos_profe`, { method: "POST", headers: { ...db, Prefer: "return=representation" }, body: JSON.stringify({ profe_id: u.id, nombre, codigo }) });
        if (r.ok) return json({ id: ((await r.json()) as any[])[0].id, codigo });
        if (r.status !== 409) throw new Error("db " + r.status + " " + (await r.text()));
      }
      return json({ error: "reintentar" }, 500);
    }
    if (b.accion === "rutina") {
      const a = await mio(b.id);
      if (!a) return json({ error: "no_existe" }, 404);
      if (JSON.stringify(b.plan || {}).length > 80000) return json({ error: "muy_grande" }, 400);
      const plan = limpiar(b.plan);
      if (!plan.dias.some((d: any) => d.ejercicios.length)) return json({ error: "vacia" }, 400);
      const r = await fetch(`${URL}/rest/v1/alumnos_profe?id=eq.${a.id}`, { method: "PATCH", headers: db, body: JSON.stringify({ rutina: plan, rutina_actualizada: new Date().toISOString() }) });
      if (!r.ok) throw new Error("db " + r.status);
      return json({ ok: true, codigo: a.codigo });
    }
    if (b.accion === "detalle") {
      const a = await mio(b.id);
      if (!a) return json({ error: "no_existe" }, 404);
      const d = a.alumno_id ? (await get(`respaldos?user_id=eq.${a.alumno_id}&select=datos`))[0]?.datos : null;
      const registro = ((d?.registro || []) as any[]).slice(-30).reverse().map((x) => ({ fecha: x.fecha, dia: x.dia, energia: x.energia, molestias: txt(x.molestias, 200), series: x.series, volumen: x.volumen }));
      const pesos: Record<string, { fecha: string; kg: number }[]> = {};
      for (const [k, v] of Object.entries(d?.pesos || {})) pesos[k] = ((v as any[]) || []).slice(-8).map((x) => ({ fecha: x.fecha, kg: x.kg }));
      return json({ alumno: { id: a.id, nombre: a.nombre, codigo: a.codigo, vinculado: !!a.alumno_id }, rutina: a.rutina, registro, pesos });
    }
    if (b.accion === "borrar") {
      const a = await mio(b.id);
      if (!a) return json({ error: "no_existe" }, 404);
      await fetch(`${URL}/rest/v1/alumnos_profe?id=eq.${a.id}`, { method: "DELETE", headers: db });
      return json({ ok: true });
    }
    return json({ error: "accion" }, 400);
  } catch (e) {
    console.error("profe", String((e as Error).message || e));
    return json({ error: "error" }, 500);
  }
});
