// Fotos de progreso: se guardan SOLO en este celular (IndexedDB del navegador), achicadas. No se suben a ningún lado.
export type Foto = { id: string; fecha: string; img: Blob };
const DB = "plena-fotos", ST = "fotos";
const hay = () => typeof indexedDB !== "undefined";

function abrir(): Promise<IDBDatabase> {
  return new Promise((ok, mal) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(ST, { keyPath: "id" });
    r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error);
  });
}
async function tx<T>(modo: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await abrir();
  return new Promise((ok, mal) => { const r = fn(db.transaction(ST, modo).objectStore(ST)); r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); });
}
export async function listarFotos(): Promise<Foto[]> {
  if (!hay()) return [];
  try { return ((await tx("readonly", (s) => s.getAll())) as Foto[]).sort((a, b) => a.fecha.localeCompare(b.fecha)); } catch { return []; }
}
export const borrarFoto = (id: string) => tx("readwrite", (s) => s.delete(id));

/** Achica la foto a 900 px de alto (JPEG) y la guarda. */
export async function guardarFoto(file: File, fecha: string): Promise<void> {
  const bmp = await createImageBitmap(file);
  const h = Math.min(900, bmp.height), w = Math.round((bmp.width * h) / bmp.height);
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  c.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
  const img: Blob = await new Promise((r) => c.toBlob((b) => r(b!), "image/jpeg", 0.8));
  await tx("readwrite", (s) => s.put({ id: fecha + "-" + Date.now(), fecha, img }));
}

/** Abre el selector de fotos (o la cámara) del celular. */
export function elegirFoto(): Promise<File | null> {
  return new Promise((ok) => {
    // Se agrega a la página (oculto) para que todos los navegadores del celu abran la galería o la cámara.
    const i = document.createElement("input"); i.type = "file"; i.accept = "image/*"; i.style.display = "none";
    document.body.appendChild(i);
    i.onchange = () => { ok(i.files?.[0] || null); i.remove(); };
    i.click();
  });
}
