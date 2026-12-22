// Partes interactivas del inicio: tu semana, el agua de hoy y un consejo.
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useRef, useState } from "react";
import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { hoyISO } from "../lib/fechas";
import { useApp } from "../lib/store";
import { C, F } from "../lib/tema";
import { toque } from "./ui";

const LETRAS = ["L", "M", "M", "J", "V", "S", "D"];

/** Lunes a domingo de esta semana, con lo que entrenó. */
export function TuSemana() {
  const app = useApp();
  const hoy = new Date();
  const lunes = new Date(hoy); lunes.setDate(hoy.getDate() - ((hoy.getDay() + 6) % 7));
  const hechos = new Set(app.datos.registro.map((r) => r.fecha));
  const toca = new Set((app.plan?.dias || []).flatMap((d) => d.diasSemana));
  const dias = LETRAS.map((l, i) => {
    const d = new Date(lunes); d.setDate(lunes.getDate() + i);
    const f = hoyISO(d);
    return { l, f, hecho: hechos.has(f), hoy: f === hoyISO(), toca: toca.has(d.getDay()) };
  });
  const n = dias.filter((d) => d.hecho).length;
  const meta = app.plan?.dias.length || 3;
  const [abierto, setAbierto] = useState<string | null>(null);
  const sel = dias.find((d) => d.f === abierto);

  return (
    <View style={s.card}>
      <View style={s.fila}>
        <Text style={s.t}>Tu semana</Text>
        <Text style={s.num}>{n}<Text style={s.de}> / {meta}</Text></Text>
      </View>
      <BarraAnimada pct={Math.min(1, n / meta)} />
      <View style={[s.fila, { marginTop: 14 }]}>
        {dias.map((d) => (
          <Pressable key={d.f} onPress={() => { toque(); setAbierto(abierto === d.f ? null : d.f); }} accessibilityRole="button" accessibilityLabel={d.f}
            style={[s.dia, d.toca && s.diaToca, d.hecho && s.diaHecho, d.hoy && s.diaHoy]}>
            <Text style={[s.diaT, d.hecho && { color: C.bg }]}>{d.hecho ? "✓" : d.l}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={s.nota}>
        {sel ? (sel.hecho ? "Ese día entrenaste. ¡Bien ahí!" : sel.toca ? (sel.f < hoyISO() ? "Ese día tocaba y no se anotó." : sel.hoy ? "Hoy toca entrenar." : "Ese día te toca entrenar.") : "Día libre: caminá o descansá.")
          : n >= meta ? "¡Semana cumplida! 🔥" : app.plan ? `Te ${meta - n === 1 ? "falta 1 entrenamiento" : `faltan ${meta - n} entrenamientos`} para cumplir la semana.` : "Armá tu rutina y marcá tus días."}
      </Text>
    </View>
  );
}

function BarraAnimada({ pct }: { pct: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: pct, duration: 900, delay: 400, useNativeDriver: false }).start(); }, [v, pct]);
  return <View style={s.barra}><Animated.View style={[s.relleno, { width: v.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] }) }]} /></View>;
}

const Vaso = ({ lleno }: { lleno: boolean }) => (
  <Svg width={26} height={34} viewBox="0 0 26 34">
    {lleno ? <Path d="M5.6 12h14.8l-1.6 18.2a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.8z" fill={C.acc} /> : null}
    <Path d="M3 3h20l-2.4 27.2A2 2 0 0 1 18.6 32H7.4a2 2 0 0 1-2-1.8z" fill="none" stroke={lleno ? C.acc : C.soft} strokeWidth={2} strokeLinejoin="round" />
  </Svg>
);

/** Vasos de agua de hoy (se guardan en el celu y vuelven a cero cada día). */
export function AguaHoy() {
  const K = "plena.agua.v1";
  const META = 8;
  const [vasos, setVasos] = useState(0);
  const pop = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    AsyncStorage.getItem(K).then((g) => { try { const j = JSON.parse(g || "null"); if (j?.fecha === hoyISO()) setVasos(j.vasos); } catch {} });
  }, []);
  const poner = (n: number) => {
    toque();
    const v = n === vasos ? n - 1 : n;
    setVasos(v);
    AsyncStorage.setItem(K, JSON.stringify({ fecha: hoyISO(), vasos: v })).catch(() => {});
    pop.setValue(0.85); Animated.spring(pop, { toValue: 1, friction: 3, useNativeDriver: true }).start();
  };
  const litros = (vasos * 0.25).toLocaleString("es-AR", { minimumFractionDigits: vasos % 4 ? 2 : 0 });
  return (
    <View style={s.card}>
      <View style={s.fila}>
        <Text style={s.t}>Agua de hoy</Text>
        <Animated.Text style={[s.num, { transform: [{ scale: pop }] }]}>{litros}<Text style={s.de}> L</Text></Animated.Text>
      </View>
      <View style={[s.fila, { marginTop: 12 }]}>
        {Array.from({ length: META }, (_, i) => (
          <Pressable key={i} onPress={() => poner(i + 1)} accessibilityRole="button" accessibilityLabel={`${i + 1} vasos`} hitSlop={4}><Vaso lleno={i < vasos} /></Pressable>
        ))}
      </View>
      <Text style={s.nota}>{vasos >= META ? "¡Meta cumplida! 💧" : `Tocá un vaso cada vez que tomás. ${META - vasos} para llegar a 2 litros.`}</Text>
    </View>
  );
}

const CONSEJOS = [
  "Dormir 7 a 9 horas es parte del entrenamiento: ahí se recupera el músculo.",
  "Si podés hacer 2 o 3 repeticiones más con buena técnica, la próxima subí un poco el peso.",
  "Repartí la proteína en las comidas del día en lugar de comerla toda junta.",
  "Una caminata de 20 a 30 minutos los días libres ayuda a recuperarte.",
  "Calentar 8 a 10 minutos antes de entrenar baja el riesgo de lesión.",
  "La técnica primero: un peso que podés controlar rinde más que uno que te gana.",
  "Llená medio plato con verduras: sacian y casi no suman calorías.",
  "Anotá tus pesos: lo que se mide, se mejora.",
  "Si te duele una articulación (no el músculo cansado), pará y consultá.",
  "Tomá agua durante el día, no solo cuando entrenás.",
  "Constancia le gana a intensidad: 3 días por semana durante meses cambian todo.",
  "Bajá el peso despacio, en 2 o 3 segundos: trabaja más el músculo.",
  "Un día malo no arruina nada. Lo que importa es la semana.",
  "Comé algo con proteína después de entrenar: puede ser tu comida de siempre.",
];

export function ConsejoDelDia() {
  const base = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 864e5);
  const [i, setI] = useState(base % CONSEJOS.length);
  const fade = useRef(new Animated.Value(1)).current;
  const otro = () => {
    toque();
    Animated.timing(fade, { toValue: 0, duration: 120, useNativeDriver: true }).start(() => {
      setI((x) => (x + 1) % CONSEJOS.length);
      Animated.timing(fade, { toValue: 1, duration: 180, useNativeDriver: true }).start();
    });
  };
  return (
    <Pressable onPress={otro} accessibilityRole="button" style={[s.card, { borderColor: C.acc, backgroundColor: C.accSoft }]}>
      <View style={s.fila}>
        <Text style={[s.t, { color: C.acc }]}>💡 Consejo</Text>
        <Text style={[s.de, { color: C.acc }]}>Otro ›</Text>
      </View>
      <Animated.Text style={[s.consejo, { opacity: fade }]}>{CONSEJOS[i]}</Animated.Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 20, padding: 16, marginTop: 12 },
  fila: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  t: { color: C.ink, fontFamily: F.titulo, fontSize: 21, textTransform: "uppercase" },
  num: { color: C.acc, fontFamily: F.titulo, fontSize: 28 },
  de: { color: C.soft, fontFamily: F.semi, fontSize: 16 },
  barra: { height: 6, borderRadius: 3, backgroundColor: C.card2, marginTop: 10, overflow: "hidden" },
  relleno: { height: 6, borderRadius: 3, backgroundColor: C.acc },
  dia: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center", backgroundColor: C.card2 },
  diaToca: { borderWidth: 1.5, borderColor: C.soft, borderStyle: "dashed" },
  diaHecho: { backgroundColor: C.acc, borderWidth: 0 },
  diaHoy: { borderWidth: 2, borderColor: C.ink, borderStyle: "solid" },
  diaT: { color: C.ink, fontFamily: F.fuerte, fontSize: 14 },
  nota: { color: C.soft, fontFamily: F.texto, fontSize: 13, lineHeight: 18, marginTop: 12 },
  consejo: { color: C.ink, fontFamily: F.medio, fontSize: 16, lineHeight: 23, marginTop: 8 },
});
