// Medidas del cuerpo cada semana: peso, cintura, cadera, pecho, brazo y muslo, con la diferencia desde que empezó.
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import Svg, { Circle, Polyline } from "react-native-svg";
import { corta, hoyISO } from "../lib/fechas";
import { lunesDe } from "../lib/logros";
import { useApp } from "../lib/store";
import { C, F } from "../lib/tema";
import type { Medida } from "../lib/tipos";
import { Boton, toque } from "./ui";

type Clave = Exclude<keyof Medida, "fecha">;
const CAMPOS: { k: Clave; t: string; u: string; como: string }[] = [
  { k: "peso", t: "Peso", u: "kg", como: "En ayunas, después de ir al baño." },
  { k: "cintura", t: "Cintura", u: "cm", como: "A la altura del ombligo, sin apretar la panza." },
  { k: "cadera", t: "Cadera", u: "cm", como: "En la parte más ancha de la cola." },
  { k: "pecho", t: "Pecho", u: "cm", como: "A la altura de los pezones, con los brazos abajo." },
  { k: "brazo", t: "Brazo", u: "cm", como: "En la mitad del brazo, relajado." },
  { k: "muslo", t: "Muslo", u: "cm", como: "En la parte más ancha, parado." },
];

function Linea({ vals, ancho }: { vals: number[]; ancho: number }) {
  if (vals.length < 2) return null;
  const H = 46, min = Math.min(...vals), max = Math.max(...vals), r = max - min || 1;
  const x = (i: number) => 6 + (i * (ancho - 12)) / (vals.length - 1), y = (v: number) => H - 6 - ((v - min) / r) * (H - 12);
  return (
    <Svg width={ancho} height={H}>
      <Polyline points={vals.map((v, i) => `${x(i)},${y(v)}`).join(" ")} fill="none" stroke={C.acc} strokeWidth={2.5} strokeLinejoin="round" />
      <Circle cx={x(vals.length - 1)} cy={y(vals[vals.length - 1])} r={4} fill={C.acc} />
    </Svg>
  );
}

export function Medidas() {
  const app = useApp();
  const lista = (app.datos.medidas || []).slice().sort((a, b) => a.fecha.localeCompare(b.fecha));
  const ult = lista[lista.length - 1], pri = lista[0];
  const estaSemana = ult && lunesDe(ult.fecha) === lunesDe(hoyISO());
  const [abierto, setAbierto] = useState(!lista.length);
  const [form, setForm] = useState<Record<string, string>>({});
  const [ancho, setAncho] = useState(120);
  const [ayuda, setAyuda] = useState<Clave | null>(null);

  const guardar = () => {
    const m: Medida = { fecha: hoyISO() };
    for (const c of CAMPOS) { const v = parseFloat((form[c.k] || "").replace(",", ".")); if (v > 0 && v < 400) m[c.k] = Math.round(v * 10) / 10; }
    if (Object.keys(m).length < 2) return;
    toque();
    app.editar((d) => ({ ...d, medidas: [...(d.medidas || []).filter((x) => lunesDe(x.fecha) !== lunesDe(m.fecha)), m] }));
    setForm({}); setAbierto(false);
  };
  const abrir = () => {
    const base: Record<string, string> = {};
    if (estaSemana) for (const c of CAMPOS) if (ult[c.k]) base[c.k] = String(ult[c.k]).replace(".", ",");
    setForm(base); setAbierto(true);
  };

  return (
    <View style={s.card}>
      <Text style={s.p}>{!lista.length ? "Medite una vez por semana, siempre el mismo día y a la misma hora. Así ves cambios que el espejo no muestra." : estaSemana ? "✓ Ya te mediste esta semana." : "📏 Esta semana todavía no te mediste."}</Text>

      {lista.length ? (
        <View style={{ gap: 8, marginTop: 10 }} onLayout={(e) => setAncho(Math.max(80, e.nativeEvent.layout.width * 0.32))}>
          {CAMPOS.filter((c) => ult[c.k] != null).map((c) => {
            const vals = lista.map((m) => m[c.k]).filter((v): v is number => v != null);
            const dif = vals.length > 1 ? Math.round((vals[vals.length - 1] - vals[0]) * 10) / 10 : 0;
            return (
              <View key={c.k} style={s.fila}>
                <View style={{ width: 82 }}><Text style={s.filaT}>{c.t}</Text><Text style={s.val}>{String(ult[c.k]).replace(".", ",")} <Text style={s.u}>{c.u}</Text></Text></View>
                <View style={{ flex: 1, alignItems: "center" }}><Linea vals={vals.slice(-10)} ancho={ancho} /></View>
                <Text style={[s.dif, { color: !dif ? C.soft : C.ink }]}>{dif ? (dif > 0 ? "+" : "") + String(dif).replace(".", ",") + " " + c.u : "—"}</Text>
              </View>
            );
          })}
          <Text style={[s.p, { fontSize: 11 }]}>Diferencia desde tu primera medida ({corta(pri.fecha)}). {lista.length} {lista.length === 1 ? "registro" : "registros"}.</Text>
        </View>
      ) : null}

      {abierto ? (
        <View style={{ gap: 8, marginTop: 12 }}>
          {CAMPOS.map((c) => (
            <View key={c.k}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <Pressable onPress={() => setAyuda(ayuda === c.k ? null : c.k)} style={{ flex: 1 }}><Text style={s.filaT}>{c.t} <Text style={{ color: C.soft }}>ⓘ</Text></Text></Pressable>
                <TextInput value={form[c.k] || ""} onChangeText={(v) => setForm({ ...form, [c.k]: v.replace(/[^\d.,]/g, "").slice(0, 5) })}
                  placeholder={ult?.[c.k] ? String(ult[c.k]).replace(".", ",") : c.u} placeholderTextColor={C.soft} keyboardType="decimal-pad" style={s.in} accessibilityLabel={c.t} />
                <Text style={[s.u, { width: 22 }]}>{c.u}</Text>
              </View>
              {ayuda === c.k ? <Text style={[s.p, { fontSize: 12 }]}>{c.como}</Text> : null}
            </View>
          ))}
          <Text style={[s.p, { fontSize: 11 }]}>Completá las que quieras. Con una cinta métrica de costura alcanza.</Text>
          <Boton onPress={guardar}>Guardar medidas</Boton>
        </View>
      ) : (
        <View style={{ marginTop: 12 }}><Boton tipo={estaSemana ? "borde" : "lleno"} onPress={abrir}>{estaSemana ? "Corregir las de esta semana" : "📏 Anotar medidas de esta semana"}</Boton></View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 20, padding: 16, marginTop: 10 },
  p: { color: C.soft, fontFamily: F.texto, fontSize: 13, lineHeight: 18 },
  fila: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: C.card2, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 8 },
  filaT: { color: C.ink, fontFamily: F.fuerte, fontSize: 14 },
  val: { color: C.acc, fontFamily: F.titulo, fontSize: 22 },
  u: { color: C.soft, fontFamily: F.medio, fontSize: 12 },
  dif: { width: 74, textAlign: "right", fontFamily: F.fuerte, fontSize: 14 },
  in: { width: 90, backgroundColor: C.card2, borderWidth: 1, borderColor: C.line, borderRadius: 12, color: C.ink, fontFamily: F.fuerte, fontSize: 16, paddingHorizontal: 12, paddingVertical: 8, textAlign: "right" },
});
