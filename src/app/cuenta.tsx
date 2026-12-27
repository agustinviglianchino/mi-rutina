// Mi cuenta: crear cuenta o entrar con mail y contraseña. Con la cuenta, los datos se guardan solos.
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Boton, Tarjeta, toque } from "../components/ui";
import { contar } from "../lib/contar";
import { cambiarClave, entrarConClave, recuperarClave, registrarse } from "../lib/pro";
import { usePro } from "../lib/proCtx";
import { C, F } from "../lib/tema";

const MAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export default function Cuenta() {
  const pro = usePro();
  const ins = useSafeAreaInsets();
  const q = useLocalSearchParams<{ volver?: string; nuevo?: string; nueva?: string }>();
  const volver = String(q.volver || "");
  const [modo, setModo] = useState<"crear" | "entrar" | "olvido" | "nueva">(q.nueva ? "nueva" : q.nuevo ? "crear" : "entrar");
  const [mail, setMail] = useState("");
  const [clave, setClave] = useState("");
  const [ver, setVer] = useState(false);
  const [msg, setMsg] = useState("");
  const [ok, setOk] = useState("");
  const [cargando, setCargando] = useState(false);

  const seguir = () => (volver.startsWith("/") ? router.replace(volver as never) : router.canGoBack() ? router.back() : router.replace("/"));
  const hacer = async () => {
    setMsg(""); setOk("");
    const m = mail.trim().toLowerCase();
    if (modo !== "nueva" && !MAIL.test(m)) { setMsg("Revisá el mail: parece que está mal escrito."); return; }
    if ((modo === "crear" || modo === "entrar" || modo === "nueva") && clave.length < 6) { setMsg("La contraseña tiene que tener al menos 6 caracteres."); return; }
    setCargando(true);
    try {
      if (modo === "crear") { const s = await registrarse(m, clave); await pro.entro(s); contar("cuenta-creada"); seguir(); }
      else if (modo === "entrar") { const s = await entrarConClave(m, clave); await pro.entro(s); contar("cuenta-entro"); seguir(); }
      else if (modo === "olvido") { await recuperarClave(m, volverURL()); setOk("Te mandamos un mail a " + m + ". Abrilo en este celular y elegí tu contraseña nueva. Si no llega, revisá Spam o Promociones."); }
      else if (modo === "nueva" && pro.sesion) { await cambiarClave(pro.sesion, clave); setOk("¡Listo! Ya cambiaste tu contraseña."); setModo("entrar"); }
    } catch (e) {
      const m = (e as Error).message;
      if (m === "CONFIRMAR") { setOk("¡Cuenta creada! Te mandamos un mail a " + mail.trim().toLowerCase() + ": tocá el link para confirmarla y después entrá con tu contraseña. Si no llega, revisá Spam o Promociones."); setModo("entrar"); }
      else setMsg(m);
    }
    setCargando(false);
  };

  const Tab = ({ id, t }: { id: "crear" | "entrar"; t: string }) => (
    <Pressable onPress={() => { toque(); setModo(id); setMsg(""); setOk(""); }} style={[s.tab, modo === id && s.tabOn]} accessibilityRole="tab" accessibilityState={{ selected: modo === id }}>
      <Text style={[s.tabT, modo === id && { color: C.bg }]}>{t}</Text>
    </Pressable>
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: ins.top + 20, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
      <View style={{ maxWidth: 520, width: "100%", alignSelf: "center" }}>
        <Pressable onPress={seguir} accessibilityRole="button" style={{ minHeight: 44, justifyContent: "center" }}><Text style={s.atras}>‹ {q.nuevo ? "Ahora no" : "Volver"}</Text></Pressable>

        {pro.sesion && modo !== "nueva" ? (
          <View>
            <Text style={s.h2}>Mi cuenta</Text>
            <Tarjeta>
              <Text style={s.p}>Entraste con <Text style={{ color: C.ink, fontFamily: F.fuerte }}>{pro.sesion.email}</Text>.</Text>
              <Text style={s.p}>✅ Tu rutina, tus kilos y tu progreso se guardan solos en tu cuenta. Si cambiás de celular, entrás con tu mail y contraseña y está todo.</Text>
            </Tarjeta>
            {ok ? <Text style={s.ok}>{ok}</Text> : null}
            <Boton onPress={seguir}>Seguir</Boton>
            <Boton tipo="borde" onPress={() => router.push("/profe")}>🏋️ Panel del profe</Boton>
            <Boton tipo="borde" onPress={() => { setModo("nueva"); setClave(""); setOk(""); setMsg(""); }}>Cambiar contraseña</Boton>
            <Pressable onPress={async () => { await pro.salir(); setModo("entrar"); }} style={{ minHeight: 44, justifyContent: "center" }}><Text style={s.link}>Cerrar sesión</Text></Pressable>
          </View>
        ) : (
          <View>
            <Text style={s.h2}>{modo === "nueva" ? "Tu contraseña nueva" : modo === "olvido" ? "¿Te olvidaste la contraseña?" : modo === "crear" ? "Creá tu cuenta" : "Entrá a tu cuenta"}</Text>
            <Text style={s.p}>{modo === "nueva" ? "Elegí una contraseña de al menos 6 caracteres." : modo === "olvido" ? "Poné tu mail y te mandamos un link para elegir una contraseña nueva." : "Así tu rutina, tus kilos y tu progreso quedan guardados aunque cambies de celular."}</Text>
            {modo === "crear" || modo === "entrar" ? <View style={s.tabs}><Tab id="crear" t="Crear cuenta" /><Tab id="entrar" t="Ya tengo cuenta" /></View> : null}
            {modo !== "nueva" ? (
              <>
                <Text style={s.lbl}>Mail</Text>
                <TextInput style={s.in} value={mail} onChangeText={setMail} placeholder="tu@mail.com" placeholderTextColor={C.soft} autoCapitalize="none" keyboardType="email-address" autoComplete="email" textContentType="emailAddress" />
              </>
            ) : null}
            {modo !== "olvido" ? (
              <>
                <Text style={s.lbl}>Contraseña</Text>
                <View>
                  <TextInput style={s.in} value={clave} onChangeText={setClave} secureTextEntry={!ver} placeholder="Al menos 6 caracteres" placeholderTextColor={C.soft} autoCapitalize="none"
                    autoComplete={modo === "entrar" ? "current-password" : "new-password"} textContentType={modo === "entrar" ? "password" : "newPassword"} onSubmitEditing={hacer} />
                  <Pressable onPress={() => setVer(!ver)} style={s.ver} accessibilityRole="button" accessibilityLabel={ver ? "Ocultar contraseña" : "Mostrar contraseña"}><Text style={s.verT}>{ver ? "Ocultar" : "Ver"}</Text></Pressable>
                </View>
              </>
            ) : null}
            {msg ? <Text style={s.err}>{msg}</Text> : null}
            {ok ? <Text style={s.ok}>{ok}</Text> : null}
            {cargando ? <ActivityIndicator color={C.acc} style={{ marginTop: 18 }} /> : (
              <Boton onPress={hacer}>{modo === "crear" ? "Crear mi cuenta" : modo === "entrar" ? "Entrar" : modo === "olvido" ? "Mandarme el mail" : "Guardar contraseña"}</Boton>
            )}
            {modo === "entrar" ? <Pressable onPress={() => { setModo("olvido"); setMsg(""); }} style={{ minHeight: 44, justifyContent: "center" }}><Text style={s.link}>¿Te olvidaste la contraseña?</Text></Pressable> : null}
            {modo === "olvido" ? <Pressable onPress={() => { setModo("entrar"); setMsg(""); setOk(""); }} style={{ minHeight: 44, justifyContent: "center" }}><Text style={s.link}>Volver a entrar</Text></Pressable> : null}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

function volverURL() {
  if (typeof location === "undefined") return "https://plenafit.com.ar/app/cuenta/";
  return location.origin + (location.pathname.startsWith("/prueba") ? "/prueba" : "/app") + "/cuenta/";
}

const s = StyleSheet.create({
  atras: { color: C.soft, fontFamily: F.fuerte, fontSize: 16 },
  h2: { color: C.ink, fontFamily: F.titulo, fontSize: 38, lineHeight: 40, marginTop: 10 },
  p: { color: C.soft, fontFamily: F.texto, fontSize: 15, lineHeight: 22, marginTop: 8 },
  tabs: { flexDirection: "row", gap: 8, marginTop: 18 },
  tab: { flex: 1, minHeight: 44, borderRadius: 12, borderWidth: 2, borderColor: C.line, alignItems: "center", justifyContent: "center" },
  tabOn: { backgroundColor: C.acc, borderColor: C.acc },
  tabT: { color: C.ink, fontFamily: F.fuerte, fontSize: 15 },
  lbl: { color: C.ink, fontFamily: F.fuerte, fontSize: 14, marginTop: 16 },
  in: { color: C.ink, fontFamily: F.medio, fontSize: 18, backgroundColor: C.card, borderRadius: 14, borderWidth: 2, borderColor: C.line, padding: 14, paddingRight: 80, marginTop: 6 },
  ver: { position: "absolute", right: 8, top: 6, bottom: 0, justifyContent: "center", paddingHorizontal: 10 },
  verT: { color: C.acc, fontFamily: F.fuerte, fontSize: 14 },
  err: { color: C.warn, fontFamily: F.medio, fontSize: 14, marginTop: 12 },
  ok: { color: C.acc, fontFamily: F.medio, fontSize: 14, marginTop: 12, lineHeight: 20 },
  link: { color: C.acc, fontFamily: F.fuerte, fontSize: 14, textAlign: "center", marginTop: 8 },
});
