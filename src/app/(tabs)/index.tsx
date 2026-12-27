// Inicio: la bienvenida con todo el menú de la app.
import { router } from "expo-router";
import React, { useEffect, useRef } from "react";
import { Animated, Easing, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AguaHoy, ConsejoDelDia, TuSemana } from "../../components/InicioVivo";
import { CaloriasInicio } from "../../components/Calorias";
import { RachaInicio } from "../../components/Logros";
import { IcoComida, IcoDesafio, IcoGuia, IcoMedida, IcoPro, IcoProgreso, IcoRutina, IcoSuper, IcoTienda } from "../../components/Iconos";
import { toque } from "../../components/ui";
import { contar } from "../../lib/contar";
import { usePro } from "../../lib/proCtx";
import { useApp } from "../../lib/store";
import { C, F } from "../../lib/tema";

const TIENDA = "https://plenafit.com.ar/#tienda";

/** Cada bloque entra desde abajo, uno detrás del otro. */
function Entra({ i, children }: { i: number; children: React.ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 480, delay: 80 + i * 70, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(); }, [v, i]);
  return <Animated.View style={{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [28, 0] }) }] }}>{children}</Animated.View>;
}

/** Late suave, para llamar la atención sin molestar. */
function Late({ children }: { children: React.ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
    ]));
    a.start(); return () => a.stop();
  }, [v]);
  return <Animated.View style={{ transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "-6deg"] }) }] }}>{children}</Animated.View>;
}

const saludo = () => { const h = new Date().getHours(); return h < 6 ? "Buenas noches" : h < 13 ? "Buen día" : h < 20 ? "Buenas tardes" : "Buenas noches"; };

function Opcion({ ico, t, d, onPress, grande }: { ico: React.ReactNode; t: string; d: string; onPress: () => void; grande?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={() => { toque(); onPress(); }}
      style={({ pressed }) => [s.op, grande && s.opGrande, pressed && { transform: [{ scale: 0.98 }], borderColor: C.acc }]}>
      <View style={[s.ico, grande && { backgroundColor: C.acc }]}>{grande ? <Late>{ico}</Late> : ico}</View>
      <View style={{ flex: grande ? 1 : undefined }}>
        <Text style={[s.opT, grande && { fontSize: 26 }]}>{t}</Text>
        <Text style={s.opD}>{d}</Text>
      </View>
    </Pressable>
  );
}

export default function Inicio() {
  const app = useApp();
  const pro = usePro();
  const ins = useSafeAreaInsets();
  if (!app.listo) return <View style={{ flex: 1, backgroundColor: C.bg }} />;
  const nombre = app.datos.perfil?.nombre?.trim();
  const dia = app.plan ? app.plan.dias.find((d) => d.id === app.diaSugerido()) : null;
  const rutina = () => router.push(app.plan ? "/hoy" : "/bienvenida");
  const tienda = () => {
    contar("tienda-desde-app");
    if (Platform.OS === "web") window.open(TIENDA, "_blank"); else Linking.openURL(TIENDA);
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: ins.top + 20, paddingBottom: 40 }}>
      <View style={{ maxWidth: 560, width: "100%", alignSelf: "center" }}>
        <View style={s.marca}>
          <View style={s.logo}><Text style={s.logoT}>P</Text><View style={s.punto} /></View>
          <Text style={s.marcaT}>PLENA <Text style={{ color: C.acc }}>FIT</Text></Text>
          <View style={{ flex: 1 }} />
          <Pressable onPress={() => router.push("/cuenta")} style={[s.pill, { backgroundColor: "transparent", borderWidth: 1, borderColor: C.line, marginRight: 6 }]} accessibilityRole="button" accessibilityLabel={pro.sesion ? "Mi cuenta" : "Entrar o crear cuenta"}>
            <Text style={[s.pillT, { color: pro.sesion ? C.acc : C.soft }]}>{pro.sesion ? "👤 Mi cuenta" : "👤 Entrar"}</Text>
          </Pressable>
          {pro.estado === "activo"
            ? <View style={s.pill}><Text style={s.pillT}>PRO</Text></View>
            : <Pressable onPress={() => router.push("/pro")} style={[s.pill, { backgroundColor: "transparent", borderWidth: 1, borderColor: C.line }]}><Text style={[s.pillT, { color: C.soft }]}>{pro.diasPrueba > 0 ? `${pro.diasPrueba} días gratis` : "Pasate a Pro"}</Text></Pressable>}
        </View>

        {pro.estado !== "activo" && pro.diasPrueba > 0 && pro.diasPrueba <= 3 && (
          <Pressable onPress={() => router.push("/pro")} style={s.finPrueba} accessibilityRole="button">
            <Text style={s.finPruebaT}>⏳ {pro.diasPrueba === 1 ? "Mañana termina" : `Te quedan ${pro.diasPrueba} días de`} tu prueba gratis. Pasate a Pro y no pierdas tu racha ›</Text>
          </Pressable>
        )}

        <Entra i={0}><Text style={s.hola}>{saludo()}{nombre ? `, ${nombre}` : ""} 👋</Text>
        <Text style={s.h1}>{nombre ? "¿Qué hacemos" : "Entrená y comé"}{"\n"}<Text style={{ color: C.acc }}>{nombre ? "hoy?" : "a tu medida."}</Text></Text></Entra>

        <Entra i={1}><Opcion grande ico={<IcoRutina color={C.bg} size={38} />} t="Mi rutina"
          d={dia ? `Hoy: ${dia.nombre}` : "Armala en 2 minutos: ejercicios, series y pesos para vos."} onPress={rutina} /></Entra>

        <Entra i={2}>
          <Pressable onPress={() => { toque(); router.push("/tecnica"); }} accessibilityRole="button" style={({ pressed }) => [s.tec, pressed && { transform: [{ scale: 0.98 }] }]}>
            <Text style={{ fontSize: 30 }}>📷</Text>
            <View style={{ flex: 1 }}>
              <Text style={s.opT}>Revisá tu técnica</Text>
              <Text style={s.opD}>La cámara cuenta tus reps y te avisa qué corregir.</Text>
            </View>
            <Text style={s.nuevo}>NUEVO</Text>
          </Pressable>
        </Entra>

        <Entra i={3}><TuSemana /></Entra>
        <Entra i={4}><RachaInicio /></Entra>
        <Entra i={4}><CaloriasInicio /></Entra>
        <Entra i={5}><AguaHoy /></Entra>

        <Entra i={6}>
          <View style={s.grid}>
            <Opcion ico={<IcoComida />} t="Alimentación" d="Tu plan de comidas" onPress={() => router.push("/comida")} />
            <Opcion ico={<IcoSuper />} t="Lista del súper" d="Lo de la semana" onPress={() => router.push({ pathname: "/comida", params: { super: "1" } })} />
            <Opcion ico={<IcoTienda />} t="Tienda" d="Lo que necesitás para entrenar" onPress={tienda} />
            <Opcion ico={<IcoDesafio />} t="Desafíos 30 días" d="Flexiones, abdomen, piernas" onPress={() => router.push("/desafios")} />
            <Opcion ico={<IcoMedida />} t="Medidas y fotos" d="Tu cuerpo semana a semana" onPress={() => router.push("/progreso")} />
            <Opcion ico={<IcoProgreso />} t="Progreso" d="Pesos, racha y medallas" onPress={() => router.push("/progreso")} />
            <Opcion ico={<IcoPro />} t="Plena Pro" d={pro.estado === "activo" ? "Tu cuenta" : "Todo sin límites"} onPress={() => router.push("/pro")} />
            <Opcion ico={<IcoGuia />} t="Cómo se usa" d="La guía en 1 minuto" onPress={() => router.push("/guia")} />
          </View>
        </Entra>

        <Entra i={7}><ConsejoDelDia /></Entra>

        <Text style={s.aviso}>Las rutinas y planes son orientativos y no reemplazan a un profesor, médico o nutricionista. Ante dolor o lesión, consultá.</Text>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  finPrueba: { backgroundColor: C.acc, borderRadius: 14, padding: 14, marginBottom: 16 },
  finPruebaT: { color: C.bg, fontWeight: "800", fontSize: 15, lineHeight: 20 },
  marca: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 26 },
  logo: { width: 44, height: 44, borderRadius: 12, backgroundColor: C.bg, borderWidth: 1, borderColor: C.line, alignItems: "center", justifyContent: "center", flexDirection: "row" },
  logoT: { color: C.acc, fontFamily: F.titulo, fontSize: 28 },
  punto: { width: 7, height: 7, borderRadius: 4, backgroundColor: C.ink, alignSelf: "flex-end", marginBottom: 11, marginLeft: 1 },
  marcaT: { color: C.ink, fontFamily: F.titulo, fontSize: 24, letterSpacing: 1 },
  pill: { backgroundColor: C.acc, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 6 },
  pillT: { color: C.bg, fontFamily: F.fuerte, fontSize: 12 },
  hola: { color: C.soft, fontFamily: F.fuerte, fontSize: 16, marginBottom: 6 },
  tec: { flexDirection: "row", alignItems: "center", gap: 14, backgroundColor: C.card, borderWidth: 1, borderColor: C.acc, borderRadius: 20, padding: 16, marginTop: 12 },
  nuevo: { color: C.bg, backgroundColor: C.acc, fontFamily: F.fuerte, fontSize: 10, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99, overflow: "hidden" },
  h1: { color: C.ink, fontFamily: F.titulo, fontSize: 46, lineHeight: 48, textTransform: "uppercase", marginBottom: 22 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 12 },
  op: { flexGrow: 1, flexBasis: "45%", backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 20, padding: 16, gap: 12, minHeight: 150 },
  opGrande: { flexGrow: 0, flexBasis: "auto", flexDirection: "row", alignItems: "center", minHeight: 0, padding: 20, backgroundColor: C.accSoft, borderColor: C.acc },
  ico: { width: 58, height: 58, borderRadius: 16, backgroundColor: C.card2, alignItems: "center", justifyContent: "center" },
  opT: { color: C.ink, fontFamily: F.titulo, fontSize: 21, textTransform: "uppercase" },
  opD: { color: C.soft, fontFamily: F.texto, fontSize: 13, lineHeight: 18, marginTop: 2 },
  aviso: { color: C.soft, fontFamily: F.texto, fontSize: 12, lineHeight: 17, marginTop: 24 },
});
