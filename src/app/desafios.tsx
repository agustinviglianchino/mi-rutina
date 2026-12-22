// Desafíos de 30 días: elegís uno, cada día te dice qué hacer y lo tildás. Calendario de 30 círculos.
import { router } from "expo-router";
import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Boton, toque } from "../components/ui";
import { DESAFIOS, diaDeHoy } from "../data/desafios";
import { contar } from "../lib/contar";
import { hoyISO } from "../lib/fechas";
import { useApp } from "../lib/store";
import { C, F } from "../lib/tema";

export default function Desafios() {
  const ins = useSafeAreaInsets();
  const app = useApp();
  const estado = app.datos.desafios || {};
  const activos = DESAFIOS.filter((d) => estado[d.id]);
  const [sel, setSel] = useState<string | null>(activos[0]?.id || null);
  const des = DESAFIOS.find((d) => d.id === sel);
  const st = des ? estado[des.id] : undefined;
  const volver = () => (router.canGoBack() ? router.back() : router.replace("/"));

  const empezar = (id: string) => { toque(); contar("desafio-" + id); app.editar((d) => ({ ...d, desafios: { ...(d.desafios || {}), [id]: { inicio: hoyISO(), hechos: [] } } })); setSel(id); };
  const marcar = (id: string, n: number) => { toque(); app.editar((d) => {
    const x = d.desafios?.[id]; if (!x) return d;
    const hechos = x.hechos.includes(n) ? x.hechos.filter((h) => h !== n) : [...x.hechos, n].sort((p, q) => p - q);
    return { ...d, desafios: { ...d.desafios, [id]: { ...x, hechos } } };
  }); };
  const abandonar = (id: string) => { if (typeof confirm === "function" && !confirm("¿Dejar este desafío? Se borra tu avance.")) return;
    app.editar((d) => { const ds = { ...(d.desafios || {}) }; delete ds[id]; return { ...d, desafios: ds }; }); setSel(null); };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: ins.top + 20, paddingBottom: 60, gap: 12, maxWidth: 640, width: "100%", alignSelf: "center" }}>
      <Pressable onPress={des && !st ? () => setSel(null) : volver}><Text style={s.volver}>‹ Volver</Text></Pressable>
      <Text style={s.h1}>Desafíos{"\n"}<Text style={{ color: C.acc }}>de 30 días</Text></Text>

      {!des ? (
        <>
          <Text style={s.p}>Un objetivo, 30 días, un poquito más cada día. Cada 4 días toca descanso.</Text>
          {DESAFIOS.map((d) => {
            const x = estado[d.id];
            return (
              <Pressable key={d.id} onPress={() => { toque(); setSel(d.id); }} style={[s.op, x && { borderColor: C.acc }]}>
                <Text style={{ fontSize: 38 }}>{d.e}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={s.opT}>{d.t}</Text>
                  <Text style={s.p}>{x ? `En curso · ${x.hechos.length} de 30 días` : d.d}</Text>
                </View>
                <Text style={{ color: C.acc, fontFamily: F.fuerte, fontSize: 18 }}>›</Text>
              </Pressable>
            );
          })}
        </>
      ) : !st ? (
        <>
          <Text style={{ fontSize: 60 }}>{des.e}</Text>
          <Text style={s.t}>{des.t}</Text>
          <Text style={s.p}>{des.d} Nivel: {des.nivel}.</Text>
          <View style={s.card}>
            <Text style={s.sub}>Así arranca y así termina</Text>
            {[1, 30].map((n) => <Text key={n} style={s.p}><Text style={{ color: C.ink, fontFamily: F.fuerte }}>Día {n}: </Text>{des.dia(n)!.map((t) => `${t.t}: ${t.n} ${t.u === "seg" ? "segundos" : ""}`.trim()).join(" · ")}</Text>)}
          </View>
          <Boton onPress={() => empezar(des.id)}>Empezar hoy</Boton>
          <Text style={[s.p, { fontSize: 12 }]}>Si algo te duele, pará. Podés partir las repeticiones en varias series durante el día.</Text>
        </>
      ) : (() => {
        const hoy = diaDeHoy(st.inicio), tareas = des.dia(hoy), hecho = st.hechos.includes(hoy);
        return (
          <>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
              <Text style={{ fontSize: 44 }}>{des.e}</Text>
              <View style={{ flex: 1 }}><Text style={s.t}>{des.t}</Text><Text style={s.p}>Día {hoy} de 30 · {st.hechos.length} cumplidos</Text></View>
            </View>
            <View style={[s.card, hecho && { borderColor: C.acc }]}>
              <Text style={s.sub}>{tareas ? `Hoy, día ${hoy}` : `Día ${hoy}: descanso activo`}</Text>
              {tareas ? tareas.map((t) => (
                <View key={t.t} style={s.tarea}>
                  <Text style={s.num}>{t.n}<Text style={s.u}>{t.u === "seg" ? " s" : ""}</Text></Text>
                  <Text style={[s.p, { flex: 1, color: C.ink }]}>{t.t}</Text>
                  {t.ej ? <Pressable onPress={() => router.push({ pathname: "/tecnica", params: { id: t.ej } })} style={s.cam}><Text style={{ color: C.acc, fontFamily: F.fuerte, fontSize: 12 }}>📷 Contar</Text></Pressable> : null}
                </View>
              )) : <Text style={s.p}>Caminá 20 minutos o estirá suave. Mañana seguimos.</Text>}
              <View style={{ marginTop: 10 }}><Boton tipo={hecho ? "borde" : "lleno"} onPress={() => marcar(des.id, hoy)}>{hecho ? "✓ Hecho (tocá para desmarcar)" : tareas ? "Lo hice" : "Marcar descanso"}</Boton></View>
            </View>
            <View style={s.grilla}>
              {Array.from({ length: 30 }, (_, i) => i + 1).map((n) => {
                const ok = st.hechos.includes(n), pasado = n < hoy, esHoy = n === hoy;
                return (
                  <Pressable key={n} onPress={() => n <= hoy && marcar(des.id, n)} style={[s.dia, ok && { backgroundColor: C.acc, borderColor: C.acc }, esHoy && !ok && { borderColor: C.ink, borderWidth: 2 }, pasado && !ok && { opacity: 0.45 }]}>
                    <Text style={[s.diaT, ok && { color: C.bg }]}>{ok ? "✓" : des.dia(n) ? n : "💤"}</Text>
                  </Pressable>
                );
              })}
            </View>
            {st.hechos.length >= 30 ? <Text style={[s.t, { color: C.acc, textAlign: "center" }]}>🥇 ¡Desafío cumplido!</Text> : null}
            <Pressable onPress={() => setSel(null)}><Text style={[s.p, { textAlign: "center", color: C.acc }]}>Ver otros desafíos</Text></Pressable>
            <Pressable onPress={() => abandonar(des.id)}><Text style={[s.p, { textAlign: "center", fontSize: 12 }]}>Dejar este desafío</Text></Pressable>
          </>
        );
      })()}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  volver: { color: C.soft, fontFamily: F.fuerte, fontSize: 15 },
  h1: { color: C.ink, fontFamily: F.titulo, fontSize: 46, lineHeight: 46, textTransform: "uppercase" },
  t: { color: C.ink, fontFamily: F.titulo, fontSize: 30, textTransform: "uppercase" },
  sub: { color: C.ink, fontFamily: F.fuerte, fontSize: 15, marginBottom: 8 },
  p: { color: C.soft, fontFamily: F.texto, fontSize: 14, lineHeight: 20 },
  card: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 20, padding: 16 },
  op: { flexDirection: "row", alignItems: "center", gap: 14, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 20, padding: 16 },
  opT: { color: C.ink, fontFamily: F.titulo, fontSize: 24, textTransform: "uppercase" },
  tarea: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.line },
  num: { color: C.acc, fontFamily: F.titulo, fontSize: 34, minWidth: 64 },
  u: { fontSize: 18, color: C.soft },
  cam: { backgroundColor: C.accSoft, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 6 },
  grilla: { flexDirection: "row", flexWrap: "wrap", gap: 8, justifyContent: "center" },
  dia: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: C.line, backgroundColor: C.card, alignItems: "center", justifyContent: "center" },
  diaT: { color: C.ink, fontFamily: F.fuerte, fontSize: 13 },
});
