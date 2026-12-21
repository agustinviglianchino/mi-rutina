import * as Haptics from "expo-haptics";
import React from "react";
import { Platform, Pressable, StyleSheet, Text, View, ViewStyle } from "react-native";
import { C, F } from "../lib/tema";

export const toque = () => {
  if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
};

export const Tarjeta = ({ children, style, ok }: { children: React.ReactNode; style?: ViewStyle; ok?: boolean }) => (
  <View style={[s.card, ok && { borderColor: C.ok }, style]}>{children}</View>
);

export const Seccion = ({ children, extra }: { children: React.ReactNode; extra?: string }) => (
  <View style={s.secRow}>
    <Text style={s.sec}>{children}</Text>
    {extra ? <Text style={s.secExtra}>{extra}</Text> : null}
  </View>
);

export const Etiqueta = ({ children, color = C.acc, fondo = C.accSoft }: { children: React.ReactNode; color?: string; fondo?: string }) => (
  <View style={[s.tag, { backgroundColor: fondo }]}>
    <Text style={[s.tagT, { color }]}>{children}</Text>
  </View>
);

export const Boton = ({ children, onPress, disabled, tipo = "lleno" }: { children: React.ReactNode; onPress: () => void; disabled?: boolean; tipo?: "lleno" | "borde" }) => (
  <Pressable
    accessibilityRole="button"
    disabled={disabled}
    onPress={() => { toque(); onPress(); }}
    style={({ pressed }) => [
      s.btn,
      tipo === "borde" && s.btnBorde,
      disabled && { opacity: 0.4 },
      pressed && { transform: [{ scale: 0.98 }] }
    ]}
  >
    <Text style={[s.btnT, tipo === "borde" && { color: C.ink }]}>
      {children}
    </Text>
  </Pressable>
);

export const Fila = ({ hecho, titulo, detalle, dosis, onPress }: { hecho: boolean; titulo: string; detalle: string; dosis: string; onPress: () => void }) => (
  <Pressable
    accessibilityRole="checkbox"
    accessibilityState={{ checked: hecho }}
    onPress={() => { toque(); onPress(); }}
    style={s.fila}
  >
    <View style={[s.check, hecho && { backgroundColor: C.ok, borderColor: C.ok }]}>
      {hecho ? <Text style={s.checkT}>✓</Text> : null}
    </View>
    <View style={{ flex: 1 }}>
      <Text style={[s.filaT, hecho && { textDecorationLine: "line-through", opacity: 0.55 }]}>
        {titulo}
      </Text>
      <Text style={s.filaD}>{detalle}</Text>
    </View>
    <Text style={s.dosis}>{dosis}</Text>
  </Pressable>
);

const s = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: 20, borderWidth: 1, borderColor: C.line, padding: 16, marginTop: 12 },
  secRow: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", marginTop: 28 },
  sec: { color: C.ink, fontFamily: F.titulo, fontSize: 26, letterSpacing: 0.3 },
  secExtra: { color: C.soft, fontFamily: F.medio, fontSize: 13 },
  tag: { alignSelf: "flex-start", borderRadius: 7, paddingHorizontal: 8, paddingVertical: 3, marginRight: 6, marginTop: 6 },
  tagT: { fontFamily: F.fuerte, fontSize: 12 },
  btn: { backgroundColor: C.acc, borderRadius: 16, minHeight: 56, alignItems: "center", justifyContent: "center", paddingHorizontal: 16, marginTop: 16 },
  btnBorde: { backgroundColor: "transparent", borderWidth: 2, borderColor: C.line },
  btnT: { color: C.bg, fontFamily: F.titulo, fontSize: 22, letterSpacing: 0.5, textAlign: "center" },
  fila: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.line, minHeight: 56 },
  check: { width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: C.line, alignItems: "center", justifyContent: "center" },
  checkT: { color: C.bg, fontFamily: F.fuerte, fontSize: 16 },
  filaT: { color: C.ink, fontFamily: F.medio, fontSize: 16 },
  filaD: { color: C.soft, fontFamily: F.texto, fontSize: 13, marginTop: 2 },
  dosis: { color: C.soft, fontFamily: F.fuerte, fontSize: 13, maxWidth: 96, textAlign: "right" },
});
