// La app llama acá para pasarse a Pro o para revisar si el pago ya entró.
//   { accion: "suscribir", email_mp, volver }  → link de pago de Mercado Pago
//   { accion: "verificar" }                    → estado actual
import { CORS, MP, PRECIO, estadoDe, guardarSuscripcion, json, leerPreapproval, leerSuscripcion, usuario } from "../_comun.ts";

const VOLVER_OK = /^https:\/\/plenafit\.com\.ar\/(app|prueba)\//;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const u = await usuario(req);
    if (!u) return json({ error: "sin_sesion" }, 401);
    const b = await req.json().catch(() => ({}));

    if (b.accion === "verificar") {
      const s = await leerSuscripcion(u.id);
      if (s?.mp_preapproval_id && MP) {
        const p = await leerPreapproval(s.mp_preapproval_id);
        if (p.external_reference === u.id) {
          const estado = estadoDe(p.status);
          if (estado !== s.estado) await guardarSuscripcion({ user_id: u.id, estado });
          return json({ estado, precio: PRECIO });
        }
      }
      return json({ estado: s?.estado || "ninguna", precio: PRECIO });
    }

    if (b.accion === "suscribir") {
      if (!MP) return json({ error: "falta_mp" }, 500);
      const email = String(b.email_mp || u.email).trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: "mail_invalido" }, 400);
      const volver = VOLVER_OK.test(String(b.volver || "")) ? String(b.volver) : "https://plenafit.com.ar/app/pro";
      const r = await fetch("https://api.mercadopago.com/preapproval", {
        method: "POST",
        headers: { Authorization: `Bearer ${MP}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          reason: "PLENA FIT Pro",
          external_reference: u.id,
          payer_email: email,
          back_url: volver,
          status: "pending",
          auto_recurring: { frequency: 1, frequency_type: "months", transaction_amount: PRECIO, currency_id: "ARS" },
        }),
      });
      const p = await r.json();
      if (!r.ok || !p.init_point) return json({ error: "mp", detalle: p?.message || r.status }, 502);
      await guardarSuscripcion({ user_id: u.id, estado: "pendiente", mp_preapproval_id: p.id, mp_email: email });
      return json({ link: p.init_point });
    }
    return json({ error: "accion" }, 400);
  } catch (e) {
    return json({ error: "interno", detalle: String((e as Error)?.message || e) }, 500);
  }
});
