import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { hoyISO } from "./fechas";
import { planGuardado, planRemoto } from "./plan";
import { generarPlan, type Perfil } from "./generar";
import { EJERCICIOS } from "../data/ejercicios";
import { kgInicial } from "./progresion";
import { COMIDA_VACIA, type Comida } from "./nutricion";
import type { Datos, Plan, Sesion } from "./tipos";

const K = "remate.datos.v1";
const VACIO: Datos = { pesos: {}, registro: [], inicio: null, sesion: null, fuente: null, perfil: null, planPropio: null };

type Ctx = {
  listo: boolean; plan: Plan | null; datos: Datos; planNuevo: boolean; cerrarAviso: () => void;
  sesionDe: (dia: string) => Sesion;
  editarSesion: (dia: string, fn: (s: Sesion) => Sesion) => void;
  ponerPeso: (eid: string, kg: number) => void;
  terminar: (dia: string) => void;
  semana: () => number;
  diaSugerido: () => string;
  borrarTodo: () => void;
  usarPlanAgustin: () => void;
  crearPlan: (p: Perfil) => void;
  guardarPlan: (p: Plan) => void;
  rearmar: () => void;
  aplicarTest: (refs: NonNullable<Perfil["refs"]>) => void;
  comida: Comida;
  editarComida: (fn: (c: Comida) => Comida) => void;
  editar: (fn: (d: Datos) => Datos) => void;
  exportar: () => string;
  importar: (txt: string) => boolean;
};
const Contexto = createContext<Ctx | null>(null);
export const useApp = () => useContext(Contexto)!;

const nueva = (dia: string): Sesion => ({ fecha: hoyISO(), dia, hechas: {}, mov: [], calma: [], energia: 0, molestias: "" });

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [planBase, setPlan] = useState<Plan | null>(null);
  const planBaseRef = useRef<Plan | null>(null);
  planBaseRef.current = planBase;
  const [datos, setDatos] = useState<Datos>(VACIO);
  const [listo, setListo] = useState(false);
  const [planNuevo, setPlanNuevo] = useState(false);
  const cargado = useRef(false);

  useEffect(() => {
    (async () => {
      const p = await planGuardado();
      setPlan(p);
      try {
        const g = JSON.parse((await AsyncStorage.getItem(K)) || "null");
        if (g) {
          const d = { ...VACIO, ...g };
          // Quien ya usaba la app antes de la bienvenida tenía la rutina de pádel.
          if (!d.fuente && (d.registro.length || Object.keys(d.pesos).length)) d.fuente = "agustin";
          setDatos(d);
        }
      } catch {}
      cargado.current = true;
      setListo(true);
      const r = await planRemoto(p);
      if (r) { setPlan(r); setPlanNuevo(true); }
    })();
  }, []);

  useEffect(() => {
    if (!cargado.current) return;
    const t = setTimeout(() => AsyncStorage.setItem(K, JSON.stringify(datos)).catch(() => {}), 300);
    return () => clearTimeout(t);
  }, [datos]);

  const plan = datos.fuente === "propia" ? datos.planPropio || null : datos.fuente === "agustin" ? planBase : null;

  const sesionDe = useCallback((dia: string) => {
    const s = datos.sesion;
    return s && s.fecha === hoyISO() && s.dia === dia ? s : nueva(dia);
  }, [datos.sesion]);

  const editarSesion = useCallback((dia: string, fn: (s: Sesion) => Sesion) => {
    setDatos((d) => {
      const s = d.sesion && d.sesion.fecha === hoyISO() && d.sesion.dia === dia ? d.sesion : nueva(dia);
      return { ...d, sesion: fn(s), inicio: d.inicio || hoyISO() };
    });
  }, []);

  const ponerPeso = useCallback((eid: string, kg: number) => {
    setDatos((d) => {
      const h = (d.pesos[eid] || []).filter((x) => x.fecha !== hoyISO());
      return { ...d, pesos: { ...d.pesos, [eid]: [...h, { fecha: hoyISO(), kg }].slice(-120) } };
    });
  }, []);

  const terminar = useCallback((dia: string) => {
    setDatos((d) => {
      const s = d.sesion && d.sesion.fecha === hoyISO() && d.sesion.dia === dia ? d.sesion : nueva(dia);
      const series = Object.values(s.hechas).reduce((a, h) => a + h.filter(Boolean).length, 0);
      let volumen = 0;
      for (const [eid, h] of Object.entries(s.hechas)) {
        const kg = (d.pesos[eid] || []).find((x) => x.fecha === hoyISO())?.kg || 0;
        volumen += kg * h.filter(Boolean).length;
      }
      // Marca si completó todas las series con el peso de hoy (para sugerir el próximo).
      const plan = d.fuente === "propia" ? d.planPropio : planBaseRef.current;
      const pesos = { ...d.pesos };
      for (const ej of plan?.dias.find((x) => x.id === dia)?.ejercicios || []) {
        const h = pesos[ej.id]; const hoy = h?.find((x) => x.fecha === hoyISO());
        if (h && hoy) pesos[ej.id] = h.map((x) => x === hoy ? { ...x, completas: (s.hechas[ej.id] || []).filter(Boolean).length >= ej.series } : x);
      }
      const reg = [...d.registro.filter((r) => r.fecha !== hoyISO()),
        { fecha: hoyISO(), dia, energia: s.energia, molestias: s.molestias, series, volumen }].slice(-400);
      return { ...d, pesos, registro: reg };
    });
  }, []);

  const semana = useCallback(() => {
    if (!datos.inicio || !plan) return 1;
    const dias = Math.round((new Date(hoyISO() + "T12:00").getTime() - new Date(datos.inicio + "T12:00").getTime()) / 864e5);
    return Math.min(plan.semanas, Math.floor(dias / 7) + 1);
  }, [datos.inicio, plan]);

  const diaSugerido = useCallback(() => {
    if (!plan) return "";
    if (datos.sesion && datos.sesion.fecha === hoyISO()) return datos.sesion.dia;
    const wd = new Date().getDay();
    for (let i = 0; i < 7; i++) {
      const d = plan.dias.find((x) => x.diasSemana.includes((wd + i) % 7));
      if (d) return d.id;
    }
    return plan.dias[0].id;
  }, [plan, datos.sesion]);

  const borrarTodo = useCallback(() => setDatos(VACIO), []);
  const usarPlanAgustin = useCallback(() => setDatos((d) => ({ ...d, fuente: "agustin", sesion: null })), []);
  const crearPlan = useCallback((p: Perfil) => setDatos((d) => ({ ...d, fuente: "propia", perfil: p, planPropio: generarPlan(p), sesion: null, inicio: null })), []);
  const guardarPlan = useCallback((p: Plan) => setDatos((d) => ({ ...d, fuente: "propia", planPropio: { ...p, actualizado: hoyISO() } })), []);
  const aplicarTest = useCallback((refs: NonNullable<Perfil["refs"]>) => setDatos((d) => {
    if (!d.perfil || !d.planPropio) return d;
    const perfil = { ...d.perfil, refs: { ...(d.perfil.refs || {}), ...refs } };
    const dias = d.planPropio.dias.map((dia) => ({ ...dia, ejercicios: dia.ejercicios.map((ej) => {
      const lib = EJERCICIOS.find((x) => x.id === ej.id);
      const kg = lib ? kgInicial(lib, perfil, ej.reps) : null;
      return kg ? { ...ej, inicioKg: kg } : ej;
    }) }));
    return { ...d, perfil, planPropio: { ...d.planPropio, dias } };
  }), []);
  const editarComida = useCallback((fn: (c: Comida) => Comida) => setDatos((d) => ({ ...d, comida: fn(d.comida || COMIDA_VACIA) })), []);
  const editar = useCallback((fn: (d: Datos) => Datos) => setDatos((d) => fn(d)), []);
  const rearmar = useCallback(() => setDatos((d) => ({ ...d, fuente: null, sesion: null })), []);
  const exportar = useCallback(() => JSON.stringify({ app: "plena", version: 1, fecha: hoyISO(), datos }), [datos]);
  const importar = useCallback((txt: string) => {
    try {
      const j = JSON.parse(txt);
      if ((j?.app !== "remate" && j?.app !== "plena") || !j.datos || !Array.isArray(j.datos.registro)) return false;
      setDatos({ ...VACIO, ...j.datos });
      return true;
    } catch { return false; }
  }, []);

  const v = useMemo(() => ({ listo, plan, datos, planNuevo, cerrarAviso: () => setPlanNuevo(false),
    sesionDe, editarSesion, ponerPeso, terminar, semana, diaSugerido, borrarTodo, usarPlanAgustin, crearPlan, guardarPlan, rearmar, aplicarTest, comida: datos.comida || COMIDA_VACIA, editarComida, editar, exportar, importar }),
    [listo, plan, datos, planNuevo, sesionDe, editarSesion, ponerPeso, terminar, semana, diaSugerido, borrarTodo, usarPlanAgustin, crearPlan, guardarPlan, rearmar, aplicarTest, editarComida, editar, exportar, importar]);
  return <Contexto.Provider value={v}>{children}</Contexto.Provider>;
}
