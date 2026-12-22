// "Compartí tu rutina": arma una imagen 1080×1920 para historias (solo web) y la comparte o la descarga.
import type { Plan } from "./tipos";
import { contar } from "./contar";

const LINK = "plenafit.com.ar";
const NAR = "#B8FF3B"; // verde lima de Plena (nunca naranja)

function lineas(ctx: CanvasRenderingContext2D, txt: string, max: number) {
  const out: string[] = []; let l = "";
  for (const p of txt.split(" ")) { const t = l ? l + " " + p : p; if (ctx.measureText(t).width > max && l) { out.push(l); l = p; } else l = t; }
  if (l) out.push(l); return out;
}

export async function imagenRutina(plan: Plan, nombre?: string): Promise<Blob | null> {
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1920;
  const x = c.getContext("2d"); if (!x) return null;
  const g = x.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, "#16200c"); g.addColorStop(0.45, "#0E0E10"); g.addColorStop(1, "#0E0E10");
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  x.fillStyle = NAR; x.beginPath(); x.arc(980, 120, 320, 0, Math.PI * 2); x.globalAlpha = 0.18; x.fill(); x.globalAlpha = 1;
  const F = "system-ui, -apple-system, Segoe UI, Roboto, sans-serif";
  x.fillStyle = NAR; x.font = `900 44px ${F}`; x.fillText("PLENA FIT", 80, 230);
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
  x.fillStyle = "#0E0E10"; x.font = `900 50px ${F}`; x.textAlign = "center"; x.fillText("Armá la tuya gratis 👇", 540, 1675);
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


/** Tarjeta de logro para historias: racha, entrenamientos o una medalla. */
export async function imagenLogro(o: { grande: string; titulo: string; sub: string; emoji: string; nombre?: string }): Promise<Blob | null> {
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1920;
  const x = c.getContext("2d"); if (!x) return null;
  const F = "system-ui, -apple-system, Segoe UI, Roboto, sans-serif";
  const g = x.createRadialGradient(540, 760, 60, 540, 760, 900); g.addColorStop(0, "#2a3d12"); g.addColorStop(0.55, "#0E0E10");
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  // rayos
  x.save(); x.translate(540, 760); x.globalAlpha = 0.07; x.fillStyle = NAR;
  for (let i = 0; i < 18; i++) { x.rotate(Math.PI / 9); x.beginPath(); x.moveTo(0, 0); x.lineTo(-70, -1100); x.lineTo(70, -1100); x.fill(); }
  x.restore();
  x.textAlign = "center";
  x.fillStyle = NAR; x.font = `900 46px ${F}`; x.fillText("PLENA FIT", 540, 220);
  if (o.nombre) { x.fillStyle = "#A1A1AA"; x.font = `600 40px ${F}`; x.fillText(o.nombre, 540, 290); }
  x.font = `200px ${F}`; x.fillText(o.emoji, 540, 600);
  x.fillStyle = NAR; x.font = `900 300px ${F}`; x.fillText(o.grande, 540, 930);
  x.fillStyle = "#F4F1EC"; x.font = `900 84px ${F}`;
  let y = 1070; for (const l of lineas(x, o.titulo.toUpperCase(), 940)) { x.fillText(l, 540, y); y += 92; }
  x.fillStyle = "#A1A1AA"; x.font = `500 42px ${F}`;
  for (const l of lineas(x, o.sub, 900)) { x.fillText(l, 540, y + 20); y += 54; }
  x.fillStyle = NAR; x.beginPath(); (x as any).roundRect ? (x as any).roundRect(110, 1600, 860, 170, 40) : x.rect(110, 1600, 860, 170); x.fill();
  x.fillStyle = "#0E0E10"; x.font = `900 48px ${F}`; x.fillText("Entrená conmigo 👇", 540, 1672);
  x.font = `700 38px ${F}`; x.fillText(LINK, 540, 1730);
  return await new Promise((r) => c.toBlob((b) => r(b), "image/png"));
}

export async function compartirLogro(o: Parameters<typeof imagenLogro>[0]): Promise<string> {
  const b = await imagenLogro(o);
  if (!b) return "No se pudo armar la imagen.";
  contar("compartir-logro");
  const file = new File([b], "mi-logro-plena.png", { type: "image/png" });
  const nav: any = navigator;
  if (nav.canShare && nav.canShare({ files: [file] })) {
    try { await nav.share({ files: [file], text: `Entreno con Plena Fit: https://${LINK}` }); return ""; } catch { return ""; }
  }
  const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = file.name; a.click();
  return "Imagen descargada: subila a tu historia.";
}
