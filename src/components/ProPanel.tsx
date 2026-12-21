// Pantalla de PLENA FIT Pro: entrar con el mail, suscribirse con Mercado Pago y ver el estado.
import { router } from "expo-router";
import React, { useState } from "react";
import { ActivityIndicator, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PRO_PRECIO } from "../lib/config";
import { entrarConCodigo, linkDePago, pedirCodigo } from "../lib/pro";
import { usePro } from "../lib/proCtx";
import { C, F } from "../lib/tema";
import { Boton, Tarjeta } from "./ui";

const precio = "$" + PRO_PRECIO.toLocaleString("es-AR");
const VENTAJAS = [
  "Tu plan completo de 4 semanas, con la progresión de pesos semana a semana",
  "Armá planes nuevos y cambiá ejercicios cuando quieras",
  "Menú de la semana y lista del súper sin límites",
  "Tus datos guardados en tu cuenta: cambiás de celu y no perdés nada",
];

function volverURL() {
  if (Platform.OS !== "web") return "https://plenafit.com.ar/app/pro";
  const base = location.pathname.split("/")[1] || "app";
  return `${location.origin}/${base}/pro`;
}

export function ProPanel({ bloqueado }: { bloqueado?: boolean }) {
  const pro = usePro();
  const ins = useSafeAreaInsets();
  const [mail, setMail] = useState(pro.sesion?.email || "");
  const [paso, setPaso] = useState<"mail" | "codigo">("mail");
  const [codigo, setCodigo] = useState("");
  const [mailMP, setMailMP] = useState("");
  const [cargando, setCargando] = useState(false);
  const [msg, setMsg] = useState("");

  const hacer = async (fn: () => Promise<void>) => {
    setMsg(""); setCargando(true);
    try { await fn(); } catch (e) {
      const m = String((e as Error)?.message || e);
      setMsg(/fetch|network|load failed/i.test(m) ? "No pudimos conectarnos. Revisá tu internet y probá de nuevo." : m);
    }
    setCargando(false);
  };
  const mandar = () => hacer(async () => {
    const m = mail.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)) throw new Error("Escribí un mail válido.");
    await pedirCodigo(m); setMail(m); setPaso("codigo");
    setMsg("Te mandamos un código de 6 números. Revisá también Spam o Promociones.");
  });
  const entrar = () => hacer(async () => { const s = await entrarConCodigo(mail, codigo); await pro.entro(s); setMsg(""); });
  const pagar = () => hacer(async () => {
    const link = await linkDePago(pro.sesion!, (mailMP || pro.sesion!.email).trim(), volverURL());
    if (Platform.OS === "web") location.href = link; else await Linking.openURL(link);
  });
  const revisar = () => hacer(async () => {
    const e = await pro.revisar();
    if (e !== "activo") setMsg(e === "pendiente" ? "Todavía no nos llegó el pago. Si recién pagaste, esperá un minuto y tocá de nuevo." : "No encontramos una suscripción activa.");
  });

  const activo = pro.estado === "activo";
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: ins.top + 20, paddingBottom: 60, gap: 16 }}>
      {!bloqueado && <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}><Text style={s.volver}>‹ Volver</Text></Pressable>}
      <View style={s.marca}><View style={s.logo}><Text style={s.logoT}>P</Text><View style={s.punto} /></View><Text style={s.marcaT}>PLENA <Text style={{ color: C.acc }}>PRO</Text></Text></View>

      {activo ? (
        <Tarjeta ok>
          <Text style={s.h}>¡Sos Pro! 💪</Text>
          <Text style={s.p}>Tenés todo desbloqueado y tus datos se guardan en tu cuenta ({pro.sesion?.email}).</Text>
          <Text style={[s.p, { marginTop: 8 }]}>Para cancelar, entrá a Mercado Pago → Tu perfil → Suscripciones. Seguís siendo Pro hasta que termine el mes pago.</Text>
        </Tarjeta>
      ) : (
        <>
          <Text style={s.titulo}>{bloqueado ? "Terminaron tus 14 días gratis" : pro.diasPrueba > 0 ? `Te quedan ${pro.diasPrueba} días gratis` : "Pasate a Pro"}</Text>
          <Text style={s.p}>{bloqueado ? "Para seguir entrenando con tu plan, pasate a Pro. Tus datos siguen guardados." : "Probá todo gratis. Después, seguí con Pro:"}</Text>
          <Tarjeta>
            {VENTAJAS.map((v) => <Text key={v} style={s.item}><Text style={{ color: C.acc }}>✓ </Text>{v}</Text>)}
            <Text style={s.precio}>{precio}<Text style={s.mes}> / mes</Text></Text>
            <Text style={s.chico}>Se cobra con Mercado Pago todos los meses. Cancelás cuando quieras.</Text>
          </Tarjeta>
        </>
      )}

      {!pro.sesion ? (
        <Tarjeta>
          <Text style={s.h}>{paso === "mail" ? "1. Creá tu cuenta (o entrá)" : "2. Escribí el código"}</Text>
          {paso === "mail" ? (
            <>
              <Text style={s.p}>Sin contraseña: te mandamos un código al mail.</Text>
              <TextInput style={s.in} value={mail} onChangeText={setMail} placeholder="tu@mail.com" placeholderTextColor={C.soft} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
              <Boton onPress={mandar} disabled={cargando}>Mandarme el código</Boton>
            </>
          ) : (
            <>
              <Text style={s.p}>Lo mandamos a {mail}.</Text>
              <TextInput style={[s.in, s.cod]} value={codigo} onChangeText={(t) => setCodigo(t.replace(/\D/g, "").slice(0, 6))} placeholder="000000" placeholderTextColor={C.soft} keyboardType="number-pad" autoComplete="one-time-code" maxLength={6} />
              <Boton onPress={entrar} disabled={cargando || codigo.length < 6}>Entrar</Boton>
              <Pressable onPress={() => { setPaso("mail"); setCodigo(""); setMsg(""); }}><Text style={s.link}>Usar otro mail</Text></Pressable>
            </>
          )}
        </Tarjeta>
      ) : !activo ? (
        <Tarjeta>
          <Text style={s.h}>Suscribite con Mercado Pago</Text>
          <Text style={s.p}>Cuenta: {pro.sesion.email}</Text>
          <Text style={[s.p, { marginTop: 6 }]}>Mail de tu cuenta de Mercado Pago (si es otro):</Text>
          <TextInput style={s.in} value={mailMP} onChangeText={setMailMP} placeholder={pro.sesion.email} placeholderTextColor={C.soft} autoCapitalize="none" keyboardType="email-address" />
          <Boton onPress={pagar} disabled={cargando}>{`Suscribirme por ${precio}/mes`}</Boton>
          <Boton tipo="borde" onPress={revisar} disabled={cargando}>Ya pagué, revisar</Boton>
        </Tarjeta>
      ) : null}

      {cargando && <ActivityIndicator color={C.acc} />}
      {msg ? <Text style={s.msg}>{msg}</Text> : null}
      {pro.sesion && <Pressable onPress={() => hacer(pro.salir)}><Text style={s.link}>Cerrar sesión</Text></Pressable>}
      <Text style={s.chico}>Plena no da consejo médico. Ante dolor o lesión, consultá a un profesional.</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  volver: { color: C.soft, fontFamily: F.fuerte, fontSize: 15 },
  marca: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: { width: 40, height: 40, borderRadius: 11, backgroundColor: C.bg, borderWidth: 1, borderColor: C.line, alignItems: "center", justifyContent: "center", flexDirection: "row" },
  logoT: { color: C.acc, fontFamily: F.titulo, fontSize: 26 },
  punto: { width: 7, height: 7, borderRadius: 4, backgroundColor: C.ink, alignSelf: "flex-end", marginBottom: 10, marginLeft: 1 },
  marcaT: { color: C.ink, fontFamily: F.titulo, fontSize: 24, letterSpacing: 1 },
  titulo: { color: C.ink, fontFamily: F.titulo, fontSize: 40, lineHeight: 42, textTransform: "uppercase" },
  h: { color: C.ink, fontFamily: F.fuerte, fontSize: 18, marginBottom: 6 },
  p: { color: C.soft, fontFamily: F.texto, fontSize: 15, lineHeight: 21 },
  item: { color: C.ink, fontFamily: F.medio, fontSize: 15, lineHeight: 22, marginBottom: 8 },
  precio: { color: C.acc, fontFamily: F.titulo, fontSize: 44, marginTop: 8 },
  mes: { color: C.soft, fontFamily: F.semi, fontSize: 20 },
  chico: { color: C.soft, fontFamily: F.texto, fontSize: 12, lineHeight: 17 },
  in: { backgroundColor: C.card2, borderWidth: 1, borderColor: C.line, borderRadius: 12, color: C.ink, fontFamily: F.medio, fontSize: 16, padding: 14, marginVertical: 10 },
  cod: { fontFamily: F.titulo, fontSize: 30, letterSpacing: 10, textAlign: "center" },
  link: { color: C.acc, fontFamily: F.fuerte, fontSize: 14, textAlign: "center", marginTop: 10 },
  msg: { color: C.warn, fontFamily: F.medio, fontSize: 14, textAlign: "center" },
});
