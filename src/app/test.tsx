import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Demo } from "../components/Demo";
import { Boton, Tarjeta } from "../components/ui";
import { kgPrueba, PRUEBAS, refDesdePrueba, siguienteIntento } from "../lib/progresion";
import { useApp } from "../lib/store";
import { C, F } from "../lib/tema";

type Resp = "no" | "0" | "2" | "4" | "6";
const OPCIONES: { r: Resp; t: string; d: string }[] = [
  { r: "no", t: "No llegué", d: "a 10" },
  { r: "0", t: "0–1", d: "muy pesado" },
  { r: "2", t: "2–3", d: "justo" },
  { r: "4", t: "4–5", d: "liviano" },
  { r: "6", t: "6+", d: "muy liviano" },
];
const DESCANSO = 120;
const MAX_INTENTOS = 4;

export default function Test() {
  const app = useApp();
  const ins = useSafeAreaInsets();
  const perfil = app.datos.perfil ?? null;
  const [paso, setPaso] = useState(-1); // -1 intro, 0..2 pruebas, 3 resultado
  const [kg, setKg] = useState(0);
  const [intento, setIntento] = useState(1);
  const [resto, setResto] = useState(0);
  const [refs, setRefs] = useState<Record<string, number>>({});
  const [hallados, setHallados] = useState<Record<string, number>>({});

  useEffect(() => {
    if (resto <= 0) return;
    const t = setTimeout(() => setResto((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [resto]);

  const empezar = (i: number) => { setPaso(i); setIntento(1); setResto(0); if (i < PRUEBAS.length) setKg(kgPrueba(PRUEBAS[i], perfil)); };
  const responder = (r: Resp) => {
    const t = PRUEBAS[paso];
    const sig = siguienteIntento(kg, r);
    if (sig === null || intento >= MAX_INTENTOS) {
      // Si se pasó del último intento sin "justo", tomamos el peso estimado más prudente.
      const final = sig === null ? kg : r === "no" ? sig : kg;
      setRefs((x) => ({ ...x, [t.ref]: refDesdePrueba(t, final, sig === null ? r : "2") }));
      setHallados((x) => ({ ...x, [t.id]: final }));
      empezar(paso + 1);
      return;
    }
    setKg(sig); setIntento((x) => x + 1); setResto(DESCANSO);
  };
  const guardar = () => { app.aplicarTest(refs); router.back(); };

  const sinPesas = perfil?.lugar === "peso";
  const propia = app.datos.fuente === "propia" && !!app.datos.planPropio;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 16, paddingTop: ins.top + 16, paddingBottom: 60 }}>
      <View style={{ maxWidth: 640, width: "100%", alignSelf: "center" }}>
        <Pressable onPress={() => router.back()} accessibilityRole="button"><Text style={s.volver}>‹ Volver</Text></Pressable>

        {!propia || sinPesas ? (
          <View>
            <Text style={s.h1}>Test de pesos</Text>
            <Text style={s.p}>{sinPesas
              ? "Tu rutina es con el peso de tu cuerpo, así que no hace falta el test."
              : "El test sirve para las rutinas armadas con la encuesta. Armá tu rutina desde Plan → \"Armar una rutina nueva\" y después volvé acá."}</Text>
          </View>
        ) : paso === -1 ? (
          <View>
            <Text style={s.h1}>Test de pesos</Text>
            <Text style={s.p}>En unos 15 minutos descubrimos con cuánto peso empezar. Hacés 3 ejercicios con mancuernas y la app calcula el peso de todos los ejercicios de tu rutina.</Text>
            <Tarjeta>
              <Text style={s.t}>Cómo funciona</Text>
              <Text style={s.li}>1. Entrá en calor 5 minutos.</Text>
              <Text style={s.li}>2. Hacé 10 repeticiones con el peso que te decimos, con buena técnica.</Text>
              <Text style={s.li}>3. Contanos cuántas más podías hacer. Si te sobraron muchas, subimos el peso y probás de nuevo después de descansar.</Text>
              <Text style={s.li}>4. Con 2 o 3 intentos por ejercicio alcanza.</Text>
            </Tarjeta>
            <Text style={s.aviso}>No vayas al límite: si algo duele, cortá ahí. El test no reemplaza a un profesor.</Text>
            <Boton onPress={() => empezar(0)}>Empezar el test</Boton>
          </View>
        ) : paso < PRUEBAS.length ? (
          <View>
            <Text style={s.chip}>Ejercicio {paso + 1} de {PRUEBAS.length} · intento {intento}</Text>
            <Text style={s.h1}>{PRUEBAS[paso].nombre}</Text>
            <Text style={s.p}>{PRUEBAS[paso].detalle}</Text>
            <Demo id={PRUEBAS[paso].id} />
            {resto > 0 ? (
              <Tarjeta style={{ alignItems: "center" }}>
                <Text style={s.t}>Descansá</Text>
                <Text style={s.reloj}>{Math.floor(resto / 60)}:{String(resto % 60).padStart(2, "0")}</Text>
                <Text style={s.p}>Próximo intento: <Text style={{ color: C.acc, fontFamily: F.fuerte }}>{kg} kg</Text></Text>
                <Boton tipo="borde" onPress={() => setResto(0)}>Ya estoy listo</Boton>
              </Tarjeta>
            ) : (
              <View>
                <Tarjeta style={{ alignItems: "center" }}>
                  <Text style={s.p}>Hacé 10 repeticiones con</Text>
                  <Text style={s.kg}>{kg} kg</Text>
                </Tarjeta>
                <Text style={s.t}>¿Cuántas repeticiones más podías hacer?</Text>
                <View style={s.grilla}>
                  {OPCIONES.map((o) => (
                    <Pressable key={o.r} onPress={() => responder(o.r)} style={({ pressed }) => [s.op, pressed && { borderColor: C.acc }]} accessibilityRole="button" accessibilityLabel={o.t + " " + o.d}>
                      <Text style={s.opT}>{o.t}</Text>
                      <Text style={s.opD}>{o.d}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}
          </View>
        ) : (
          <View>
            <Text style={s.h1}>¡Listo! 💪</Text>
            <Text style={s.p}>Estos son tus pesos de referencia. Con esto calculamos el peso para arrancar en cada ejercicio de tu rutina.</Text>
            {PRUEBAS.map((t) => (
              <Tarjeta key={t.id}>
                <Text style={s.t}>{t.nombre}</Text>
                <Text style={s.p}>{hallados[t.id]} kg para 10 repeticiones</Text>
              </Tarjeta>
            ))}
            <Text style={s.aviso}>Igual, la primera vez que hagas cada ejercicio te vamos a preguntar cómo te fue para afinar el peso.</Text>
            <Boton onPress={guardar}>Guardar mis pesos</Boton>
            <Boton tipo="borde" onPress={() => empezar(0)}>Repetir el test</Boton>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  volver: { color: C.soft, fontFamily: F.medio, fontSize: 15, marginBottom: 12 },
  h1: { color: C.ink, fontFamily: F.titulo, fontSize: 34, marginBottom: 6 },
  p: { color: C.soft, fontFamily: F.texto, fontSize: 15, lineHeight: 22, marginBottom: 10 },
  t: { color: C.ink, fontFamily: F.fuerte, fontSize: 16, marginBottom: 8 },
  li: { color: C.soft, fontFamily: F.texto, fontSize: 14, lineHeight: 21, marginBottom: 6 },
  aviso: { color: C.soft, fontFamily: F.texto, fontSize: 13, lineHeight: 19, marginVertical: 12 },
  chip: { color: C.acc, fontFamily: F.fuerte, fontSize: 13, marginBottom: 6 },
  kg: { color: C.ink, fontFamily: F.titulo, fontSize: 56 },
  reloj: { color: C.ink, fontFamily: F.titulo, fontSize: 56, marginBottom: 4 },
  grilla: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 12 },
  op: { flexGrow: 1, flexBasis: "30%", minHeight: 64, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 14, alignItems: "center", justifyContent: "center", padding: 8 },
  opT: { color: C.ink, fontFamily: F.titulo, fontSize: 22 },
  opD: { color: C.soft, fontFamily: F.texto, fontSize: 12 },
});
