import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { C, F } from "../lib/tema";
import { useTimer } from "../lib/timer";

export function BarraTimer({ abajo = 0 }: { abajo?: number }) {
  const t = useTimer();
  const ins = useSafeAreaInsets();
  if (!t.activo) return null;
  const m = Math.floor(t.restante / 60), sg = String(t.restante % 60).padStart(2, "0");
  return (
    <View accessibilityLiveRegion="polite" style={[s.bar, { bottom: abajo || ins.bottom }, t.terminado && { backgroundColor: C.acc }]}>
      <View>
        <Text style={s.num}>{m}:{sg}</Text>
        <Text style={s.txt}>{t.terminado ? "¡A la próxima serie!" : "Descanso"}</Text>
      </View>
      <View style={{ flexDirection: "row", gap: 8 }}>
        <Pressable onPress={() => t.sumar(15)} style={s.b} accessibilityRole="button"><Text style={s.bT}>+15 s</Text></Pressable>
        <Pressable onPress={t.saltar} style={s.b} accessibilityRole="button"><Text style={s.bT}>Saltar</Text></Pressable>
      </View>
    </View>
  );
}
const s = StyleSheet.create({
  bar: { position: "absolute", left: 12, right: 12, backgroundColor: C.ink, borderRadius: 20, paddingHorizontal: 18, paddingVertical: 10, flexDirection: "row", alignItems: "center", justifyContent: "space-between", shadowColor: "#000", shadowOpacity: 0.4, shadowRadius: 16, elevation: 10 },
  num: { color: C.bg, fontFamily: F.titulo, fontSize: 44, lineHeight: 46, fontVariant: ["tabular-nums"] },
  txt: { color: C.bg, fontFamily: F.medio, fontSize: 13, opacity: 0.75 },
  b: { borderWidth: 2, borderColor: C.bg, borderRadius: 12, paddingHorizontal: 12, minHeight: 44, justifyContent: "center" },
  bT: { color: C.bg, fontFamily: F.fuerte, fontSize: 14 },
});
