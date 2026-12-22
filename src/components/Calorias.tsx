// Contador de calorías: anillo con lo que comiste hoy contra tu meta, y formas rápidas de sumar comida.
import { router } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { hoyISO } from "../lib/fechas";
import { calcular, COMUNES, kcalPlato, platoDe, porcionComida, slots, type Registrado } from "../lib/nutricion";
import { useApp } from "../lib/store";
import { C, F } from "../lib/tema";
import { toque } from "./ui";

const ACirculo = Animated.createAnimatedComponent(Circle);
const hoyIdx = () => (new Date().getDay() + 6) % 7;

/** Lo de hoy y la meta del día (si completó sus datos de comida). */
export function useCalorias() {
  const app = useApp();
  const c = app.comida;
  const meta = useMemo(() => (c.perfil ? calcular(c.perfil).kcal : 0), [c.perfil]);
  const lista = c.diario?.[hoyISO()] || [];
  const total = lista.reduce((a, x) => a + x.kcal, 0);
  const guardar = (fn: (l: Registrado[]) => Registrado[]) => app.editarComida((cc) => {
    const d = { ...(cc.diario || {}) };
    d[hoyISO()] = fn(d[hoyISO()] || []);
    const dias = Object.keys(d).sort().slice(-30);
    return { ...cc, diario: Object.fromEntries(dias.map((k) => [k, d[k]])) };
  });
  const sumar = (x: Omit<Registrado, "id"> & { id?: string }) => { toque(); guardar((l) => [...l, { id: (x.id || "m") + "-" + Date.now(), n: x.n, kcal: Math.round(x.kcal) }]); };
  const quitar = (id: string) => { toque(); guardar((l) => l.filter((y) => y.id !== id)); };
  return { meta, lista, total, sumar, quitar };
}

export function Anillo({ total, meta, size = 120 }: { total: number; meta: number; size?: number }) {
  const r = size / 2 - 9, L = 2 * Math.PI * r;
  const pct = meta ? Math.min(1, total / meta) : total ? 1 : 0;
  const anim = useRef(new Animated.Value(0)).current;
  const [num, setNum] = useState(0);
  useEffect(() => {
    Animated.timing(anim, { toValue: pct, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    const desde = num, t0 = Date.now();
    const id = setInterval(() => {
      const k = Math.min(1, (Date.now() - t0) / 700);
      setNum(Math.round(desde + (total - desde) * (1 - Math.pow(1 - k, 3))));
      if (k >= 1) clearInterval(id);
    }, 30);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total, meta]);
  const pasado = meta && total > meta;
  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size} style={{ position: "absolute", transform: [{ rotate: "-90deg" }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={C.card2} strokeWidth={12} fill="none" />
        <ACirculo cx={size / 2} cy={size / 2} r={r} stroke={pasado ? C.warn : C.acc} strokeWidth={12} fill="none" strokeLinecap="round"
          strokeDasharray={`${L} ${L}`} strokeDashoffset={anim.interpolate({ inputRange: [0, 1], outputRange: [L, 0] })} />
      </Svg>
      <Text style={[s.anN, { fontSize: size / 4.2 }]}>{num.toLocaleString("es-AR")}</Text>
      <Text style={s.anD}>{meta ? `de ${meta.toLocaleString("es-AR")}` : "kcal"}</Text>
    </View>
  );
}

/** Tarjeta chica del inicio. */
export function CaloriasInicio() {
  const k = useCalorias();
  const queda = k.meta - k.total;
  return (
    <Pressable onPress={() => { toque(); router.push({ pathname: "/comida", params: { registrar: "1" } }); }} accessibilityRole="button" style={s.card}>
      <Anillo total={k.total} meta={k.meta} size={104} />
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={s.t}>Calorías de hoy</Text>
        <Text style={s.p}>{!k.meta ? "Completá tus datos en Alimentación para saber tu meta." : queda >= 0 ? `Te quedan ${queda.toLocaleString("es-AR")} kcal.` : `Te pasaste ${(-queda).toLocaleString("es-AR")} kcal. Mañana se compensa.`}</Text>
        <View style={s.mas}><Text style={s.masT}>+ Sumar comida</Text></View>
      </View>
    </Pressable>
  );
}

/** Contador completo (pestaña Comida). */
export function ContadorCalorias() {
  const app = useApp();
  const k = useCalorias();
  const p = app.comida.perfil;
  const calc = useMemo(() => (p ? calcular(p) : null), [p]);
  const [nombre, setNombre] = useState("");
  const [kcal, setKcal] = useState("");
  const [todas, setTodas] = useState(false);
  const menu = p && calc ? slots(p.comidas).map((sl) => {
    const pl = platoDe(p, hoyIdx(), sl, app.comida.elecciones);
    return pl ? { id: "menu-" + sl.id, n: `${sl.nombre}: ${pl.nombre}`, kcal: kcalPlato(pl, porcionComida(calc, sl)) } : null;
  }).filter(Boolean) as Registrado[] : [];
  const yaComio = (id: string) => k.lista.some((x) => x.id.startsWith(id + "-"));
  const manual = () => {
    const n = parseInt(kcal, 10);
    if (!(n > 0 && n < 5000)) return;
    k.sumar({ n: nombre.trim() || "Comida", kcal: n }); setNombre(""); setKcal("");
  };

  return (
    <View style={[s.card, { flexDirection: "column", alignItems: "stretch", gap: 12 }]}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
        <Anillo total={k.total} meta={k.meta} size={124} />
        <View style={{ flex: 1 }}>
          <Text style={s.t}>Contador de hoy</Text>
          <Text style={s.p}>{k.meta ? (k.total <= k.meta ? `Te quedan ${(k.meta - k.total).toLocaleString("es-AR")} kcal para tu meta.` : `Te pasaste ${(k.total - k.meta).toLocaleString("es-AR")} kcal.`) : "Sumá lo que comés hoy."}</Text>
        </View>
      </View>

      {menu.length ? <Text style={s.sub}>De tu menú de hoy</Text> : null}
      {menu.map((m) => {
        const hecho = yaComio(m.id);
        return (
          <Pressable key={m.id} accessibilityRole="checkbox" accessibilityState={{ checked: hecho }}
            onPress={() => hecho ? k.quitar(k.lista.find((x) => x.id.startsWith(m.id + "-"))!.id) : k.sumar(m)} style={[s.fila, hecho && { borderColor: C.acc }]}>
            <View style={[s.check, hecho && { backgroundColor: C.acc, borderColor: C.acc }]}>{hecho ? <Text style={{ color: C.bg, fontFamily: F.fuerte }}>✓</Text> : null}</View>
            <Text style={[s.filaT, hecho && { color: C.soft }]} numberOfLines={2}>{m.n}</Text>
            <Text style={s.kc}>{m.kcal}</Text>
          </Pressable>
        );
      })}

      <Text style={s.sub}>¿Comiste otra cosa? Tocala</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {(todas ? COMUNES : COMUNES.slice(0, 8)).map((x) => (
          <Pressable key={x.id} onPress={() => k.sumar(x)} style={s.chip}><Text style={s.chipT}>{x.n} · {x.kcal}</Text></Pressable>
        ))}
        <Pressable onPress={() => setTodas(!todas)} style={[s.chip, { borderColor: C.acc }]}><Text style={[s.chipT, { color: C.acc }]}>{todas ? "Ver menos" : "Ver más…"}</Text></Pressable>
      </View>
      <Text style={s.nota}>Calorías aproximadas por porción típica (tablas del USDA y etiquetas habituales).</Text>

      <View style={{ flexDirection: "row", gap: 8 }}>
        <TextInput value={nombre} onChangeText={setNombre} placeholder="Qué comiste" placeholderTextColor={C.soft} style={[s.in, { flex: 1 }]} />
        <TextInput value={kcal} onChangeText={(v) => setKcal(v.replace(/\D/g, "").slice(0, 4))} placeholder="kcal" placeholderTextColor={C.soft} keyboardType="number-pad" style={[s.in, { width: 80 }]} onSubmitEditing={manual} />
        <Pressable onPress={manual} style={s.sumar}><Text style={s.sumarT}>+</Text></Pressable>
      </View>

      {k.lista.length ? <Text style={s.sub}>Hoy anotaste</Text> : null}
      {k.lista.map((x) => (
        <View key={x.id} style={s.reg}>
          <Text style={[s.filaT, { flex: 1 }]} numberOfLines={1}>{x.n}</Text>
          <Text style={s.kc}>{x.kcal}</Text>
          <Pressable onPress={() => k.quitar(x.id)} hitSlop={8} accessibilityLabel={"Quitar " + x.n}><Text style={{ color: C.soft, fontSize: 16 }}>✕</Text></Pressable>
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  card: { flexDirection: "row", alignItems: "center", gap: 16, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 20, padding: 16, marginTop: 12 },
  t: { color: C.ink, fontFamily: F.titulo, fontSize: 21, textTransform: "uppercase" },
  p: { color: C.soft, fontFamily: F.texto, fontSize: 13, lineHeight: 18 },
  sub: { color: C.ink, fontFamily: F.fuerte, fontSize: 14, marginTop: 4 },
  nota: { color: C.soft, fontFamily: F.texto, fontSize: 11, lineHeight: 15 },
  anN: { color: C.ink, fontFamily: F.titulo },
  anD: { color: C.soft, fontFamily: F.semi, fontSize: 12, marginTop: -2 },
  mas: { alignSelf: "flex-start", backgroundColor: C.acc, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 6, marginTop: 4 },
  masT: { color: C.bg, fontFamily: F.fuerte, fontSize: 13 },
  fila: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: C.card2, borderWidth: 1, borderColor: C.line, borderRadius: 14, padding: 12 },
  check: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: C.soft, alignItems: "center", justifyContent: "center" },
  filaT: { flex: 1, color: C.ink, fontFamily: F.medio, fontSize: 14 },
  kc: { color: C.acc, fontFamily: F.titulo, fontSize: 18 },
  chip: { borderWidth: 1, borderColor: C.line, backgroundColor: C.card2, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 8 },
  chipT: { color: C.ink, fontFamily: F.medio, fontSize: 13 },
  in: { backgroundColor: C.card2, borderWidth: 1, borderColor: C.line, borderRadius: 12, color: C.ink, fontFamily: F.medio, fontSize: 15, paddingHorizontal: 12, paddingVertical: 10 },
  sumar: { width: 46, borderRadius: 12, backgroundColor: C.acc, alignItems: "center", justifyContent: "center" },
  sumarT: { color: C.bg, fontFamily: F.titulo, fontSize: 28 },
  reg: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: C.line },
});
