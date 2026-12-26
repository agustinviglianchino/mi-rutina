// Pantalla de PLENA FIT Pro: entrar con el mail, suscribirse con Mercado Pago y ver el estado.
import { router } from "expo-router";
import React, { useState } from "react";
import { ActivityIndicator, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PRO_PRECIO } from "../lib/config";
import { linkDePago, pedirLink } from "../lib/pro";
import { usePro } from "../lib/proCtx";
import { C, F } from "../lib/tema";
import { Boton, Tarjeta } from "./ui";

const precio = "$" + PRO_PRECIO.toLocaleString("es-AR");
const VENTAJAS = [
  "Tu plan completo de 4 semanas, con la progresión de pesos semana a semana",
  "Armá planes nuevos y cambiá ejercicios cuando quieras",
  "Menú de la semana, contador de calorías y lista del súper",
  "Cámara que revisa tu técnica y desafíos de 30 días",
  "Medidas, fotos de progreso, racha y medallas",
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
  const [enviado, setEnviado] = useState(false);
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
    await pedirLink(m, volverURL()); setMail(m); setEnviado(true);
  });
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
          <Text style={s.titulo}>{bloqueado ? (pro.totalPrueba >= 30 ? "Terminó tu mes gratis" : `Terminaron tus ${pro.totalPrueba} días gratis`) : pro.diasPrueba > 0 ? `Te quedan ${pro.diasPrueba} días gratis` : "Pasate a Pro"}</Text>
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
          <Text style={s.h}>Creá tu cuenta (o entrá)</Text>
          {!enviado ? (
            <>
              <Text style={s.p}>Sin contraseña: te mandamos un link al mail.</Text>
              <TextInput style={s.in} value={mail} onChangeText={setMail} placeholder="tu@mail.com" placeholderTextColor={C.soft} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
              <Boton onPress={mandar} disabled={cargando}>Mandarme el link</Boton>
            </>
          ) : (
            <>
              <Text style={s.p}>Te mandamos un mail a <Text style={{ color: C.ink }}>{mail}</Text>. Abrilo <Text style={{ color: C.ink }}>en este mismo celular</Text> y tocá el link: volvés acá con tu cuenta lista.</Text>
              <Text style={[s.chico, { marginTop: 8 }]}>¿No llegó? Revisá Spam o Promociones. Puede tardar un par de minutos.</Text>
              <Pressable onPress={() => { setEnviado(false); setMsg(""); }}><Text style={s.link}>Usar otro mail o reenviar</Text></Pressable>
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

      {pro.avisoLink ? <Text style={[s.msg, { color: C.acc }]}>{pro.avisoLink}</Text> : null}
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
  link: { color: C.acc, fontFamily: F.fuerte, fontSize: 14, textAlign: "center", marginTop: 10 },
  msg: { color: C.warn, fontFamily: F.medio, fontSize: 14, textAlign: "center" },
});
