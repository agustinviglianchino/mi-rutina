import React, { useEffect, useState } from "react";
import { Image, Platform, StyleSheet, Text, View } from "react-native";
import { DEMOS, UNA_FOTO } from "../data/demos";
import { C, F } from "../lib/tema";

const BASE = Platform.OS === "web" ? "/mi-rutina/demos/" : "https://agustinviglianchino.github.io/mi-rutina/demos/";

/** Demostración animada: alterna la posición inicial y la final del ejercicio. */
export function Demo({ id }: { id: string }) {
  const d = DEMOS[id];
  const una = !!d && UNA_FOTO.has(d);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!d || una) return;
    const t = setInterval(() => setI((x) => 1 - x), 1100);
    return () => clearInterval(t);
  }, [d, una]);
  if (!d) return null;
  return (
    <View style={s.caja} accessibilityLabel="Demostración del ejercicio">
      {(una ? [0] : [0, 1]).map((k) => (
        <Image key={k} source={{ uri: BASE + d + "/" + k + ".jpg" }} resizeMode="contain"
          style={[StyleSheet.absoluteFill, { opacity: i === k ? 1 : 0 }]} />
      ))}
      {una ? null : <View style={s.chip}><Text style={s.chipT}>{i === 0 ? "1 · Inicio" : "2 · Final"}</Text></View>}
    </View>
  );
}
export const tieneDemo = (id: string) => !!DEMOS[id];

const s = StyleSheet.create({
  caja: { width: "100%", aspectRatio: 1.45, borderRadius: 14, overflow: "hidden", backgroundColor: "#fff", marginTop: 4, marginBottom: 10 },
  chip: { position: "absolute", left: 8, bottom: 8, backgroundColor: "rgba(0,0,0,.65)", borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  chipT: { color: "#fff", fontFamily: F.fuerte, fontSize: 12 },
});
