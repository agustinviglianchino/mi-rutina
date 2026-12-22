import { router } from "expo-router";
import React, { useState } from "react";
import { Alert, Platform, ScrollView, Share, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Boton, Seccion, Tarjeta } from "../../components/ui";
import { CompartirRutina } from "../../components/CompartirRutina";
import { DIAS } from "../../lib/fechas";
import { useApp } from "../../lib/store";
import { usePro } from "../../lib/proCtx";
import { C, F } from "../../lib/tema";

export default function PlanPantalla() {
  const app = useApp();
  const pro = usePro();
  const ins = useSafeAreaInsets();
  const [pegar, setPegar] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const plan = app.plan;
  if (!plan) return (
    <View style={{ flex: 1, backgroundColor: C.bg, padding: 20, paddingTop: ins.top + 24, gap: 12 }}>
      <Text style={s.h1}>Tu plan</Text>
      <Text style={s.p}>Todavía no armaste tu rutina.</Text>
      <Boton onPress={() => router.push("/bienvenida")}>Armar mi rutina</Boton>
      <Boton tipo="borde" onPress={() => router.push("/pro")}>{pro.estado === "activo" ? "Mi cuenta Pro" : "Pasate a Pro"}</Boton>
    </View>
  );
  const copia = async () => {
    const txt = app.exportar();
    if (Platform.OS === "web") {
      const b = new Blob([txt], { type: "application/json" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "plena-copia-" + new Date().toISOString().slice(0, 10) + ".json"; a.click();
      setMsg("Copia descargada. Guardala en tu celu o mandátela por mail.");
    } else {
      await Share.share({ message: txt, title: "Copia de Plena" }).catch(() => {});
    }
  };
  const restaurar = () => {
    if (Platform.OS === "web") {
      const i = document.createElement("input"); i.type = "file"; i.accept = ".json,application/json";
      i.onchange = async () => { const f = i.files?.[0]; if (!f) return; setMsg(app.importar(await f.text()) ? "¡Listo! Tus datos volvieron." : "Ese archivo no es una copia de Plena."); };
      i.click();
    } else setPegar("");
  };
  const sem = app.semana();
  const borrar = () => {
    const ok = () => app.borrarTodo();
    if (Platform.OS === "web") { if ((globalThis as any).confirm?.("¿Borrar todos tus registros?")) ok(); }
    else Alert.alert("Borrar registros", "Se borran pesos, historial y progreso. No se puede deshacer.", [{ text: "Cancelar", style: "cancel" }, { text: "Borrar", style: "destructive", onPress: ok }]);
  };
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 16, paddingTop: ins.top + 16, paddingBottom: 140 }}>
      <View style={{ maxWidth: 640, width: "100%", alignSelf: "center" }}>
        <Text style={s.h1}>Tu plan</Text>
        <Text style={s.sub}>{plan.nombre} · {plan.semanas} semanas · {plan.dias.length} días por semana</Text>
        <CompartirRutina />
        <Boton tipo="borde" onPress={() => router.push("/guia")}>📖 Cómo usar la app</Boton>

        <Seccion>PLENA Pro</Seccion>
        <Tarjeta style={{ borderColor: C.acc }}>
          <Text style={s.p}>{pro.estado === "activo" ? `Sos Pro ✓  Cuenta: ${pro.sesion?.email}` : pro.diasPrueba > 0 ? `Te quedan ${pro.diasPrueba} días de prueba gratis.` : "Tu prueba gratis terminó."}</Text>
          <View style={{ height: 10 }} />
          <Boton tipo={pro.estado === "activo" ? "borde" : "lleno"} onPress={() => router.push("/pro")}>{pro.estado === "activo" ? "Mi cuenta" : "Pasate a Pro"}</Boton>
        </Tarjeta>
        <Seccion>Semana a semana</Seccion>
        {plan.consejosSemana.map((c, i) => (
          <Tarjeta key={i} style={i + 1 === sem ? { borderColor: C.acc } : undefined}>
            <Text style={s.semT}>Semana {i + 1}{i + 1 === sem ? "  ·  estás acá" : ""}</Text>
            <Text style={s.p}>{c}</Text>
          </Tarjeta>
        ))}

        <Seccion>Los días</Seccion>
        {plan.dias.map((d) => (
          <Tarjeta key={d.id}>
            <Text style={s.semT}>{d.diasSemana.map((x) => DIAS[x]).join(" · ")} — {d.nombre}</Text>
            <Text style={s.p}>{d.ejercicios.map((e) => e.nombre).join(" · ")}</Text>
          </Tarjeta>
        ))}

        <Seccion>Cuidados</Seccion>
        <Tarjeta><Text style={s.p}>{plan.regla}</Text></Tarjeta>
        {plan.cuidados.map((c) => (
          <Tarjeta key={c.titulo}>
            <Text style={s.semT}>{c.titulo}</Text>
            {c.items.map((t, i) => <Text key={i} style={s.p}>•  {t}</Text>)}
          </Tarjeta>
        ))}

        <Seccion>Tu rutina</Seccion>
        {app.datos.fuente === "propia" && app.datos.perfil?.lugar !== "peso" ? (
          <Tarjeta>
            <Text style={s.semT}>🏋️ Test de pesos</Text>
            <Text style={s.p}>¿No sabés con cuánto peso empezar? Hacé el test en el gym (unos 15 minutos) y la app calcula el peso de cada ejercicio.</Text>
            <Boton onPress={() => router.push("/test")}>Hacer el test</Boton>
          </Tarjeta>
        ) : null}
        <Boton onPress={() => router.push("/editar")}>Editar rutina</Boton>
        <Boton tipo="borde" onPress={() => { app.rearmar(); router.push("/bienvenida"); }}>Armar una rutina nueva</Boton>

        <Seccion>Copia de seguridad</Seccion>
        <Tarjeta><Text style={s.p}>Tus pesos e historial se guardan solo en este celular. Hacé una copia cada tanto: si cambiás de teléfono o borrás la app, la restaurás y no perdés nada.</Text></Tarjeta>
        <Boton tipo="borde" onPress={copia}>Guardar copia</Boton>
        <Boton tipo="borde" onPress={restaurar}>Restaurar copia</Boton>
        {pegar !== null ? (
          <Tarjeta>
            <Text style={s.p}>Pegá acá el texto de tu copia:</Text>
            <TextInput value={pegar} onChangeText={setPegar} multiline style={s.pegar} placeholderTextColor={C.soft} />
            <Boton onPress={() => { setMsg(app.importar(pegar) ? "¡Listo! Tus datos volvieron." : "Ese texto no es una copia de Plena."); setPegar(null); }}>Restaurar</Boton>
          </Tarjeta>
        ) : null}
        {msg ? <Text style={[s.p, { color: C.ok, marginTop: 10 }]}>{msg}</Text> : null}

        <Text style={s.ver}>Rutina versión {plan.version} · actualizada {plan.actualizado.split("-").reverse().join("/")}</Text>
        <Boton tipo="borde" onPress={borrar}>Borrar mis registros</Boton>
      </View>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  h1: { color: C.ink, fontFamily: F.titulo, fontSize: 40 },
  sub: { color: C.soft, fontFamily: F.medio, fontSize: 14 },
  semT: { color: C.ink, fontFamily: F.titulo, fontSize: 21 },
  p: { color: C.ink, opacity: 0.88, fontFamily: F.texto, fontSize: 15, lineHeight: 22, marginTop: 6 },
  pegar: { color: C.ink, fontFamily: F.texto, fontSize: 13, backgroundColor: C.bg, borderRadius: 12, borderWidth: 2, borderColor: C.line, padding: 10, minHeight: 100, marginTop: 8 },
  ver: { color: C.soft, fontFamily: F.texto, fontSize: 12, textAlign: "center", marginTop: 28 },
});
