// Contador de visitas y eventos (GoatCounter, gratis y sin cookies). Solo en la web.
export function contar(evento: string) {
  try {
    const g = (globalThis as any).goatcounter;
    if (g && typeof g.count === "function") g.count({ path: evento, title: evento, event: true });
  } catch {}
}
