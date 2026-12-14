import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Tarjeta } from "../../components/ui";
import { useApp } from "../../lib/store";
import { C, F } from "../../lib/tema";

const CARAS = ["😫", "😕", "😐", "🙂", "💪"];
export default function Historial() {
  const app = useApp();
  const ins = useSafeAreaInsets();
  const regs = [...app.datos.registro].reverse();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 16, paddingTop: ins.top + 16, paddingBottom: 140 }}>
      <View style={{ maxWidth: 640, width: "100%", alignSelf: "center" }}>
        <Text style={s.h1}>Historial</Text>
        <Text style={s.sub}>Cada entrenamiento con tu energía y tus molestias. Si algo se repite, es señal para ajustar.</Text>
        {regs.length === 0 ? (
          <Tarjeta><Text style={s.vacio}>Cuando termines tu primer entrenamiento, aparece acá.</Text></Tarjeta>
        ) : regs.map((r) => {
          const d = app.plan?.dias.find((x) => x.id === r.dia);
          const f = new Date(r.fecha + "T12:00").toLocaleDateString("es-AR", { weekday: "short", day: "numeric", month: "short" });
          return (
            <Tarjeta key={r.fecha}>
              <View style={s.row}>
                <View style={{ flex: 1 }}>
                  <Text style={s.f}>{f}</Text>
                  <Text style={s.t}>{d?.nombre || r.dia}</Text>
                </View>
                <Text style={{ fontSize: 30 }}>{r.energia ? CARAS[r.energia - 1] : ""}</Text>
              </View>
              <Text style={s.m}>{r.series} {r.series === 1 ? "serie" : "series"}{r.volumen ? ` · ${Math.round(r.volumen)} kg movidos` : ""}</Text>
              {r.molestias ? <Text style={[s.m, { color: C.warn }]}>⚠️ {r.molestias}</Text> : null}
            </Tarjeta>
          );
        })}
      </View>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  h1: { color: C.ink, fontFamily: F.titulo, fontSize: 40 },
  sub: { color: C.soft, fontFamily: F.texto, fontSize: 14, lineHeight: 20 },
  vacio: { color: C.soft, fontFamily: F.texto, fontSize: 15, textAlign: "center", paddingVertical: 16 },
  row: { flexDirection: "row", alignItems: "center" },
  f: { color: C.soft, fontFamily: F.medio, fontSize: 13, textTransform: "capitalize" },
  t: { color: C.ink, fontFamily: F.titulo, fontSize: 23 },
  m: { color: C.soft, fontFamily: F.texto, fontSize: 14, marginTop: 6 },
});
