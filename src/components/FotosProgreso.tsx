// Fotos de progreso con antes/después que se desliza. Se guardan solo en este celular.
import React, { useEffect, useState } from "react";
import { Image, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { corta, hoyISO } from "../lib/fechas";
import { borrarFoto, elegirFoto, guardarFoto, listarFotos, type Foto } from "../lib/fotos";
import { C, F } from "../lib/tema";
import { Boton, toque } from "./ui";

export function FotosProgreso() {
  const [fotos, setFotos] = useState<(Foto & { url: string })[]>([]);
  const [corte, setCorte] = useState(50);
  const [ancho, setAncho] = useState(300);
  const [a, setA] = useState(0);
  const [b, setB] = useState(-1);
  const [cargando, setCargando] = useState(false);
  const cargar = async () => {
    const f = await listarFotos();
    setFotos((viejas) => { viejas.forEach((x) => URL.revokeObjectURL(x.url)); return f.map((x) => ({ ...x, url: URL.createObjectURL(x.img) })); });
  };
  useEffect(() => { if (Platform.OS === "web") cargar(); }, []);
  if (Platform.OS !== "web") return null;

  const sumar = async () => {
    const file = await elegirFoto(); if (!file) return;
    setCargando(true);
    try { await guardarFoto(file, hoyISO()); await cargar(); setB(-1); } finally { setCargando(false); }
  };
  const antes = fotos[a], despues = fotos[b < 0 ? fotos.length - 1 : b];
  const alto = Math.round(ancho * 4 / 3);
  const mover = (x: number) => setCorte(Math.max(0, Math.min(100, (x / ancho) * 100)));

  return (
    <View style={s.card}>
      <Text style={s.p}>Una foto por semana, misma luz y misma pose. Solo se guardan en este celular: no se suben a ningún lado.</Text>
      {fotos.length >= 2 && antes && despues && antes.id !== despues.id ? (
        <View style={{ marginTop: 12 }} onLayout={(e) => setAncho(e.nativeEvent.layout.width)}>
          <View style={{ width: ancho, height: alto, borderRadius: 18, overflow: "hidden", backgroundColor: "#000" }}
            onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true}
            onResponderGrant={(e) => mover(e.nativeEvent.locationX)} onResponderMove={(e) => mover(e.nativeEvent.locationX)}>
            <Image source={{ uri: despues.url }} style={StyleSheet.absoluteFill} resizeMode="cover" />
            <View style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${corte}%`, overflow: "hidden" }}>
              <Image source={{ uri: antes.url }} style={{ width: ancho, height: alto }} resizeMode="cover" />
            </View>
            <View pointerEvents="none" style={{ position: "absolute", top: 0, bottom: 0, left: `${corte}%`, width: 3, marginLeft: -1.5, backgroundColor: C.acc }} />
            <View pointerEvents="none" style={[s.tira, { left: `${corte}%` }]}><Text style={{ color: C.bg, fontFamily: F.fuerte }}>‹ ›</Text></View>
            <Text style={[s.et, { left: 10 }]}>ANTES · {corta(antes.fecha)}</Text>
            <Text style={[s.et, { right: 10 }]}>AHORA · {corta(despues.fecha)}</Text>
          </View>
          <Text style={[s.p, { textAlign: "center", marginTop: 6 }]}>Deslizá el dedo sobre la foto para comparar.</Text>
        </View>
      ) : null}
      {fotos.length ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
          {fotos.map((f, i) => {
            const esA = i === a, esB = i === (b < 0 ? fotos.length - 1 : b);
            return (
              <Pressable key={f.id} onPress={() => { toque(); if (i < (b < 0 ? fotos.length - 1 : b)) setA(i); else setB(i); }}
                onLongPress={async () => { if (confirm("¿Borrar esta foto?")) { await borrarFoto(f.id); setA(0); setB(-1); cargar(); } }}
                style={[s.mini, (esA || esB) && { borderColor: C.acc }]}>
                <Image source={{ uri: f.url }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
                <Text style={s.miniF}>{corta(f.fecha)}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
      {fotos.length ? <Text style={[s.p, { fontSize: 11, marginTop: 6 }]}>Tocá una foto para compararla. Mantené apretado para borrarla.</Text> : null}
      <View style={{ marginTop: 12 }}><Boton onPress={sumar} disabled={cargando}>{cargando ? "Guardando…" : fotos.length ? "📸 Sumar la foto de esta semana" : "📸 Sacar mi foto de arranque"}</Boton></View>
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 20, padding: 16, marginTop: 10 },
  p: { color: C.soft, fontFamily: F.texto, fontSize: 13, lineHeight: 18 },
  tira: { position: "absolute", top: "50%", marginLeft: -22, marginTop: -18, width: 44, height: 36, borderRadius: 18, backgroundColor: C.acc, alignItems: "center", justifyContent: "center" },
  et: { position: "absolute", bottom: 10, color: C.ink, backgroundColor: "rgba(14,14,16,.75)", fontFamily: F.fuerte, fontSize: 11, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 99, overflow: "hidden" },
  mini: { width: 70, height: 93, borderRadius: 10, overflow: "hidden", borderWidth: 2, borderColor: "transparent", backgroundColor: C.card2 },
  miniF: { position: "absolute", bottom: 2, left: 0, right: 0, textAlign: "center", color: C.ink, fontFamily: F.fuerte, fontSize: 10, textShadowColor: "#000", textShadowRadius: 3 },
});
