// Estado de PLENA FIT Pro para toda la app: prueba gratis, cuenta, suscripción y respaldo.
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { router } from "expo-router";
import { AppState } from "react-native";
import { diasDePrueba } from "./config";
import { bajarRespaldo, proGuardado, sesionDesdeLink, salir as cerrarSesion, sesionActual, subirRespaldo, verificarPro, type EstadoPro, type Sesion } from "./pro";
import { leerRutina, vincular } from "./rutinaLink";
import { useApp } from "./store";

const KP = "plena.primerUso.v1";
type Ctx = {
  listo: boolean; sesion: Sesion | null; estado: EstadoPro; diasPrueba: number; totalPrueba: number; bloqueado: boolean; avisoLink: string; avisoProfe: string;
  entro: (s: Sesion) => Promise<void>; revisar: () => Promise<EstadoPro>; salir: () => Promise<void>;
};
const Contexto = createContext<Ctx | null>(null);
export const usePro = () => useContext(Contexto)!;

export function ProProvider({ children }: { children: React.ReactNode }) {
  const app = useApp();
  const [listo, setListo] = useState(false);
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [estado, setEstado] = useState<EstadoPro>("ninguna");
  const [primer, setPrimer] = useState<number>(Date.now());
  const [avisoLink, setAvisoLink] = useState("");

  const revisar = useCallback(async () => {
    const s = await sesionActual();
    setSesion(s);
    if (!s) { setEstado("ninguna"); return "ninguna" as EstadoPro; }
    try { const e = await verificarPro(s); setEstado(e); return e; } catch { return estado; }
  }, [estado]);

  useEffect(() => {
    (async () => {
      let p = Number(await AsyncStorage.getItem(KP));
      if (!p) { p = Date.now(); await AsyncStorage.setItem(KP, String(p)); }
      setPrimer(p);
      const l = await sesionDesdeLink().catch(() => "error" as const);
      if (l === "error") setAvisoLink("El link venció o ya se usó. Pedí uno nuevo.");
      else if (l) { setAvisoLink("¡Listo! Ya entraste con " + l.email + "."); entroRef.current?.(l);
        if (typeof sessionStorage !== "undefined" && sessionStorage.getItem("plena.nuevaClave")) { sessionStorage.removeItem("plena.nuevaClave"); setTimeout(() => router.push("/cuenta?nueva=1"), 300); } }
      setSesion(await sesionActual());
      setEstado(await proGuardado());
      setListo(true);
      revisar();
    })();
    // Al volver a la app (por ejemplo, después de pagar) revisamos de nuevo.
    const sub = AppState.addEventListener("change", (s) => { if (s === "active") revisar(); });
    return () => sub.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const entroRef = useRef<((s: Sesion) => Promise<void>) | null>(null);
  const entro = useCallback(async (s: Sesion) => {
    setSesion(s);
    try {
      const r = await bajarRespaldo(s);
      if (r && !app.datos.registro.length && !Object.keys(app.datos.pesos).length) app.importar(JSON.stringify({ app: "plena", datos: r }));
    } catch {}
    try { setEstado(await verificarPro(s)); } catch {}
  }, [app]);

  entroRef.current = entro;

  // Respaldo automático de los datos en la cuenta (cada cambio, con 10 s de espera).
  const ultimo = useRef("");
  useEffect(() => {
    if (!sesion || !app.listo) return; // con cualquier cuenta (gratis o Pro), los datos quedan guardados
    const txt = JSON.stringify(app.datos);
    if (txt === ultimo.current) return;
    const t = setTimeout(() => { ultimo.current = txt; subirRespaldo(sesion, app.datos).catch(() => {}); }, 10_000);
    return () => clearTimeout(t);
  }, [app.datos, app.listo, sesion, estado]);

  // Alumno de un profe: lo anotamos con su cuenta y le bajamos la rutina cuando el profe la cambia.
  const KMP = "plena.miProfe.v1";
  const [avisoProfe, setAvisoProfe] = useState("");
  useEffect(() => {
    if (!app.listo) return;
    (async () => {
      let mp: { codigo: string; actualizada: string; vinculado: boolean } | null = null;
      try { mp = JSON.parse((await AsyncStorage.getItem(KMP)) || "null"); } catch {}
      if (!mp) return;
      if (sesion && !mp.vinculado && (await vincular(mp.codigo, sesion.access).catch(() => false))) {
        mp = { ...mp, vinculado: true }; await AsyncStorage.setItem(KMP, JSON.stringify(mp));
      }
      if (!app.plan?.profe) return; // si después se armó otra rutina, no se la pisamos
      const r = await leerRutina(mp.codigo).catch(() => null);
      if (r?.actualizada && r.actualizada !== mp.actualizada) {
        app.guardarPlan({ ...r.plan, profe: true, semanas: 52 });
        await AsyncStorage.setItem(KMP, JSON.stringify({ ...mp, actualizada: r.actualizada }));
        setAvisoProfe((r.profe || "Tu profe") + " actualizó tu rutina.");
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [app.listo, sesion?.uid]);

  const salir = useCallback(async () => { await cerrarSesion(); setSesion(null); setEstado("ninguna"); }, []);
  const totalPrueba = diasDePrueba(primer);
  const diasPrueba = Math.max(0, totalPrueba - Math.floor((Date.now() - primer) / 864e5));
  const bloqueado = listo && estado !== "activo" && diasPrueba <= 0;
  const v = useMemo(() => ({ listo, sesion, estado, diasPrueba, totalPrueba, bloqueado, avisoLink, avisoProfe, entro, revisar, salir }), [listo, sesion, estado, diasPrueba, totalPrueba, bloqueado, avisoLink, avisoProfe, entro, revisar, salir]);
  return <Contexto.Provider value={v}>{children}</Contexto.Provider>;
}
