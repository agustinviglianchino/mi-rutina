// "Revisá tu técnica": elegís el ejercicio, ves cómo ponerte y la cámara te cuenta las reps y te avisa qué corregir.
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CamaraTecnica } from "../components/CamaraTecnica";
import { Boton, Tarjeta, toque } from "../components/ui";
import { EJERCICIOS } from "../data/ejercicios";
import { contar } from "../lib/contar";
import { useApp } from "../lib/store";
import { COMO_PONERSE, EJERCICIOS_CON_CAMARA, modoDe } from "../lib/tecnica";
import { C, F } from "../lib/tema";

export default function Tecnica() {
  const ins = useSafeAreaInsets();
  const app = useApp();
  const q = useLocalSearchParams<{ id?: string }>();
  const [id, setId] = useState<string | null>(q.id && modoDe(String(q.id)) ? String(q.id) : null);
  const [grabando, setGrabando] = useState(false);
  const ej = id ? EJERCICIOS.find((e) => e.id === id) : null;
  const modo = id ? modoDe(id) : null;
  const volver = () => (router.canGoBack() ? router.back() : router.replace("/"));

  if (ej && modo && grabando) return <CamaraTecnica modo={modo} onCerrar={() => setGrabando(false)} />;

  // Primero los de su rutina.
  const enRutina = new Set((app.plan?.dias || []).flatMap((d) => d.ejercicios.map((e) => e.id)));
  const lista = [...EJERCICIOS_CON_CAMARA].sort((a, b) => Number(enRutina.has(b.id)) - Number(enRutina.has(a.id)));

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: ins.top + 20, paddingBottom: 60, gap: 14 }}>
      <Pressable onPress={ej && !q.id ? () => setId(null) : volver}><Text style={s.volver}>‹ Volver</Text></Pressable>
      <Text style={s.chip}>📷 NUEVO</Text>
      <Text style={s.h1}>{ej ? ej.nombre : "Revisá tu técnica"}</Text>
      {!ej ? (
        <>
          <Text style={s.p}>La cámara mira cómo te movés, te cuenta las repeticiones y te avisa en voz alta si algo no está bien. El video no se graba ni sale de tu celular.</Text>
          {lista.map((e) => (
            <Pressable key={e.id} onPress={() => { toque(); setId(e.id); }} style={s.op}>
              <Text style={s.opT}>{e.nombre}</Text>
              {enRutina.has(e.id) ? <Text style={s.tag}>En tu rutina</Text> : null}
              <Text style={{ color: C.acc, fontFamily: F.fuerte }}>›</Text>
            </Pressable>
          ))}
        </>
      ) : (
        <>
          <Tarjeta>
            <Text style={s.t}>1. Cómo ponerte</Text>
            <Text style={s.p}>{COMO_PONERSE[modo!]}</Text>
          </Tarjeta>
          <Tarjeta>
            <Text style={s.t}>2. Cómo se hace</Text>
            <Text style={s.p}>{ej.como}</Text>
          </Tarjeta>
          <Tarjeta>
            <Text style={s.t}>3. Qué revisa la cámara</Text>
            <Text style={s.p}>{modo === "plancha" ? "Que hombros, cadera y pies estén en línea, y cuánto tiempo aguantás así." : "Cuenta cada repetición y te dice si llegaste abajo, si el cuerpo quedó alineado y qué corregir."}</Text>
          </Tarjeta>
          <Boton onPress={() => { contar("tecnica-" + ej.id); setGrabando(true); }}>Abrir la cámara</Boton>
          <Text style={s.chico}>Es una ayuda orientativa, no reemplaza a un profesor. Si algo te duele, pará.</Text>
        </>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  volver: { color: C.soft, fontFamily: F.fuerte, fontSize: 15 },
  chip: { alignSelf: "flex-start", color: C.acc, backgroundColor: C.accSoft, fontFamily: F.fuerte, fontSize: 12, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 99, overflow: "hidden" },
  h1: { color: C.ink, fontFamily: F.titulo, fontSize: 42, lineHeight: 44, textTransform: "uppercase" },
  t: { color: C.ink, fontFamily: F.fuerte, fontSize: 17, marginBottom: 6 },
  p: { color: C.soft, fontFamily: F.texto, fontSize: 15, lineHeight: 22 },
  chico: { color: C.soft, fontFamily: F.texto, fontSize: 12, lineHeight: 17 },
  op: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 16, padding: 16 },
  opT: { flex: 1, color: C.ink, fontFamily: F.fuerte, fontSize: 16 },
  tag: { color: C.bg, backgroundColor: C.acc, fontFamily: F.fuerte, fontSize: 11, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99, overflow: "hidden" },
});
