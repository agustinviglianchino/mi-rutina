// Racha, medallas, festejo al terminar, recordatorio y productos para tu rutina.
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, Linking, Modal, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { paraTuRutina } from "../data/tienda";
import { compartirLogro } from "../lib/compartir";
import { contar } from "../lib/contar";
import { listarFotos } from "../lib/fotos";
import { medallas, metaSemanal, racha, type Medalla } from "../lib/logros";
import { descargarRecordatorio } from "../lib/recordatorio";
import { useApp } from "../lib/store";
import { C, F } from "../lib/tema";
import { Boton, toque } from "./ui";

export function useLogros() {
  const app = useApp();
  const [fotos, setFotos] = useState(0);
  useEffect(() => { listarFotos().then((f) => setFotos(f.length)); }, [app.datos.registro.length]);
  const meta = metaSemanal(app.datos, app.plan?.dias.length || 0);
  const r = racha(app.datos, meta);
  const lista = medallas(app.datos, meta, fotos);
  return { meta, racha: r, medallas: lista, ganadas: lista.filter((m) => m.ok), nombre: app.datos.perfil?.nombre?.trim() || "" };
}

function Fuego({ size = 34 }: { size?: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true })]));
    a.start(); return () => a.stop();
  }, [v]);
  return <Animated.Text style={{ fontSize: size, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.15] }) }, { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -3] }) }] }}>🔥</Animated.Text>;
}

/** Tarjeta del inicio: racha de semanas + medallas ganadas. */
export function RachaInicio() {
  const l = useLogros();
  const [msg, setMsg] = useState("");
  const n = l.racha.semanas;
  return (
    <View style={s.card}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <Fuego />
        <View style={{ flex: 1 }}>
          <Text style={s.t}>{n ? `Racha de ${n} ${n === 1 ? "semana" : "semanas"}` : "Arrancá tu racha"}</Text>
          <Text style={s.p}>{n ? "Semanas seguidas cumpliendo tus días. ¡No la cortes!" : `Cumplí tus ${l.meta} días esta semana y prendé el fuego.`}</Text>
        </View>
      </View>
      <Pressable onPress={() => router.push("/progreso")} style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 12 }} accessibilityRole="button" accessibilityLabel="Ver medallas">
        {l.medallas.slice(0, 10).map((m) => (
          <View key={m.id} style={[s.med, !m.ok && { opacity: 0.25 }]}><Text style={{ fontSize: 20 }}>{m.e}</Text></View>
        ))}
        <View style={[s.med, { width: "auto", paddingHorizontal: 10 }]}><Text style={s.medN}>{l.ganadas.length}/{l.medallas.length}</Text></View>
      </Pressable>
      {Platform.OS === "web" && (n || l.ganadas.length) ? (
        <Pressable onPress={async () => { toque(); setMsg(await compartirLogro({ emoji: n ? "🔥" : l.ganadas[l.ganadas.length - 1].e, grande: n ? String(n) : String(l.ganadas.length), titulo: n ? (n === 1 ? "semana de racha" : "semanas de racha") : "medallas ganadas", sub: "Entrenando con mi rutina a medida", nombre: l.nombre })); }} style={s.share}>
          <Text style={s.shareT}>📸 Compartir en historias</Text>
        </Pressable>
      ) : null}
      {msg ? <Text style={[s.p, { marginTop: 6 }]}>{msg}</Text> : null}
    </View>
  );
}

/** Todas las medallas (pestaña Progreso). */
export function Medallas() {
  const l = useLogros();
  const [ver, setVer] = useState<Medalla | null>(null);
  return (
    <View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 10 }}>
        {l.medallas.map((m) => (
          <Pressable key={m.id} onPress={() => { toque(); setVer(m); }} style={[s.medG, !m.ok && { opacity: 0.3 }]} accessibilityLabel={m.t}>
            <Text style={{ fontSize: 30 }}>{m.ok ? m.e : "🔒"}</Text>
            <Text style={s.medT} numberOfLines={2}>{m.t}</Text>
          </Pressable>
        ))}
      </View>
      {ver ? <Text style={[s.p, { marginTop: 10, color: C.ink }]}>{ver.e} <Text style={{ fontFamily: F.fuerte }}>{ver.t}:</Text> {ver.d}. {ver.ok ? "¡Ganada!" : "Todavía no."}</Text> : null}
    </View>
  );
}

/** Festejo al terminar el entrenamiento, con medallas nuevas y botón para compartir. */
export function Festejo({ visible, onCerrar }: { visible: boolean; onCerrar: () => void }) {
  const app = useApp();
  const l = useLogros();
  const [msg, setMsg] = useState("");
  const anim = useRef(new Animated.Value(0)).current;
  const vistas = app.datos.medallasVistas || [];
  const nuevas = l.ganadas.filter((m) => !vistas.includes(m.id));
  useEffect(() => {
    if (!visible) return;
    anim.setValue(0);
    Animated.spring(anim, { toValue: 1, friction: 5, useNativeDriver: true }).start();
    contar("entreno-terminado");
  }, [visible, anim]);
  const cerrar = () => { app.editar((d) => ({ ...d, medallasVistas: [...new Set([...(d.medallasVistas || []), ...l.ganadas.map((m) => m.id)])] })); setMsg(""); onCerrar(); };
  const total = app.datos.registro.length;
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={cerrar}>
      <View style={s.fondo}>
        <Animated.View style={[s.modal, { transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }) }], opacity: anim }]}>
          <Text style={{ fontSize: 64, textAlign: "center" }}>{nuevas[0]?.e || "💪"}</Text>
          <Text style={[s.t, { textAlign: "center", fontSize: 34 }]}>¡Entrenamiento terminado!</Text>
          <Text style={[s.p, { textAlign: "center", fontSize: 15 }]}>Llevás {total} {total === 1 ? "entrenamiento" : "entrenamientos"} · esta semana {l.racha.estaSemana} de {l.meta}{l.racha.semanas ? ` · 🔥 ${l.racha.semanas} ${l.racha.semanas === 1 ? "semana" : "semanas"} de racha` : ""}.</Text>
          {nuevas.length ? (
            <View style={{ gap: 6, marginTop: 6 }}>
              <Text style={[s.p, { color: C.acc, fontFamily: F.fuerte, textAlign: "center" }]}>{nuevas.length === 1 ? "¡Medalla nueva!" : `¡${nuevas.length} medallas nuevas!`}</Text>
              {nuevas.slice(0, 3).map((m) => <Text key={m.id} style={[s.p, { color: C.ink, textAlign: "center" }]}>{m.e} {m.t}</Text>)}
            </View>
          ) : null}
          {Platform.OS === "web" ? (
            <Boton onPress={async () => setMsg(await compartirLogro(nuevas[0]
              ? { emoji: nuevas[0].e, grande: String(total), titulo: nuevas[0].t, sub: nuevas[0].d, nombre: l.nombre }
              : { emoji: "💪", grande: String(total), titulo: total === 1 ? "entrenamiento" : "entrenamientos", sub: l.racha.semanas ? `🔥 ${l.racha.semanas} semanas de racha` : "Entrenando con mi rutina a medida", nombre: l.nombre }))}>
              📸 Compartir en historias
            </Boton>
          ) : null}
          {msg ? <Text style={[s.p, { textAlign: "center" }]}>{msg}</Text> : null}
          <Boton tipo="borde" onPress={cerrar}>Listo</Boton>
        </Animated.View>
      </View>
    </Modal>
  );
}

const HORAS = ["07:00", "08:00", "12:00", "18:00", "19:00", "20:00"];
/** Recordatorio en la agenda del celular, los días de su rutina. */
export function Recordatorio() {
  const app = useApp();
  const [hora, setHora] = useState("19:00");
  const [listo, setListo] = useState(false);
  if (Platform.OS !== "web" || !app.plan) return null;
  const dias = [...new Set(app.plan.dias.flatMap((d) => d.diasSemana))].sort();
  return (
    <View style={s.card}>
      <Text style={s.t}>⏰ Que no se te pase</Text>
      <Text style={s.p}>Te agendamos un aviso en el celular los días que entrenás. Elegí la hora:</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginVertical: 10 }}>
        {HORAS.map((h) => (
          <Pressable key={h} onPress={() => { toque(); setHora(h); }} style={[s.chip, hora === h && { backgroundColor: C.acc, borderColor: C.acc }]}>
            <Text style={[s.chipT, hora === h && { color: C.bg }]}>{h}</Text>
          </Pressable>
        ))}
      </View>
      <Boton onPress={() => { descargarRecordatorio(dias, hora); setListo(true); }}>Agregar a mi agenda</Boton>
      {listo ? <Text style={[s.p, { marginTop: 8 }]}>Abrí el archivo que se descargó y tocá "Agregar" en tu calendario. Listo: te avisa solo.</Text> : null}
    </View>
  );
}

/** Productos de la tienda que tienen sentido para su rutina. */
export function ParaTuRutina() {
  const app = useApp();
  const prods = paraTuRutina(app.datos.perfil);
  if (!prods.length) return null;
  return (
    <View style={s.card}>
      <Text style={s.t}>Para tu rutina</Text>
      <Text style={s.p}>Lo que más te sirve para entrenar como dice tu plan.</Text>
      <View style={{ gap: 8, marginTop: 10 }}>
        {prods.map((p) => (
          <Pressable key={p.id} onPress={() => { contar("tienda-rutina-" + p.id); Linking.openURL(p.link); }} style={s.prod} accessibilityRole="link">
            <Text style={{ fontSize: 28 }}>{p.e}</Text>
            <View style={{ flex: 1 }}><Text style={s.prodT}>{p.n}</Text><Text style={s.p}>{p.d}</Text></View>
            <Text style={s.ver}>Ver ›</Text>
          </Pressable>
        ))}
      </View>
      <Text style={[s.p, { fontSize: 11, marginTop: 8 }]}>Links de Mercado Libre. Si comprás, Plena recibe una pequeña comisión y a vos no te cuesta más.</Text>
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 20, padding: 16, marginTop: 12 },
  t: { color: C.ink, fontFamily: F.titulo, fontSize: 22, textTransform: "uppercase" },
  p: { color: C.soft, fontFamily: F.texto, fontSize: 13, lineHeight: 18 },
  med: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.card2, alignItems: "center", justifyContent: "center" },
  medN: { color: C.acc, fontFamily: F.fuerte, fontSize: 13 },
  medG: { width: "30%", flexGrow: 1, alignItems: "center", gap: 4, backgroundColor: C.card2, borderRadius: 16, paddingVertical: 12, paddingHorizontal: 6 },
  medT: { color: C.ink, fontFamily: F.medio, fontSize: 11, textAlign: "center" },
  share: { marginTop: 12, alignSelf: "flex-start", backgroundColor: C.accSoft, borderRadius: 99, paddingHorizontal: 14, paddingVertical: 8 },
  shareT: { color: C.acc, fontFamily: F.fuerte, fontSize: 13 },
  fondo: { flex: 1, backgroundColor: "rgba(0,0,0,.75)", justifyContent: "center", padding: 20 },
  modal: { backgroundColor: C.card, borderRadius: 28, borderWidth: 1, borderColor: C.acc, padding: 22, gap: 12, maxWidth: 440, width: "100%", alignSelf: "center" },
  chip: { borderWidth: 1, borderColor: C.line, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 7, backgroundColor: C.card2 },
  chipT: { color: C.ink, fontFamily: F.fuerte, fontSize: 13 },
  prod: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: C.card2, borderRadius: 14, padding: 12 },
  prodT: { color: C.ink, fontFamily: F.fuerte, fontSize: 14 },
  ver: { color: C.acc, fontFamily: F.fuerte, fontSize: 13 },
});
