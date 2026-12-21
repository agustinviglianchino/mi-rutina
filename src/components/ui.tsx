import * as Haptics from "expo-haptics";
import React from "react";
import { Platform, Pressable, StyleSheet, Text, View, ViewStyle } from "react-native";
import { C, F } from "../lib/tema";

export const toque = () => {
  if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
};

export const Tarjeta = ({
  children,
  style,
  ok,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  ok?: boolean;
}) => (
  <View style={[s.card, ok && { borderColor: C.ok }, style]}>
    {children}
  </View>
);

export const Seccion = ({
  children,
  extra,
}: {
  children: React.ReactNode;
  extra?: string;
}) => (
  <View style={s.secRow}>
    <Text style={s.sec}>{children}</Text>
    {extra ? <Text style={s.secExtra}>{extra}</Text> : null}
  </View>
);

export const Etiqueta = ({
  children,
  color = C.acc,
  fondo = C.accSoft,
}: {
  children: React.ReactNode;
  color?: string;
  fondo?: string;
}) => (
  <View style={[s.tag, { backgroundColor: fondo }]}>
    <Text style={[s.tagT, { color }]}>{children}</Text>
  </View>
);

export const Boton = ({
  children,
  onPress,
  disabled,
  tipo = "lleno",
}: {
  children: React.