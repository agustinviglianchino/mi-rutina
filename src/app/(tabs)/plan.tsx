import React from "react";
import { Alert, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Boton, Seccion, Tarjeta } from "../../components/ui";
import { DIAS } from "../../lib/fechas";
import { useApp } from "../../lib/store";
import { C, F } from "../../lib/tema";

export default function PlanPantalla() {
  const app = useApp();
  const ins = useSafeAreaInsets();
  const plan = app.plan;
  if (!plan) return null;
  const sem = app.semana();
  const borrar = () => {
    const ok = () => app.borrarTodo();
    if (Platform.OS === "web") { if ((globalThis as any).confirm?.("¿Borrar todos tus registros?")) ok(); }
    else Alert.alert("Borrar registros", "Se borran pesos, historial y progreso. No se puede deshacer.", [{ text: "Cancelar", style: "cancel" }, { text: "Borrar", style: "destructive", onPress: ok }]);
  };
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 16, paddingTop: ins.top + 16, paddingBottom: 140 }}>
      <View style={{ maxWidth: 640, width: "100%", alignSelf: "center" }}>
        <Text style={s.h1}>Tu plan</Text>
        <Text style={s.sub}>{plan.nombre} · {plan.semanas} semanas · {plan.dias.length} días por semana</Text>

        <Seccion>Semana a semana</Seccion>
        {plan.consejosSemana.map((c, i) => (
          <Tarjeta key={i} style={i + 1 === sem ? { borderColor: C.acc } : undefined}>
            <Text style={s.semT}>Semana {i + 1}{i + 1 === sem ? "  ·  estás acá" : ""}</Text>
            <Text style={s.p}>{c}</Text>
          </Tarjeta>
        ))}

        <Seccion>Los días</Seccion>
        {plan.dias.map((d) => (
          <Tarjeta key={d.id}>
            <Text style={s.semT}>{d.diasSemana.map((x) => DIAS[x]).join(" · ")} — {d.nombre}</Text>
            <Text style={s.p}>{d.ejercicios.map((e) => e.nombre).join(" · ")}</Text>
          </Tarjeta>
        ))}

        <Seccion>Cuidados</Seccion>
        <Tarjeta><Text style={s.p}>{plan.regla}</Text></Tarjeta>
        {plan.cuidados.map((c) => (
          <Tarjeta key={c.titulo}>
            <Text style={s.semT}>{c.titulo}</Text>
            {c.items.map((t, i) => <Text key={i} style={s.p}>•  {t}</Text>)}
          </Tarjeta>
        ))}

        <Text style={s.ver}>Rutina versión {plan.version} · actualizada {plan.actualizado.split("-").reverse().join("/")}</Text>
        <Boton tipo="borde" onPress={borrar}>Borrar mis registros</Boton>
      </View>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  h1: { color: C.ink, fontFamily: F.titulo, fontSize: 40 },
  sub: { color: C.soft, fontFamily: F.medio, fontSize: 14 },
  semT: { color: C.ink, fontFamily: F.titulo, fontSize: 21 },
  p: { color: C.ink, opacity: 0.88, fontFamily: F.texto, fontSize: 15, lineHeight: 22, marginTop: 6 },
  ver: { color: C.soft, fontFamily: F.texto, fontSize: 12, textAlign: "center", marginTop: 28 },
});
