import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Boton, Tarjeta, toque } from "../components/ui";
import { EJERCICIOS, type Ej, type Patron } from "../data/ejercicios";
import { DIAS } from "../lib/fechas";
import { aEjercicio } from "../lib/generar";
import { useApp } from "../lib/store";
import { C, F } from "../lib/tema";
import type { Plan } from "../lib/tipos";

const GRUPOS: Record<Patron, string> = {
  sentadilla: "Sentadilla", bisagra: "Cadera y femorales", unilateral: "Una pierna", empuje_h: "Pecho", empuje_v: "Hombros",
  tiron_h: "Espalda (remo)", tiron_v: "Espalda (jalón)", biceps: "Bíceps", triceps: "Tríceps", core: "Core", rotacion: "Giros",
  gemelo: "Gemelos", potencia: "Potencia", lateral: "Desplazamientos", acondicionamiento: "Ritmo y resistencia",
  prevencion_hombro: "Prevención de hombro", prevencion_isquios: "Prevención de isquios", prevencion_aductor: "Prevención de aductores",
};
const PRINC: Patron[] = ["sentadilla", "bisagra", "empuje_h", "tiron_h", "tiron_v", "empuje_v", "unilateral"];

const Mini = ({ t, onPress, label }: { t: string; onPress: () => void; label: string }) => (
  <Pressable onPress={() => { toque(); onPress(); }} accessibilityLabel={label} accessibilityRole="button" style={s.mini}><Text style={s.miniT}>{t}</Text></Pressable>
);

export default function Editar() {
  const app = useApp();
  const ins = useSafeAreaInsets();
  const [plan, setPlan] = useState<Plan>(() => JSON.parse(JSON.stringify(app.plan)));
  const [picker, setPicker] = useState<{ dia: number; idx: number | null; patron: Patron | null } | null>(null);
  const [busca, setBusca] = useState("");
  const obj = app.datos.perfil?.objetivo || "musculo";
  const nivel = app.datos.perfil?.nivel || 2;
  const lugar = app.datos.perfil?.lugar;

  const cambiar = (fn: (p: Plan) => void) => { const c: Plan = JSON.parse(JSON.stringify(plan)); fn(c); setPlan(c); };
  const lista = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return EJERCICIOS.filter((e) => (!picker?.patron || e.patron === picker.patron) && (!q || e.nombre.toLowerCase().includes(q)))
      .sort((a, b) => Number(!!lugar && !a.lugar.includes(lugar)) - Number(!!lugar && !b.lugar.includes(lugar)));
  }, [busca, picker, lugar]);

  const elegir = (e: Ej) => {
    if (!picker) return;
    cambiar((p) => {
      const d = p.dias[picker.dia];
      const nuevo = aEjercicio(e, obj, nivel, PRINC.includes(e.patron), app.datos.perfil);
      if (picker.idx === null) d.ejercicios.push(nuevo);
      else d.ejercicios[picker.idx] = { ...nuevo, series: d.ejercicios[picker.idx].series };
    });
    setPicker(null); setBusca("");
  };
  const guardar = () => { app.guardarPlan(plan); router.back(); };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={[s.bar, { paddingTop: ins.top + 10 }]}>
        <Pressable onPress={() => router.back()} style={s.barBtn} accessibilityRole="button"><Text style={s.cancel}>Cancelar</Text></Pressable>
        <Text style={s.barT}>Editar rutina</Text>
        <Pressable onPress={guardar} style={s.barBtn} accessibilityRole="button"><Text style={s.save}>Guardar</Text></Pressable>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 80 }} keyboardShouldPersistTaps="handled">
        <View style={{ maxWidth: 640, width: "100%", alignSelf: "center" }}>
          {app.datos.fuente === "agustin" ? (
            <Text style={s.nota}>Al guardar cambios, esta rutina pasa a ser tuya y deja de actualizarse sola.</Text>
          ) : null}
          <Text style={s.lbl}>Nombre de la rutina</Text>
          <TextInput value={plan.nombre} onChangeText={(v) => cambiar((p) => { p.nombre = v.slice(0, 40); })} style={s.input} placeholderTextColor={C.soft} />

          {plan.dias.map((d, di) => (
            <Tarjeta key={d.id}>
              <View style={s.diaHead}>
                <TextInput value={d.nombre} onChangeText={(v) => cambiar((p) => { p.dias[di].nombre = v.slice(0, 40); })} style={s.diaNom} accessibilityLabel="Nombre del día" />
                {plan.dias.length > 1 ? <Mini t="🗑" label={"Borrar " + d.nombre} onPress={() => cambiar((p) => { p.dias.splice(di, 1); })} /> : null}
              </View>
              <View style={s.semana}>
                {[1, 2, 3, 4, 5, 6, 0].map((w) => {
                  const on = d.diasSemana.includes(w);
                  return (
                    <Pressable key={w} onPress={() => { toque(); cambiar((p) => { const x = p.dias[di].diasSemana; p.dias[di].diasSemana = on ? x.filter((y) => y !== w) : [...x, w].sort(); }); }}
                      style={[s.wd, on && s.wdOn]} accessibilityRole="button" accessibilityState={{ selected: on }}>
                      <Text style={[s.wdT, on && { color: "#fff" }]}>{DIAS[w].slice(0, 2)}</Text>
                    </Pressable>
                  );
                })}
              </View>
              {d.ejercicios.map((e, i) => {
                const pat = EJERCICIOS.find((x) => x.id === e.id)?.patron || null;
                return (
                  <View key={e.id + i} style={s.ej}>
                    <View style={{ flex: 1 }}>
                      <Text style={s.ejT}>{e.nombre}</Text>
                      <Text style={s.ejD}>{e.series} × {e.reps}</Text>
                    </View>
                    <Mini t="−" label="Una serie menos" onPress={() => cambiar((p) => { const x = p.dias[di].ejercicios[i]; x.series = Math.max(1, x.series - 1); })} />
                    <Mini t="+" label="Una serie más" onPress={() => cambiar((p) => { const x = p.dias[di].ejercicios[i]; x.series = Math.min(8, x.series + 1); })} />
                    <Mini t="↑" label="Subir" onPress={() => i > 0 && cambiar((p) => { const a = p.dias[di].ejercicios; [a[i - 1], a[i]] = [a[i], a[i - 1]]; })} />
                    <Mini t="⇄" label={"Cambiar " + e.nombre} onPress={() => setPicker({ dia: di, idx: i, patron: pat })} />
                    <Mini t="✕" label={"Quitar " + e.nombre} onPress={() => cambiar((p) => { p.dias[di].ejercicios.splice(i, 1); })} />
                  </View>
                );
              })}
              <Pressable onPress={() => setPicker({ dia: di, idx: null, patron: null })} style={s.add} accessibilityRole="button"><Text style={s.addT}>+ Agregar ejercicio</Text></Pressable>
            </Tarjeta>
          ))}
          <Boton tipo="borde" onPress={() => cambiar((p) => { p.dias.push({ id: "d" + Date.now(), nombre: "Día nuevo", diasSemana: [], movilidadMin: "6–8 min", movilidad: p.dias[0]?.movilidad || [], ejercicios: [] }); })}>+ Agregar día</Boton>
          <Boton onPress={guardar}>Guardar cambios</Boton>
        </View>
      </ScrollView>

      <Modal visible={!!picker} animationType="slide" onRequestClose={() => setPicker(null)} transparent={false}>
        <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: ins.top + 10 }}>
          <View style={s.bar}>
            <Pressable onPress={() => { setPicker(null); setBusca(""); }} style={s.barBtn}><Text style={s.cancel}>Cerrar</Text></Pressable>
            <Text style={s.barT}>{picker?.patron ? GRUPOS[picker.patron] : "Elegí un ejercicio"}</Text>
            <Pressable onPress={() => picker && setPicker({ ...picker, patron: null })} style={s.barBtn}><Text style={s.save}>{picker?.patron ? "Ver todos" : ""}</Text></Pressable>
          </View>
          <TextInput value={busca} onChangeText={setBusca} placeholder="Buscar…" placeholderTextColor={C.soft} style={[s.input, { marginHorizontal: 16 }]} />
          <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 60 }}>
            {lista.map((e) => (
              <Pressable key={e.id} onPress={() => elegir(e)} style={s.pick} accessibilityRole="button">
                <View style={{ flex: 1 }}>
                  <Text style={s.ejT}>{e.nombre}</Text>
                  <Text style={s.ejD}>{GRUPOS[e.patron]}{lugar && !e.lugar.includes(lugar) ? " · no es para donde entrenás" : ""}</Text>
                </View>
                <Text style={s.addT}>Elegir</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  bar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: C.line, backgroundColor: C.bg },
  barBtn: { minWidth: 80, minHeight: 44, justifyContent: "center" },
  barT: { color: C.ink, fontFamily: F.titulo, fontSize: 22 },
  cancel: { color: C.soft, fontFamily: F.fuerte, fontSize: 15 },
  save: { color: C.acc, fontFamily: F.fuerte, fontSize: 15, textAlign: "right" },
  nota: { color: C.warn, fontFamily: F.medio, fontSize: 14, marginBottom: 10 },
  lbl: { color: C.soft, fontFamily: F.fuerte, fontSize: 13, marginTop: 4 },
  input: { color: C.ink, fontFamily: F.medio, fontSize: 17, backgroundColor: C.card, borderRadius: 12, borderWidth: 2, borderColor: C.line, padding: 12, marginTop: 8 },
  diaHead: { flexDirection: "row", alignItems: "center", gap: 8 },
  diaNom: { flex: 1, color: C.ink, fontFamily: F.titulo, fontSize: 24, paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: C.line },
  semana: { flexDirection: "row", gap: 6, marginTop: 12, flexWrap: "wrap" },
  wd: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: C.line, alignItems: "center", justifyContent: "center" },
  wdOn: { backgroundColor: C.acc, borderColor: C.acc },
  wdT: { color: C.soft, fontFamily: F.fuerte, fontSize: 13 },
  ej: { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.line },
  ejT: { color: C.ink, fontFamily: F.medio, fontSize: 15 },
  ejD: { color: C.soft, fontFamily: F.texto, fontSize: 12, marginTop: 2 },
  mini: { width: 34, height: 40, borderRadius: 10, backgroundColor: C.card2, alignItems: "center", justifyContent: "center" },
  miniT: { color: C.ink, fontFamily: F.fuerte, fontSize: 16 },
  add: { minHeight: 48, justifyContent: "center", marginTop: 4 },
  addT: { color: C.acc, fontFamily: F.fuerte, fontSize: 15 },
  pick: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.line, padding: 14, marginBottom: 8, minHeight: 56 },
});
