// Mercado Pago avisa acá cada vez que una suscripción cambia (alta, pago, pausa, baja).
// No le creemos al aviso: con el id volvemos a preguntarle a Mercado Pago el estado real.
import { estadoDe, guardarSuscripcion, leerPreapproval } from "../_comun.ts";

Deno.serve(async (req) => {
  try {
    const q = new URL(req.url).searchParams;
    const b = await req.json().catch(() => ({} as any));
    const tipo = b.type || q.get("type") || q.get("topic") || "";
    const id = b?.data?.id || q.get("data.id") || q.get("id");
    if (id && /preapproval/.test(tipo)) {
      const p = await leerPreapproval(String(id));
      if (p.external_reference) await guardarSuscripcion({ user_id: p.external_reference, estado: estadoDe(p.status), mp_preapproval_id: p.id });
    }
  } catch (e) {
    console.error(e);
  }
  return new Response("ok");
});
