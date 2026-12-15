import { router } from "expo-router";
import React, { useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Boton } from "../components/ui";
import { C, F } from "../lib/tema";

type Paso = { e: string; t: string; items: string[] };
const PASOS: Paso[] = [
  { e: "📲", t: "Tenela como app", items: [
    "iPhone: abrí el link en Safari → botón compartir (el cuadrado con la flecha) → \"Agregar a pantalla de inicio\".",
    "Android: abrí el link en Chrome → los tres puntitos → \"Agregar a pantalla principal\".",
    "Queda con su ícono y funciona sin internet en el gym.",
  ] },
  { e: "📝", t: "Armá tu rutina", items: [
    "Al abrirla por primera vez tocá \"Armar mi rutina\" y contestá las preguntas: deporte, objetivo, días, nivel y zonas a cuidar.",
    "Si sabés con cuánto peso hacés unas 10 repeticiones, ponelo: los pesos salen más precisos.",
    "En menos de un minuto tenés tu plan de 4 semanas.",
  ] },
  { e: "🏋️", t: "Entrená con la pestaña Hoy", items: [
    "Te muestra el día que te toca. Arrancá por la movilidad y tildala.",
    "En cada ejercicio usá el peso que te sugiere (o cambialo con − y +).",
    "Tocá el círculo de cada serie cuando la termines: arranca solo el reloj de descanso y te avisa con sonido y vibración.",
    "La primera vez que hacés un ejercicio, después de la primera serie te pregunta cuántas repeticiones más podías hacer y ajusta el peso.",
    "¿No sabés cómo se hace? Tocá \"Cómo se hace\": hay una demostración, la explicación y un video.",
  ] },
  { e: "✅", t: "Terminá el entrenamiento", items: [
    "Abajo de todo tocá \"Terminar entrenamiento\", marcá cómo te sentiste y anotá si algo te molestó.",
    "Con eso la app decide el peso de la próxima vez: si completaste todo, sube; si no, mantiene o baja.",
  ] },
  { e: "🧪", t: "¿No sabés con cuánto peso empezar?", items: [
    "En Plan → \"Hacer el test\". Son 3 ejercicios con mancuerna, unos 15 minutos en el gym.",
    "La app calcula el peso para arrancar en toda tu rutina.",
  ] },
  { e: "🥗", t: "Tu plan de comidas", items: [
    "En la pestaña Comida completá tus datos y tu objetivo.",
    "Te da las calorías del día y un menú de ejemplo con cantidades en gramos, unidades y cucharadas. Si no te gusta una comida, tocá \"Cambiar\".",
    "Anotá tu peso una vez por semana (mismo día, en ayunas): la app te avisa si hay que ajustar las calorías.",
    "Abajo tenés la lista del súper de la semana.",
  ] },
  { e: "📈", t: "Mirá cómo progresás", items: [
    "Progreso: tus entrenamientos y kilos movidos semana a semana, y cómo sube tu peso en cada ejercicio.",
    "Historial: todos tus entrenamientos con cómo te sentiste.",
  ] },
  { e: "✏️", t: "Cambiá lo que quieras", items: [
    "En Plan → \"Editar rutina\" podés cambiar días, ejercicios y series.",
    "\"Armar una rutina nueva\" vuelve a la encuesta cuando cambie tu objetivo.",
  ] },
  { e: "💾", t: "No pierdas tus datos", items: [
    "Todo se guarda en tu celular. Si cambiás de teléfono o borrás la app, se pierde.",
    "En Plan → \"Guardar copia\" bajás un archivo con todo. En el celular nuevo usás \"Restaurar copia\".",
  ] },
];

export default function Guia() {
  const ins = useSafeAreaInsets();
  const [abierto, setAbierto] = useState<number | null>(0);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 16, paddingTop: ins.top + 16, paddingBottom: 60 }}>
      <View style={{ maxWidth: 640, width: "100%", alignSelf: "center" }}>
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} accessibilityRole="button"><Text style={s.volver}>‹ Volver</Text></Pressable>
        <Text style={s.h1}>Cómo usar la app</Text>
        <Text style={s.p}>Todo lo que necesitás, en 9 pasos cortos. Tocá cada uno para verlo.</Text>
        {PASOS.map((p, i) => {
          const on = abierto === i;
          return (
            <View key={p.t} style={[s.card, on && { borderColor: C.acc }]}>
              <Pressable onPress={() => setAbierto(on ? null : i)} accessibilityRole="button" accessibilityState={{ expanded: on }} style={s.cab}>
                <Text style={s.num}>{i + 1}</Text>
                <Text style={s.t}>{p.e}  {p.t}</Text>
                <Text style={s.flecha}>{on ? "▾" : "▸"}</Text>
              </Pressable>
              {on ? p.items.map((it) => <Text key={it} style={s.li}>• {it}</Text>) : null}
            </View>
          );
        })}
        <Text style={s.aviso}>Las rutinas y el plan de comidas son orientativos y no reemplazan a un profesor, un médico ni un nutricionista. Ante dolor o lesión, consultá.</Text>
        <Boton onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}>{Platform.OS === "web" ? "Listo, ¡a entrenar!" : "Listo"}</Boton>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  volver: { color: C.soft, fontFamily: F.medio, fontSize: 15, marginBottom: 12 },
  h1: { color: C.ink, fontFamily: F.titulo, fontSize: 38, marginBottom: 4 },
  p: { color: C.soft, fontFamily: F.texto, fontSize: 15, lineHeight: 22, marginBottom: 8 },
  card: { backgroundColor: C.card, borderRadius: 16, borderWidth: 1, borderColor: C.line, padding: 14, marginTop: 10 },
  cab: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 32 },
  num: { color: "#fff", backgroundColor: C.acc, width: 26, height: 26, borderRadius: 13, textAlign: "center", lineHeight: 26, fontFamily: F.fuerte, fontSize: 13, overflow: "hidden" },
  t: { flex: 1, color: C.ink, fontFamily: F.fuerte, fontSize: 16 },
  flecha: { color: C.soft, fontSize: 16 },
  li: { color: C.soft, fontFamily: F.texto, fontSize: 15, lineHeight: 22, marginTop: 8 },
  aviso: { color: C.soft, fontFamily: F.texto, fontSize: 13, lineHeight: 19, marginVertical: 16, opacity: 0.85 },
});
