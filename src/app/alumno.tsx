// Panel del profe: progreso de un alumno (entrenos y kilos por ejercicio).
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Boton, Tarjeta } from "../components/ui";
import { haceCuanto, linkAlumno, profeBorrar, profeDetalle, type AlumnoDetalle } from "../lib/profe";
import { C, F } from "../lib/tema";

const fecha = (f: string) => { const [, m, d] = f.slice(0, 10).split("-"); return `${Number(d)}/${Number(m)}`; };

export default function Alumno() {
  const ins = useSafeAreaInsets();
  const id = String(useLocalSearchParams<{ id?: string }>().id || "");
  const [d, setD] = useState<AlumnoDetalle | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => { profeDetalle(id).then(setD).catch((e) => setErr((e as Error).message === "SIN_SESION" ? "Entrá de nuevo a tu cuenta." : (e as Error).message)); }, [id]);

  const nombres: Record<string, string> = {};
  d?.rutina?.dias.forEach((di) => di.ejercicios.forEach((e) => { nombres[e.id] = e.nombre; }));
  const kilos = d ? Object.entries(d.pesos).filter(([, v]) => v.length).map(([k, v]) => ({ nombre: nombres[k] || k.replace(/^propio-/, "").replace(/-/g, " "), ini: v[0], fin: v[v.length - 1], n: v.length })) : [];

  const borrar = async () => {
    const ok = Platform.OS === "web" ? confirm(`¿Sacar a ${d?.alumno.nombre} de tu lista? Su link deja de funcionar.`) : await new Promise<boolean>((r) => Alert.alert("Sacar alumno", "Su link deja de funcionar.", [{ text: "Cancelar", onPress: () => r(false) }, { text: "Sacar", style: "destructive", onPress: () => r(true) }]));
    if (!ok) return;
    try { await profeBorrar(id); router.replace("/profe"); } catch (e) { setErr((e as Error).message); }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: ins.top + 20, paddingBottom: 60 }}>
      <View style={{ maxWidth: 620, width: "100%", alignSelf: "center" }}>
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace("/profe"))} style={{ minHeight: 44, justifyContent: "center" }}><Text style={s.atras}>‹ Mis alumnos</Text></Pressable>
        {err ? <Text style={s.err}>{err}</Text> : null}
        {!d && !err ? <ActivityIndicator color={C.acc} style={{ marginTop: 60 }} /> : null}
        {d ? (
          <View>
            <Text style={s.h2}>{d.alumno.nombre}</Text>
            <Text style={s.p}>{!d.alumno.vinculado ? "Todavía no abrió el link o no creó su cuenta. Cuando lo haga, acá vas a ver sus entrenos y sus kilos." : d.registro.length ? `Entrenó ${d.registro.length} ${d.registro.length === 1 ? "vez" : "veces"} · último: ${haceCuanto(d.registro[0].fecha)}` : "Ya tiene la rutina, pero todavía no anotó ningún entreno."}</Text>

            <Boton onPress={() => router.push(`/editar?modo=panel&id=${id}`)}>{d.rutina ? "Editar su rutina" : "Armar su rutina"}</Boton>
            {d.rutina ? <Boton tipo="borde" onPress={() => Linking.openURL("https://wa.me/?text=" + encodeURIComponent(`Hola ${d.alumno.nombre}! Tu rutina en Plena 💪: ${linkAlumno(d.alumno.codigo)}`))}>Mandar link por WhatsApp</Boton> : null}

            {kilos.length ? <Text style={s.h3}>Kilos por ejercicio</Text> : null}
            {kilos.length ? (
              <Tarjeta>
                {kilos.map((k) => {
                  const dif = Math.round((k.fin.kg - k.ini.kg) * 10) / 10;
                  return (
                    <View key={k.nombre} style={s.fila}>
                      <Text style={s.ej} numberOfLines={1}>{k.nombre}</Text>
                      <Text style={s.kg}>{k.ini.kg} → {k.fin.kg} kg</Text>
                      <Text style={[s.dif, { color: dif > 0 ? C.acc : C.soft }]}>{dif > 0 ? `+${dif}` : dif === 0 ? "=" : dif}</Text>
                    </View>
                  );
                })}
              </Tarjeta>
            ) : null}

            {d.registro.length ? <Text style={s.h3}>Últimos entrenos</Text> : null}
            {d.registro.length ? (
              <Tarjeta>
                {d.registro.map((r, i) => (
                  <View key={r.fecha + i} style={s.reg}>
                    <Text style={s.regT}>{fecha(r.fecha)} · {r.dia} · {r.series} series{r.energia ? ` · energía ${r.energia}/5` : ""}</Text>
                    {r.molestias ? <Text style={s.mol}>⚠️ {r.molestias}</Text> : null}
                  </View>
                ))}
              </Tarjeta>
            ) : null}

            <Pressable onPress={borrar} style={{ minHeight: 44, justifyContent: "center", marginTop: 20 }}><Text style={s.borrar}>Sacar de mi lista</Text></Pressable>
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  atras: { color: C.soft, fontFamily: F.fuerte, fontSize: 16 },
  h2: { color: C.ink, fontFamily: F.titulo, fontSize: 38, lineHeight: 40, marginTop: 8 },
  h3: { color: C.ink, fontFamily: F.titulo, fontSize: 24, marginTop: 24 },
  p: { color: C.soft, fontFamily: F.texto, fontSize: 15, lineHeight: 22, marginTop: 6, marginBottom: 6 },
  err: { color: C.warn, fontFamily: F.medio, fontSize: 14, marginTop: 12 },
  fila: { flexDirection: "row", alignItems: "center", paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.line, gap: 8 },
  ej: { flex: 1, color: C.ink, fontFamily: F.medio, fontSize: 15 },
  kg: { color: C.soft, fontFamily: F.medio, fontSize: 14 },
  dif: { fontFamily: F.fuerte, fontSize: 15, minWidth: 44, textAlign: "right" },
  reg: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.line },
  regT: { color: C.ink, fontFamily: F.medio, fontSize: 14 },
  mol: { color: C.warn, fontFamily: F.texto, fontSize: 13, marginTop: 3 },
  borrar: { color: C.warn, fontFamily: F.fuerte, fontSize: 14, textAlign: "center" },
});
