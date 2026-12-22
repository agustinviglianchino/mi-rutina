import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Line, Polyline, Rect, Text as SText } from "react-native-svg";
import { FotosProgreso } from "../../components/FotosProgreso";
import { Medallas, RachaInicio } from "../../components/Logros";
import { Medidas } from "../../components/Medidas";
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
      <SText fontFamily={F.fuerte} x={x(datos.length - 1)} y={y(datos[datos.length - 1].kg) - 10} fill={C.ink} fontSize={13} fontWeight="700" textAnchor="middle">{datos[datos.length - 1].kg} kg</SText>
      <SText fontFamily={F.fuerte} x={P} y={H - 8} fill={C.soft} fontSize={11}>{corta(datos[0].fecha)}</SText>
      {datos.length > 1 ? <SText fontFamily={F.fuerte} x={ancho - P} y={H - 8} fill={C.soft} fontSize={11} textAnchor="end">{corta(datos[datos.length - 1].fecha)}</SText> : null}
    </Svg>
  );
}

type Metrica = "entrenos" | "series" | "volumen" | "energia";
const METRICAS: { id: Metrica; t: string }[] = [
  { id: "entrenos", t: "Entrenamientos" }, { id: "series", t: "Series" }, { id: "volumen", t: "Kilos movidos" }, { id: "energia", t: "Energía" }];

const lunesDe = (f: string) => { const d = new Date(f + "T12:00"); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; };
const iso = (d: Date) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");

function semanas(reg: { fecha: string; series: number; volumen: number; energia: number }[], n = 8) {
  const hoy = lunesDe(iso(new Date()));
  const out = Array.from({ length: n }, (_, i) => {
    const d = new Date(hoy); d.setDate(d.getDate() - (n - 1 - i) * 7);
    return { lunes: iso(d), entrenos: 0, series: 0, volumen: 0, energia: 0, conEnergia: 0 };
  });
  for (const r of reg) {
    const w = out.find((x) => x.lunes === iso(lunesDe(r.fecha)));
    if (!w) continue;
    w.entrenos++; w.series += r.series || 0; w.volumen += r.volumen || 0;
    if (r.energia) { w.energia += r.energia; w.conEnergia++; }
  }
  return out.map((w) => ({ ...w, energia: w.conEnergia ? w.energia / w.conEnergia : 0 }));
}

function Barras({ datos, m, ancho }: { datos: ReturnType<typeof semanas>; m: Metrica; ancho: number }) {
  const H = 190, P = 22, base = H - 30;
  const vals = datos.map((d) => d[m] as number);
  const max = m === "energia" ? 5 : Math.max(1, ...vals);
  const bw = (ancho - 2 * P) / datos.length;
  const fmt = (v: number) => m === "volumen" ? (v >= 1000 ? (v / 1000).toFixed(1) + "t" : String(Math.round(v))) : m === "energia" ? (v ? ["😫", "😕", "😐", "🙂", "💪"][Math.round(v) - 1] : "") : String(v || "");
  return (
    <Svg width={ancho} height={H}>
      <Line x1={P} x2={ancho - P} y1={base} y2={base} stroke={C.line} strokeWidth={1} />
      {datos.map((d, i) => {
        const v = vals[i], h = v ? Math.max(4, (v / max) * (base - 28)) : 0;
        const x = P + i * bw + bw * 0.18, w = bw * 0.64, actual = i === datos.length - 1;
        return (
          <React.Fragment key={d.lunes}>
            {h ? <Rect x={x} y={base - h} width={w} height={h} rx={6} fill={actual ? C.acc : "#526B32"} /> : null}
            {v ? <SText fontFamily={F.fuerte} x={x + w / 2} y={base - h - 6} fill={C.ink} fontSize={11} fontWeight="700" textAnchor="middle">{fmt(v)}</SText> : null}
            <SText fontFamily={F.fuerte} x={x + w / 2} y={H - 10} fill={actual ? C.ink : C.soft} fontSize={10} textAnchor="middle">{actual ? "Esta" : d.lunes.slice(8) + "/" + d.lunes.slice(5, 7)}</SText>
          </React.Fragment>
        );
      })}
    </Svg>
  );
}

export default function Progreso() {
  const app = useApp();
  const ins = useSafeAreaInsets();
  const [ancho, setAncho] = useState(320);
  const conPeso = (app.plan?.dias || []).flatMap((d) => d.ejercicios.filter((e) => e.conPeso));
  const [sel, setSel] = useState<string | null>(null);
  const [met, setMet] = useState<Metrica>("entrenos");
  const [anchoB, setAnchoB] = useState(320);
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

        <RachaInicio />

        <Seccion extra="cada semana">Tus medidas</Seccion>
        <Medidas />

        <Seccion extra="solo en tu celu">Fotos de progreso</Seccion>
        <FotosProgreso />

        <Seccion extra="últimas 8 semanas">Semana a semana</Seccion>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingTop: 10 }}>
          {METRICAS.map((x) => (
            <Pressable key={x.id} onPress={() => { toque(); setMet(x.id); }} style={[s.chip, met === x.id && s.chipOn]} accessibilityRole="button" accessibilityState={{ selected: met === x.id }}>
              <Text style={[s.chipT, met === x.id && { color: C.bg }]}>{x.t}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <Tarjeta>
          <View onLayout={(ev) => setAnchoB(ev.nativeEvent.layout.width)}>
            {(() => {
              const sem = semanas(reg);
              const a = sem[sem.length - 1], b = sem[sem.length - 2];
              const va = a[met] as number, vb = b[met] as number;
              const txt = !reg.length ? "Cuando termines entrenamientos, acá ves cómo vas semana a semana."
                : met === "energia" ? (va ? "Energía promedio de esta semana." : "Marcá tu energía al terminar cada entrenamiento.")
                : vb ? (va > vb ? `Vas ${met === "volumen" ? Math.round(((va - vb) / vb) * 100) + "% arriba" : "+" + (va - vb)} de la semana pasada 🔥` : va === vb ? "Igual que la semana pasada." : "Por ahora, menos que la semana pasada. ¡Todavía hay tiempo!")
                : "Esta semana es tu punto de partida.";
              return (<><Text style={s.ejS}>{txt}</Text><Barras datos={sem} m={met} ancho={anchoB} /></>);
            })()}
          </View>
        </Tarjeta>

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

        <Seccion>Medallas</Seccion>
        <Medallas />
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
