// Panel del profe: su lista de alumnos, la rutina de cada uno y si están entrenando.
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Boton, Tarjeta, toque } from "../components/ui";
import { contar } from "../lib/contar";
import { haceCuanto, linkAlumno, profeActivar, profeAlumnos, profeNuevo, profeYo, type AlumnoFila } from "../lib/profe";
import { usePro } from "../lib/proCtx";
import { C, F } from "../lib/tema";

export default function PanelProfe() {
  const pro = usePro();
  const ins = useSafeAreaInsets();
  const [yo, setYo] = useState<{ nombre: string } | null | undefined>(undefined);
  const [alumnos, setAlumnos] = useState<AlumnoFila[] | null>(null);
  const [nombre, setNombre] = useState("");
  const [nuevo, setNuevo] = useState("");
  const [err, setErr] = useState("");
  const [ocupado, setOcupado] = useState(false);

  const cargar = useCallback(async () => {
    if (!pro.sesion) return;
    setErr("");
    try {
      const p = await profeYo(); setYo(p);
      if (p) setAlumnos(await profeAlumnos());
    } catch (e) { setErr((e as Error).message === "SIN_SESION" ? "Tu sesión venció. Entrá de nuevo a tu cuenta." : (e as Error).message); }
  }, [pro.sesion]);
  useFocusEffect(useCallback(() => { cargar(); }, [cargar]));

  const activar = async () => {
    if (!nombre.trim() || ocupado) return;
    setOcupado(true); setErr("");
    try { await profeActivar(nombre.trim()); contar("profe-activo"); await cargar(); } catch (e) { setErr((e as Error).message); }
    setOcupado(false);
  };
  const agregar = async () => {
    if (!nuevo.trim() || ocupado) return;
    setOcupado(true); setErr("");
    try { const a = await profeNuevo(nuevo.trim()); contar("profe-alumno"); setNuevo(""); router.push(`/editar?modo=panel&id=${a.id}`); } catch (e) { setErr((e as Error).message); }
    setOcupado(false);
  };
  const mandar = (a: AlumnoFila) => {
    contar("profe-whatsapp");
    const txt = `Hola ${a.nombre}! Te armé tu rutina en Plena 💪 Abrila acá, creá tu cuenta y anotá tus kilos en cada serie. Así veo cómo venís: ${linkAlumno(a.codigo)}`;
    Linking.openURL("https://wa.me/?text=" + encodeURIComponent(txt));
  };

  const estado = (a: AlumnoFila) => !a.rutina ? { t: "Falta armar su rutina", c: C.warn }
    : !a.vinculado ? { t: "Todavía no abrió el link (o no creó su cuenta)", c: C.soft }
    : a.total === 0 ? { t: "Ya tiene la rutina · todavía no entrenó", c: C.soft }
    : { t: `Último entreno: ${haceCuanto(a.ultimo)} · esta semana: ${a.semana}`, c: a.semana > 0 ? C.acc : C.warn };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: ins.top + 20, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
      <View style={{ maxWidth: 620, width: "100%", alignSelf: "center" }}>
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} style={{ minHeight: 44, justifyContent: "center" }}><Text style={s.atras}>‹ Volver</Text></Pressable>
        <Text style={s.chip}>🏋️ PANEL DEL PROFE</Text>

        {!pro.sesion ? (
          <View>
            <Text style={s.h2}>Tus alumnos, en un solo lugar</Text>
            <Text style={s.p}>Armale la rutina a cada alumno, mandásela por WhatsApp y mirá si está entrenando y cuánto levanta.</Text>
            <Tarjeta><Text style={s.p}>Para usar el panel necesitás una cuenta (gratis, con tu mail).</Text></Tarjeta>
            <Boton onPress={() => router.push("/cuenta?nuevo=1&volver=/profe")}>Crear mi cuenta</Boton>
            <Pressable onPress={() => router.push("/cuenta?volver=/profe")} style={{ minHeight: 44, justifyContent: "center" }}><Text style={s.link}>Ya tengo cuenta: entrar</Text></Pressable>
          </View>
        ) : yo === undefined && !err ? <ActivityIndicator color={C.acc} style={{ marginTop: 60 }} />
        : yo === null ? (
          <View>
            <Text style={s.h2}>Activá tu panel de profe</Text>
            <Text style={s.p}>Vas a poder cargar a tus alumnos, armarle la rutina a cada uno, mandársela por WhatsApp y ver si entrenan.</Text>
            <Text style={s.lbl}>Tu nombre (lo ven tus alumnos)</Text>
            <TextInput style={s.in} value={nombre} onChangeText={(v) => setNombre(v.slice(0, 40))} placeholder="Ej.: Profe Juli" placeholderTextColor={C.soft} onSubmitEditing={activar} />
            {err ? <Text style={s.err}>{err}</Text> : null}
            <Boton onPress={activar} disabled={ocupado || !nombre.trim()}>Activar mi panel</Boton>
          </View>
        ) : (
          <View>
            <Text style={s.h2}>{yo ? `Hola, ${yo.nombre}` : "Tu panel"}</Text>
            <Text style={s.p}>Agregá un alumno, armale la rutina y mandásela por WhatsApp. Cuando la abre y crea su cuenta, acá ves si entrena y cuánto levanta. Si le cambiás la rutina, le llega sola.</Text>

            <Tarjeta>
              <Text style={s.h3}>Agregar alumno</Text>
              <TextInput style={s.in} value={nuevo} onChangeText={(v) => setNuevo(v.slice(0, 40))} placeholder="Nombre del alumno" placeholderTextColor={C.soft} onSubmitEditing={agregar} />
              <Boton onPress={agregar} disabled={ocupado || !nuevo.trim()}>Agregar y armar su rutina</Boton>
            </Tarjeta>
            {err ? <Text style={s.err}>{err}</Text> : null}

            <Text style={s.h3b}>Tus alumnos {alumnos ? `(${alumnos.length})` : ""}</Text>
            {alumnos === null ? <ActivityIndicator color={C.acc} style={{ marginTop: 20 }} /> : null}
            {alumnos && !alumnos.length ? <Text style={s.p}>Todavía no agregaste alumnos.</Text> : null}
            {alumnos?.map((a) => {
              const e = estado(a);
              return (
                <Tarjeta key={a.id}>
                  <Pressable onPress={() => { toque(); router.push(`/alumno?id=${a.id}`); }} accessibilityRole="button">
                    <Text style={s.nom}>{a.nombre} ›</Text>
                    <Text style={[s.est, { color: e.c }]}>{e.t}</Text>
                  </Pressable>
                  <View style={s.fila}>
                    <Pressable onPress={() => router.push(`/editar?modo=panel&id=${a.id}`)} style={s.mini} accessibilityRole="button"><Text style={s.miniT}>{a.rutina ? "Editar rutina" : "Armar rutina"}</Text></Pressable>
                    {a.rutina ? <Pressable onPress={() => mandar(a)} style={[s.mini, s.miniOn]} accessibilityRole="button"><Text style={[s.miniT, { color: C.bg }]}>WhatsApp</Text></Pressable> : null}
                  </View>
                </Tarjeta>
              );
            })}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  atras: { color: C.soft, fontFamily: F.fuerte, fontSize: 16 },
  chip: { color: C.acc, fontFamily: F.fuerte, fontSize: 13, letterSpacing: 1, marginTop: 8 },
  h2: { color: C.ink, fontFamily: F.titulo, fontSize: 36, lineHeight: 38, marginTop: 6 },
  h3: { color: C.ink, fontFamily: F.titulo, fontSize: 22 },
  h3b: { color: C.ink, fontFamily: F.titulo, fontSize: 26, marginTop: 22 },
  p: { color: C.soft, fontFamily: F.texto, fontSize: 15, lineHeight: 22, marginTop: 8 },
  lbl: { color: C.ink, fontFamily: F.fuerte, fontSize: 14, marginTop: 16 },
  in: { color: C.ink, fontFamily: F.medio, fontSize: 17, backgroundColor: C.card, borderRadius: 14, borderWidth: 2, borderColor: C.line, padding: 14, marginTop: 8 },
  err: { color: C.warn, fontFamily: F.medio, fontSize: 14, marginTop: 12 },
  link: { color: C.acc, fontFamily: F.fuerte, fontSize: 14, textAlign: "center" },
  nom: { color: C.ink, fontFamily: F.titulo, fontSize: 22 },
  est: { fontFamily: F.medio, fontSize: 14, marginTop: 4 },
  fila: { flexDirection: "row", gap: 8, marginTop: 12 },
  mini: { flex: 1, minHeight: 44, borderRadius: 12, borderWidth: 2, borderColor: C.line, alignItems: "center", justifyContent: "center" },
  miniOn: { backgroundColor: C.acc, borderColor: C.acc },
  miniT: { color: C.ink, fontFamily: F.fuerte, fontSize: 14 },
});
