// "Compartí tu rutina": arma una imagen 1080×1920 para historias (solo web) y la comparte o la descarga.
import type { Plan } from "./tipos";
import { contar } from "./contar";

const LINK = "agustinviglianchino.github.io/mi-rutina";
const NAR = "#FF5A1F";

function lineas(ctx: CanvasRenderingContext2D, txt: string, max: number) {
  const out: string[] = []; let l = "";
  for (const p of txt.split(" ")) { const t = l ? l + " " + p : p; if (ctx.measureText(t).width > max && l) { out.push(l); l = p; } else l = t; }
  if (l) out.push(l); return out;
}

export async function imagenRutina(plan: Plan, nombre?: string): Promise<Blob | null> {
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1920;
  const x = c.getContext("2d"); if (!x) return null;
  const g = x.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, "#1c1210"); g.addColorStop(0.45, "#0E0E10"); g.addColorStop(1, "#0E0E10");
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  x.fillStyle = NAR; x.beginPath(); x.arc(980, 120, 320, 0, Math.PI * 2); x.globalAlpha = 0.18; x.fill(); x.globalAlpha = 1;
  const F = "system-ui, -apple-system, Segoe UI, Roboto, sans-serif";
  x.fillStyle = NAR; x.font = `900 44px ${F}`; x.fillText("PLENA", 80, 230);
  x.fillStyle = "#F4F1EC"; x.font = `900 92px ${F}`;
  let y = 340;
  for (const l of lineas(x, nombre ? `La rutina de ${nombre}` : "Mi rutina", 920)) { x.fillText(l, 80, y); y += 100; }
  x.fillStyle = "#A1A1AA"; x.font = `600 40px ${F}`; x.fillText(`${plan.dias.length} días por semana · ${plan.semanas} semanas`, 80, y + 10); y += 90;
  for (const d of plan.dias.slice(0, 4)) {
    const ejs = d.ejercicios.slice(0, 4).map((e) => e.nombre);
    const alto = 90 + ejs.length * 52;
    x.fillStyle = "#18181B"; x.beginPath(); (x as any).roundRect ? (x as any).roundRect(70, y, 940, alto, 32) : x.rect(70, y, 940, alto); x.fill();
    x.fillStyle = NAR; x.font = `900 46px ${F}`; x.fillText(d.nombre, 110, y + 64);
    x.fillStyle = "#F4F1EC"; x.font = `500 36px ${F}`;
    ejs.forEach((n, i) => x.fillText("• " + (n.length > 38 ? n.slice(0, 37) + "…" : n), 110, y + 118 + i * 52));
    y += alto + 28;
    if (y > 1480) break;
  }
  x.fillStyle = NAR; x.beginPath(); (x as any).roundRect ? (x as any).roundRect(70, 1600, 940, 190, 36) : x.rect(70, 1600, 940, 190); x.fill();
  x.fillStyle = "#fff"; x.font = `900 50px ${F}`; x.textAlign = "center"; x.fillText("Armá la tuya gratis 👇", 540, 1675);
  x.font = `700 36px ${F}`; x.fillText(LINK, 540, 1735);
  x.fillStyle = "#A1A1AA"; x.font = `600 32px ${F}`; x.fillText("App hecha con IA por @agustinviglianchino", 540, 1850);
  return await new Promise((r) => c.toBlob((b) => r(b), "image/png"));
}

/** Devuelve un mensaje para mostrar ("" si salió bien por el menú de compartir). */
export async function compartirRutina(plan: Plan, nombre?: string): Promise<string> {
  const b = await imagenRutina(plan, nombre);
  if (!b) return "No se pudo armar la imagen.";
  contar("compartir-rutina");
  const file = new File([b], "mi-rutina-plena.png", { type: "image/png" });
  const nav: any = navigator;
  if (nav.canShare && nav.canShare({ files: [file] })) {
    try { await nav.share({ files: [file], text: `Mi rutina en Plena. Armá la tuya gratis: https://${LINK}` }); return ""; } catch { return ""; }
  }
  const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = file.name; a.click();
  return "Imagen descargada: subila a tu historia y etiquetá a @agustinviglianchino.";
}
