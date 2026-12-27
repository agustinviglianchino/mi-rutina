// El alumno abre el link que le mandó su profe: ve la rutina y la empieza.
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Boton, Tarjeta } from "../components/ui";
import { contar } from "../lib/contar";
import { DIAS } from "../lib/fechas";
import { leerRutina } from "../lib/rutinaLink";
import { usePro } from "../lib/proCtx";
import { useApp } from "../lib/store";
import { C, F } from "../lib/tema";
import type { Plan } from "../lib/tipos";

export default function RutinaDelProfe() {
  const app = useApp();
  const pro = usePro();
  const ins = useSafeAreaInsets();
  const c = String(useLocalSearchParams<{ c?: string }>().c || "");
  const [r, setR] = useState<{ plan: Plan; profe: string | null } | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!c) { setError("Falta el código de la rutina. Pedile a tu profe que te mande el link de nuevo."); return; }
    leerRutina(c).then((x) => { setR(x); contar("rutina-profe-abierta"); }).catch((e) => setError(e.message));
  }, [c]);
  const empezar = () => {
    if (!r) return;
    app.guardarPlan({ ...r.plan, profe: true, semanas: 52 });
    contar("rutina-profe-empezada");
    // Sin cuenta, le ofrecemos crearla para no perder la rutina (puede decir "Ahora no").
    router.replace(pro.sesion ? "/hoy" : "/cuenta?nuevo=1&volver=/hoy");
  };
  const total = r ? r.plan.dias.reduce((n, d) => n + d.ejercicios.length, 0) : 0;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: ins.top + 24, paddingBottom: 60 }}>
      <View style={{ maxWidth: 560, width: "100%", alignSelf: "center" }}>
        {!r && !error ? <ActivityIndicator color={C.acc} style={{ marginTop: 80 }} /> : null}
        {error ? (
          <View>
            <Text style={s.h2}>Uy</Text>
            <Text style={s.p}>{error}</Text>
            <Boton onPress={() => router.replace("/")}>Ir a Plena</Boton>
          </View>
        ) : null}
        {r ? (
          <View>
            <Text style={s.chip}>📋 RUTINA DE TU PROFE</Text>
            <Text style={s.h2}>{r.profe ? r.profe + " te mandó tu rutina" : "Te mandaron tu rutina"}</Text>
            <Text style={s.p}>{r.plan.nombre} · {r.plan.dias.length} {r.plan.dias.length === 1 ? "día" : "días"} · {total} {total === 1 ? "ejercicio" : "ejercicios"}. Con Plena anotás los kilos de cada serie, tenés el cronómetro de descanso y ves cuánto mejorás.</Text>
            {r.plan.dias.map((d) => (
              <Tarjeta key={d.id}>
                <Text style={s.dia}>{d.nombre}</Text>
                {d.diasSemana.length ? <Text style={s.sem}>{d.diasSemana.map((w) => DIAS[w]).join(" · ")}</Text> : null}
                {d.ejercicios.map((e, i) => (
                  <View key={e.id + i} style={s.ej}>
                    <Text style={s.ejT}>{e.nombre}</Text>
                    <Text style={s.ejD}>{e.series} × {e.reps}{e.descanso ? " · " + e.descanso + " s" : ""}{e.inicioKg ? " · " + e.inicioKg + " kg" : ""}{e.sugerido ? " · " + e.sugerido : ""}</Text>
                  </View>
                ))}
              </Tarjeta>
            ))}
            {app.plan ? <Text style={s.aviso}>Ya tenés una rutina en Plena: esta la reemplaza. Tus kilos anotados no se borran.</Text> : null}
            <Boton onPress={empezar}>Empezar con esta rutina</Boton>
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  chip: { color: C.acc, fontFamily: F.fuerte, fontSize: 13, letterSpacing: 1, marginBottom: 8 },
  h2: { color: C.ink, fontFamily: F.titulo, fontSize: 36, lineHeight: 38 },
  p: { color: C.soft, fontFamily: F.texto, fontSize: 16, lineHeight: 23, marginTop: 10, marginBottom: 8 },
  dia: { color: C.ink, fontFamily: F.titulo, fontSize: 24 },
  sem: { color: C.acc, fontFamily: F.fuerte, fontSize: 13, marginTop: 2, marginBottom: 6 },
  ej: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.line },
  ejT: { color: C.ink, fontFamily: F.medio, fontSize: 15 },
  ejD: { color: C.soft, fontFamily: F.texto, fontSize: 13, marginTop: 2 },
  aviso: { color: C.warn, fontFamily: F.medio, fontSize: 14, marginTop: 14 },
});
