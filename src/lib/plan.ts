import AsyncStorage from "@react-native-async-storage/async-storage";
import base from "../data/rutina.json";
import { RUTINA_URL } from "./config";
import type { Plan } from "./tipos";

const K = "remate.plan.v1";
const valido = (p: any): p is Plan =>
  p && typeof p.version === "number" && Array.isArray(p.dias) && p.dias.length > 0 &&
  p.dias.every((d: any) => d.id && Array.isArray(d.ejercicios) && Array.isArray(d.movilidad));

export async function planGuardado(): Promise<Plan> {
  try {
    const g = JSON.parse((await AsyncStorage.getItem(K)) || "null");
    if (valido(g) && g.version >= (base as Plan).version) return g;
  } catch {}
  return base as Plan;
}

/** Baja la rutina de internet. Devuelve la nueva solo si cambió. */
export async function planRemoto(actual: Plan): Promise<Plan | null> {
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 8000);
    const r = await fetch(RUTINA_URL + "?t=" + Date.now(), { signal: ctl.signal });
    clearTimeout(t);
    if (!r.ok) return null;
    const p = await r.json();
    if (!valido(p) || p.version < actual.version) return null;
    if (JSON.stringify(p) === JSON.stringify(actual)) return null;
    await AsyncStorage.setItem(K, JSON.stringify(p));
    return p;
  } catch {
    return null;
  }
}
