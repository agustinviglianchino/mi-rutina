// En la app instalada (iPhone/Android) la cámara de técnica llega más adelante: por ahora es solo web.
import React from "react";
import { Pressable, Text, View } from "react-native";
import type { Modo } from "../lib/tecnica";
import { C, F } from "../lib/tema";
export function CamaraTecnica({ onCerrar }: { modo: Modo; onCerrar: () => void }) {
  return (
    <View style={{ flex: 1, backgroundColor: C.bg, padding: 24, justifyContent: "center", gap: 16 }}>
      <Text style={{ color: C.ink, fontFamily: F.fuerte, fontSize: 18 }}>Por ahora la revisión con cámara funciona en plenafit.com.ar/app desde el navegador.</Text>
      <Pressable onPress={onCerrar}><Text style={{ color: C.acc, fontFamily: F.fuerte }}>Volver</Text></Pressable>
    </View>
  );
}
