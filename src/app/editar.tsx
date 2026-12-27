import { router, useLocalSearchParams } from "expo-router";
import { contar } from "../lib/contar";
import { profeDetalle, profeRutina } from "../lib/profe";
import { crearLink } from "../lib/rutinaLink";
import React, { useEffect, useMemo, useState } from "react";
import { Linking, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Boton, Tarjeta, toque } from "../components/ui";
import { EJERCICIOS, type Ej, type Patron } from "../data/ejercicios";
import { DIAS } from "../lib/fechas";
import { aEjercicio, generarPlan } from "../lib/generar";
import { useApp } from "../lib/store";
import { C, F } from "../lib/tema";
import type { Ejercicio, Plan } from "../lib/tipos";

const GRUPOS: Record<Patron, string> = {
  sentadilla: "Sentadilla", bisagra: "Cadera y femorales", unilateral: "Una pierna", empuje_h: "Pecho", empuje_v: "Hombros",
  tiron_h: "Espalda (remo)", tiron_v: "Espalda (jalón)", biceps: "Bíceps", triceps: "Tríceps", core: "Core", rotacion: "Giros",
  gemelo: "Gemelos", potencia: "Potencia", lateral: "Desplazamientos", acondicionamiento: "Ritmo y resistencia",
  prevencion_hombro: "Prevención de hombro", prevencion_isquios: "Prevención de isquios", prevencion_aductor: "Prevención de aductores",
};
const PRINC: Patron[] = ["sentadilla", "bisagra", "empuje_h", "tiron_h", "tiron_v", "empuje_v", "unilateral"];

const Mini = ({ t, onPress, label }: { t: string; onPress: () => void; label: string }) => (
  <Pressable onPress={() => { toque(); onPress(); }} accessibilityLabel={label} accessibilityRole="button" style={s.mini}><Text style={s.miniT}>{t}</Text></Pressable>
);

export default function Editar() {
  const app = useApp();
  const ins = useSafeAreaInsets();
  // modo=profe: arranca de una rutina vacía para cargar la que le dio su profesor.
  // modo=alumno: un profe arma la rutina para mandársela a un alumno con un link (no toca la suya).
  // modo=panel: el profe arma o cambia la rutina de un alumno de su panel (le llega sola).
  const q = useLocalSearchParams<{ modo?: string; id?: string }>();
  const modo = q.modo;
  const panel = modo === "panel";
  const alumno = modo === "alumno" || panel;
  const profe = modo === "profe" || alumno;
  const [nombreProfe, setNombreProfe] = useState("");
  const [link, setLink] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [err, setErr] = useState("");
  const [copiado, setCopiado] = useState(false);
  const [plan, setPlan] = useState<Plan>(() => {
    if (!profe && app.plan) return JSON.parse(JSON.stringify(app.plan));
    const base = generarPlan({ nombre: "", objetivo: "musculo", dias: 3, nivel: 2, lugar: "gym", cuidar: [], deporte: "ninguno", nivelDeporte: "amateur", temporada: "pretemporada" });
    return { ...base, profe: true, semanas: 52, nombre: alumno ? "Rutina de entrenamiento" : "Rutina de mi profe", regla: "Seguí lo que te indicó tu profe. Anotá los pesos de cada serie para ver tu progreso.", consejosSemana: [],
      dias: [{ id: "d" + Date.now(), nombre: "Día 1", diasSemana: [1], movilidadMin: base.dias[0]?.movilidadMin || "6–8 min", movilidad: base.dias[0]?.movilidad || [], ejercicios: [] }] };
  });
  const [nombreAlumno, setNombreAlumno] = useState("");
  useEffect(() => {
    if (!panel || !q.id) return;
    profeDetalle(String(q.id)).then((d) => { setNombreAlumno(d.alumno.nombre); if (d.rutina) setPlan(d.rutina); }).catch((e) => setErr((e as Error).message));
  }, [panel, q.id]);
  const [abierto, setAbierto] = useState<string | null>(null);
  const [picker, setPicker] = useState<{ dia: number; idx: number | null; patron: Patron | null } | null>(null);
  const [busca, setBusca] = useState("");
  const obj = app.datos.perfil?.objetivo || "musculo";
  const nivel = app.datos.perfil?.nivel || 2;
  const lugar = app.datos.perfil?.lugar;

  const cambiar = (fn: (p: Plan) => void) => { const c: Plan = JSON.parse(JSON.stringify(plan)); fn(c); setPlan(c); };
  const lista = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return EJERCICIOS.filter((e) => (!picker?.patron || e.patron === picker.patron) && (!q || e.nombre.toLowerCase().includes(q)))
      .sort((a, b) => Number(!!lugar && !a.lugar.includes(lugar)) - Number(!!lugar && !b.lugar.includes(lugar)));
  }, [busca, picker, lugar]);

  const poner = (nuevo: Ejercicio) => {
    if (!picker) return;
    cambiar((p) => {
      const d = p.dias[picker.dia];
      if (picker.idx === null) d.ejercicios.push(nuevo);
      else d.ejercicios[picker.idx] = { ...nuevo, series: d.ejercicios[picker.idx].series };
    });
    if (profe || picker.idx === null) setAbierto(picker.dia + "-" + (picker.idx === null ? plan.dias[picker.dia].ejercicios.length : picker.idx));
    setPicker(null); setBusca("");
  };
  // Ejercicio que no está en la lista: se carga con el nombre que escribió.
  const propio = (nombre: string): Ejercicio => ({
    id: "propio-" + nombre.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40), nombre: nombre.slice(0, 50),
    series: 3, reps: "10", sugerido: "", descanso: 90, conPeso: true, etiqueta: null, grupo: null, video: nombre,
    como: "Ejercicio cargado de la rutina de tu profe. Si tenés dudas de la técnica, consultale.", inicioKg: null,
  });
  const elegir = (e: Ej) => {
    if (!picker) return;
    if (profe) { poner({ ...aEjercicio(e, obj, nivel, PRINC.includes(e.patron), null), series: 3, reps: "10", descanso: 90, sugerido: "", inicioKg: null }); return; }
    cambiar((p) => {
      const d = p.dias[picker.dia];
      const nuevo = aEjercicio(e, obj, nivel, PRINC.includes(e.patron), app.datos.perfil);
      if (picker.idx === null) d.ejercicios.push(nuevo);
      else d.ejercicios[picker.idx] = { ...nuevo, series: d.ejercicios[picker.idx].series };
    });
    setPicker(null); setBusca("");
  };
  const vacio = plan.dias.every((d) => !d.ejercicios.length);
  const guardar = async () => {
    if (vacio || enviando) return;
    if (panel) {
      setEnviando(true); setErr("");
      try { await profeRutina(String(q.id), plan); contar("profe-rutina"); router.replace(`/alumno?id=${q.id}`); }
      catch (e) { setErr((e as Error).message); }
      setEnviando(false);
      return;
    }
    if (alumno) {
      setEnviando(true); setErr("");
      try { setLink(await crearLink(plan, nombreProfe.trim())); contar("rutina-profe-link"); }
      catch (e) { setErr((e as Error).message); }
      setEnviando(false);
      return;
    }
    app.guardarPlan(plan);
    if (profe) { contar("rutina-profe"); router.replace("/hoy"); } else router.back();
  };
  const campo = (di: number, i: number, k: keyof Ejercicio, v: string | number | boolean | null) => cambiar((p) => { (p.dias[di].ejercicios[i] as Record<string, unknown>)[k] = v; });

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={[s.bar, { paddingTop: ins.top + 10 }]}>
        <Pressable onPress={() => router.back()} style={s.barBtn} accessibilityRole="button"><Text style={s.cancel}>Cancelar</Text></Pressable>
        <Text style={s.barT} numberOfLines={1}>{panel ? (nombreAlumno ? "Rutina de " + nombreAlumno : "Rutina del alumno") : alumno ? "Rutina para tu alumno" : profe ? "Rutina de tu profe" : "Editar rutina"}</Text>
        <Pressable onPress={guardar} style={s.barBtn} accessibilityRole="button"><Text style={s.save}>{link ? "" : panel ? (enviando ? "…" : "Guardar") : alumno ? "Crear link" : "Guardar"}</Text></Pressable>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 80 }} keyboardShouldPersistTaps="handled">
        <View style={{ maxWidth: 640, width: "100%", alignSelf: "center" }}>
          {link ? (
            <View>
              <Text style={s.listoT}>¡Listo! 🎉</Text>
              <Text style={s.ayuda}>Mandale este link a tu alumno. Lo abre, toca "Empezar con esta rutina" y ya entrena con Plena: anota sus kilos, tiene el cronómetro de descanso y ve cuánto mejora.</Text>
              <View style={s.linkBox}><Text selectable style={s.linkT}>{link}</Text></View>
              <Boton onPress={() => { contar("rutina-profe-whatsapp"); Linking.openURL("https://wa.me/?text=" + encodeURIComponent("Te armé tu rutina en Plena 💪 Abrila acá y anotá tus kilos en cada serie: " + link)); }}>Mandar por WhatsApp</Boton>
              <Boton tipo="borde" onPress={async () => { try { if (Platform.OS === "web") await navigator.clipboard.writeText(link); setCopiado(true); } catch { setCopiado(false); } }}>{copiado ? "¡Copiado!" : "Copiar link"}</Boton>
              <Boton tipo="borde" onPress={() => { setLink(""); setCopiado(false); }}>Armar otra para otro alumno</Boton>
              <Text style={s.ayuda}>Tip: para otro alumno podés cambiar solo lo que haga falta y crear un link nuevo. Cada link es una rutina distinta.</Text>
            </View>
          ) : null}
          {link ? null : <>
          {panel ? (
            <Text style={s.ayuda}>Armá los días, qué días de la semana tocan y los ejercicios con series, repeticiones, descanso y peso. Al guardar, si tu alumno ya tiene la rutina, le llega el cambio solo la próxima vez que abre Plena.</Text>
          ) : alumno ? (
            <View>
              <Text style={s.ayuda}>Armá la rutina como se la pasarías a tu alumno: los días, qué días de la semana tocan y los ejercicios con series, repeticiones y descanso. Al final te damos un link para mandársela por WhatsApp.</Text>
              <Text style={s.lbl}>Tu nombre (lo ve tu alumno)</Text>
              <TextInput value={nombreProfe} onChangeText={(v) => setNombreProfe(v.slice(0, 40))} placeholder="Ej.: Profe Juli" placeholderTextColor={C.soft} style={s.input} />
            </View>
          ) : profe ? (
            <Text style={s.ayuda}>Copiá la rutina que te pasó tu profe: armá los días, marcá qué días de la semana tocan y agregá los ejercicios con sus series, repeticiones y descanso. Tocá un ejercicio para cambiar sus datos.</Text>
          ) : null}
          {app.datos.fuente === "agustin" && !profe ? (
            <Text style={s.nota}>Al guardar cambios, esta rutina pasa a ser tuya y deja de actualizarse sola.</Text>
          ) : null}
          <Text style={s.lbl}>Nombre de la rutina</Text>
          <TextInput value={plan.nombre} onChangeText={(v) => cambiar((p) => { p.nombre = v.slice(0, 40); })} style={s.input} placeholderTextColor={C.soft} />

          {plan.dias.map((d, di) => (
            <Tarjeta key={d.id}>
              <View style={s.diaHead}>
                <TextInput value={d.nombre} onChangeText={(v) => cambiar((p) => { p.dias[di].nombre = v.slice(0, 40); })} style={s.diaNom} accessibilityLabel="Nombre del día" />
                {plan.dias.length > 1 ? <Mini t="🗑" label={"Borrar " + d.nombre} onPress={() => cambiar((p) => { p.dias.splice(di, 1); })} /> : null}
              </View>
              <View style={s.semana}>
                {[1, 2, 3, 4, 5, 6, 0].map((w) => {
                  const on = d.diasSemana.includes(w);
                  return (
                    <Pressable key={w} onPress={() => { toque(); cambiar((p) => { const x = p.dias[di].diasSemana; p.dias[di].diasSemana = on ? x.filter((y) => y !== w) : [...x, w].sort(); }); }}
                      style={[s.wd, on && s.wdOn]} accessibilityRole="button" accessibilityState={{ selected: on }}>
                      <Text style={[s.wdT, on && { color: "#fff" }]}>{DIAS[w].slice(0, 2)}</Text>
                    </Pressable>
                  );
                })}
              </View>
              {d.ejercicios.map((e, i) => {
                const pat = EJERCICIOS.find((x) => x.id === e.id)?.patron || null;
                const k = di + "-" + i; const ab = abierto === k;
                return (
                  <View key={e.id + i}>
                  <View style={s.ej}>
                    <Pressable style={{ flex: 1, minHeight: 40, justifyContent: "center" }} onPress={() => { toque(); setAbierto(ab ? null : k); }} accessibilityRole="button" accessibilityLabel={"Datos de " + e.nombre}>
                      <Text style={s.ejT}>{e.nombre}</Text>
                      <Text style={s.ejD}>{e.series} × {e.reps} · {e.descanso} s de descanso{e.inicioKg ? " · " + e.inicioKg + " kg" : ""} {ab ? "▴" : "▾"}</Text>
                    </Pressable>
                    <Mini t="−" label="Una serie menos" onPress={() => cambiar((p) => { const x = p.dias[di].ejercicios[i]; x.series = Math.max(1, x.series - 1); })} />
                    <Mini t="+" label="Una serie más" onPress={() => cambiar((p) => { const x = p.dias[di].ejercicios[i]; x.series = Math.min(8, x.series + 1); })} />
                    <Mini t="↑" label="Subir" onPress={() => i > 0 && cambiar((p) => { const a = p.dias[di].ejercicios; [a[i - 1], a[i]] = [a[i], a[i - 1]]; })} />
                    <Mini t="⇄" label={"Cambiar " + e.nombre} onPress={() => setPicker({ dia: di, idx: i, patron: pat })} />
                    <Mini t="✕" label={"Quitar " + e.nombre} onPress={() => cambiar((p) => { p.dias[di].ejercicios.splice(i, 1); })} />
                  </View>
                  {ab ? (
                    <View style={s.datos}>
                      <View style={{ flexDirection: "row", gap: 8 }}>
                        <View style={{ flex: 1 }}>
                          <Text style={s.lbl}>Repeticiones</Text>
                          <TextInput value={e.reps} onChangeText={(v) => campo(di, i, "reps", v.slice(0, 20))} placeholder="Ej.: 12 o 10-8-6" placeholderTextColor={C.soft} style={s.inputC} accessibilityLabel="Repeticiones" />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={s.lbl}>Descanso (seg)</Text>
                          <TextInput value={String(e.descanso)} onChangeText={(v) => campo(di, i, "descanso", Math.min(600, parseInt(v.replace(/\D/g, ""), 10) || 0))} keyboardType="number-pad" placeholderTextColor={C.soft} style={s.inputC} maxLength={3} accessibilityLabel="Descanso en segundos" />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={s.lbl}>Peso (kg)</Text>
                          <TextInput value={e.inicioKg ? String(e.inicioKg) : ""} onChangeText={(v) => { const n = parseFloat(v.replace(",", ".").replace(/[^0-9.]/g, "")); campo(di, i, "inicioKg", n > 0 ? Math.min(500, n) : null); }} keyboardType="decimal-pad" placeholder="Opcional" placeholderTextColor={C.soft} style={s.inputC} maxLength={5} accessibilityLabel="Peso con el que arrancás, en kilos" />
                        </View>
                      </View>
                      <Text style={s.lbl}>Indicación del profe (opcional)</Text>
                      <TextInput value={e.sugerido} onChangeText={(v) => campo(di, i, "sugerido", v.slice(0, 60))} placeholder="Ej.: bajar lento, pausa abajo" placeholderTextColor={C.soft} style={s.inputC} accessibilityLabel="Indicación del profe" />
                      <Pressable onPress={() => { toque(); campo(di, i, "conPeso", !e.conPeso); }} style={s.check} accessibilityRole="checkbox" accessibilityState={{ checked: e.conPeso }}>
                        <View style={[s.box, e.conPeso && { backgroundColor: C.acc, borderColor: C.acc }]} />
                        <Text style={s.ejT}>Se hace con peso (para anotar los kilos)</Text>
                      </Pressable>
                    </View>
                  ) : null}
                  </View>
                );
              })}
              <Pressable onPress={() => setPicker({ dia: di, idx: null, patron: null })} style={s.add} accessibilityRole="button"><Text style={s.addT}>+ Agregar ejercicio</Text></Pressable>
            </Tarjeta>
          ))}
          <Boton tipo="borde" onPress={() => cambiar((p) => { p.dias.push({ id: "d" + Date.now(), nombre: "Día nuevo", diasSemana: [], movilidadMin: "6–8 min", movilidad: p.dias[0]?.movilidad || [], ejercicios: [] }); })}>+ Agregar día</Boton>
          {vacio ? <Text style={s.ayuda}>Agregá al menos un ejercicio para {alumno && !panel ? "crear el link" : "guardar"}.</Text> : null}
          {err ? <Text style={s.nota}>{err}</Text> : null}
          <Boton disabled={vacio || enviando} onPress={guardar}>{panel ? (enviando ? "Guardando…" : "Guardar rutina del alumno") : alumno ? (enviando ? "Creando el link…" : "Crear link para mi alumno") : profe ? "Guardar mi rutina" : "Guardar cambios"}</Boton>
          </>}
        </View>
      </ScrollView>

      <Modal visible={!!picker} animationType="slide" onRequestClose={() => setPicker(null)} transparent={false}>
        <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: ins.top + 10 }}>
          <View style={s.bar}>
            <Pressable onPress={() => { setPicker(null); setBusca(""); }} style={s.barBtn}><Text style={s.cancel}>Cerrar</Text></Pressable>
            <Text style={s.barT}>{picker?.patron ? GRUPOS[picker.patron] : "Elegí un ejercicio"}</Text>
            <Pressable onPress={() => picker && setPicker({ ...picker, patron: null })} style={s.barBtn}><Text style={s.save}>{picker?.patron ? "Ver todos" : ""}</Text></Pressable>
          </View>
          <TextInput value={busca} onChangeText={setBusca} placeholder={profe ? "Buscá o escribí el ejercicio…" : "Buscar…"} placeholderTextColor={C.soft} style={[s.input, { marginHorizontal: 16 }]} />
          <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
            {busca.trim().length >= 3 ? (
              <Pressable onPress={() => { toque(); poner(propio(busca.trim())); }} style={[s.pick, { borderColor: C.acc }]} accessibilityRole="button">
                <View style={{ flex: 1 }}>
                  <Text style={s.ejT}>Agregar «{busca.trim()}»</Text>
                  <Text style={s.ejD}>{lista.length ? "¿No es ninguno de abajo? Cargalo con este nombre" : "No está en nuestra lista: cargalo con este nombre"}</Text>
                </View>
                <Text style={s.addT}>Agregar</Text>
              </Pressable>
            ) : null}
            {lista.map((e) => (
              <Pressable key={e.id} onPress={() => elegir(e)} style={s.pick} accessibilityRole="button">
                <View style={{ flex: 1 }}>
                  <Text style={s.ejT}>{e.nombre}</Text>
                  <Text style={s.ejD}>{GRUPOS[e.patron]}{lugar && !e.lugar.includes(lugar) ? " · no es para donde entrenás" : ""}</Text>
                </View>
                <Text style={s.addT}>Elegir</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  bar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: C.line, backgroundColor: C.bg },
  barBtn: { minWidth: 80, minHeight: 44, justifyContent: "center" },
  barT: { color: C.ink, fontFamily: F.titulo, fontSize: 22 },
  cancel: { color: C.soft, fontFamily: F.fuerte, fontSize: 15 },
  save: { color: C.acc, fontFamily: F.fuerte, fontSize: 15, textAlign: "right" },
  nota: { color: C.warn, fontFamily: F.medio, fontSize: 14, marginBottom: 10 },
  lbl: { color: C.soft, fontFamily: F.fuerte, fontSize: 13, marginTop: 4 },
  input: { color: C.ink, fontFamily: F.medio, fontSize: 17, backgroundColor: C.card, borderRadius: 12, borderWidth: 2, borderColor: C.line, padding: 12, marginTop: 8 },
  diaHead: { flexDirection: "row", alignItems: "center", gap: 8 },
  diaNom: { flex: 1, color: C.ink, fontFamily: F.titulo, fontSize: 24, paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: C.line },
  semana: { flexDirection: "row", gap: 6, marginTop: 12, flexWrap: "wrap" },
  wd: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: C.line, alignItems: "center", justifyContent: "center" },
  wdOn: { backgroundColor: C.acc, borderColor: C.acc },
  wdT: { color: C.soft, fontFamily: F.fuerte, fontSize: 13 },
  ej: { flexDirection: "row", alignItems: "center", gap: 6, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.line },
  ejT: { color: C.ink, fontFamily: F.medio, fontSize: 15 },
  ejD: { color: C.soft, fontFamily: F.texto, fontSize: 12, marginTop: 2 },
  mini: { width: 34, height: 40, borderRadius: 10, backgroundColor: C.card2, alignItems: "center", justifyContent: "center" },
  miniT: { color: C.ink, fontFamily: F.fuerte, fontSize: 16 },
  add: { minHeight: 48, justifyContent: "center", marginTop: 4 },
  addT: { color: C.acc, fontFamily: F.fuerte, fontSize: 15 },
  listoT: { color: C.acc, fontFamily: F.titulo, fontSize: 40, marginBottom: 6 },
  linkBox: { backgroundColor: C.card, borderRadius: 12, borderWidth: 2, borderColor: C.acc, padding: 14, marginVertical: 12 },
  linkT: { color: C.ink, fontFamily: F.medio, fontSize: 16 },
  ayuda: { color: C.soft, fontFamily: F.texto, fontSize: 14, lineHeight: 20, marginBottom: 12 },
  datos: { backgroundColor: C.card2, borderRadius: 12, padding: 12, marginTop: 6, marginBottom: 6 },
  inputC: { color: C.ink, fontFamily: F.medio, fontSize: 16, backgroundColor: C.card, borderRadius: 10, borderWidth: 2, borderColor: C.line, paddingHorizontal: 10, paddingVertical: 8, marginTop: 4 },
  check: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 12, minHeight: 40 },
  box: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: C.line },
  pick: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.line, padding: 14, marginBottom: 8, minHeight: 56 },
});
