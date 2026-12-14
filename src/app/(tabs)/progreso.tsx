import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Line, Polyline, Text as SText } from "react-native-svg";
import { Seccion, Tarjeta, toque } from "../../components/ui";
import { corta } from "../../lib/fechas";
import { useApp } from "../../lib/store";
import { C, F } from "../../lib/tema";

function Grafico({ datos, ancho }: { datos: { fecha: string; kg: number }[]; ancho: number }) {
  const H = 180, P = 28;
  const min = Math.min(...datos.map((d) => d.kg)), max = Math.max(...datos.map((d) => d.kg));
  const rango = max - min || 1;
  const x = (i: number) => P + (datos.length === 1 ? (ancho - 2 * P) / 2 : (i * (ancho - 2 * P)) / (datos.length - 1));
  const y = (kg: number) => H - P - ((kg - min) / rango) * (H - 2 * P);
  return (
    <Svg width={ancho} height={H}>
      <Line x1={P} x2={ancho - P} y1={H - P} y2={H - P} stroke={C.line} strokeWidth={1} />
      <Polyline points={datos.map((d, i) => `${x(i)},${y(d.kg)}`).join(" ")} fill="none" stroke={C.acc} strokeWidth={3} strokeLinejoin="round" />
      {datos.map((d, i) => <Circle key={i} cx={x(i)} cy={y(d.kg)} r={4.5} fill={C.acc} />)}
      <SText x={x(datos.length - 1)} y={y(datos[datos.length - 1].kg) - 10} fill={C.ink} fontSize={13} fontWeight="700" textAnchor="middle">{datos[datos.length - 1].kg} kg</SText>
      <SText x={P} y={H - 8} fill={C.soft} fontSize={11}>{corta(datos[0].fecha)}</SText>
      {datos.length > 1 ? <SText x={ancho - P} y={H - 8} fill={C.soft} fontSize={11} textAnchor="end">{corta(datos[datos.length - 1].fecha)}</SText> : null}
    </Svg>
  );
}

export default function Progreso() {
  const app = useApp();
  const ins = useSafeAreaInsets();
  const [ancho, setAncho] = useState(320);
  const conPeso = (app.plan?.dias || []).flatMap((d) => d.ejercicios.filter((e) => e.conPeso));
  const [sel, setSel] = useState<string | null>(null);
  const eid = sel || conPeso.find((e) => (app.datos.pesos[e.id] || []).length)?.id || conPeso[0]?.id;
  const ej = conPeso.find((e) => e.id === eid);
  const hist = (eid && app.datos.pesos[eid]) || [];
  const reg = app.datos.registro;
  const volumen = reg.reduce((a, r) => a + (r.volumen || 0), 0);
  const energia = reg.filter((r) => r.energia).slice(-6);
  const prom = energia.length ? energia.reduce((a, r) => a + r.energia, 0) / energia.length : 0;
  const subida = hist.length > 1 ? hist[hist.length - 1].kg - hist[0].kg : 0;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 16, paddingTop: ins.top + 16, paddingBottom: 140 }}>
      <View style={{ maxWidth: 640, width: "100%", alignSelf: "center" }}>
        <Text style={s.h1}>Tu progreso</Text>
        <View style={s.stats}>
          <Tarjeta style={s.stat}><Text style={s.statN}>{reg.length}</Text><Text style={s.statT}>entrenamientos</Text></Tarjeta>
          <Tarjeta style={s.stat}><Text style={s.statN}>{volumen >= 1000 ? (volumen / 1000).toFixed(1) + "t" : Math.round(volumen) + "kg"}</Text><Text style={s.statT}>kilos movidos</Text></Tarjeta>
          <Tarjeta style={s.stat}><Text style={s.statN}>{prom ? ["😫", "😕", "😐", "🙂", "💪"][Math.round(prom) - 1] : "—"}</Text><Text style={s.statT}>energía reciente</Text></Tarjeta>
        </View>

        <Seccion>Peso por ejercicio</Seccion>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingTop: 10 }}>
          {conPeso.map((e) => (
            <Pressable key={e.id} onPress={() => { toque(); setSel(e.id); }} style={[s.chip, e.id === eid && s.chipOn]} accessibilityRole="button">
              <Text style={[s.chipT, e.id === eid && { color: C.bg }]}>{e.nombre}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <Tarjeta>
          <View onLayout={(ev) => setAncho(ev.nativeEvent.layout.width)}>
            {hist.length ? (
              <>
                <Text style={s.ejT}>{ej?.nombre}</Text>
                <Text style={s.ejS}>{hist.length === 1 ? "Primer registro. Seguí anotando para ver la curva." : subida > 0 ? `+${subida} kg desde que empezaste 🔥` : subida < 0 ? `${subida} kg: bajaste para cuidar la técnica, bien ahí` : "Mismo peso: consolidando"}</Text>
                <Grafico datos={hist.slice(-12)} ancho={ancho} />
              </>
            ) : (
              <Text style={s.vacio}>Todavía no anotaste peso en este ejercicio. Cuando lo hagas, acá ves cómo vas subiendo.</Text>
            )}
          </View>
        </Tarjeta>
      </View>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  h1: { color: C.ink, fontFamily: F.titulo, fontSize: 40 },
  stats: { flexDirection: "row", gap: 8 },
  stat: { flex: 1, alignItems: "center", paddingVertical: 14, paddingHorizontal: 6 },
  statN: { color: C.acc, fontFamily: F.titulo, fontSize: 30 },
  statT: { color: C.soft, fontFamily: F.medio, fontSize: 11, textAlign: "center" },
  chip: { borderRadius: 999, borderWidth: 2, borderColor: C.line, backgroundColor: C.card, paddingHorizontal: 14, minHeight: 40, justifyContent: "center" },
  chipOn: { backgroundColor: C.ink, borderColor: C.ink },
  chipT: { color: C.ink, fontFamily: F.fuerte, fontSize: 13 },
  ejT: { color: C.ink, fontFamily: F.titulo, fontSize: 24 },
  ejS: { color: C.soft, fontFamily: F.texto, fontSize: 14, marginBottom: 6 },
  vacio: { color: C.soft, fontFamily: F.texto, fontSize: 15, lineHeight: 22, paddingVertical: 20, textAlign: "center" },
});
