import { router, useLocalSearchParams } from "expo-router";
import { contar } from "../lib/contar";
import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Boton, toque } from "../components/ui";
import type { Lugar, Zona } from "../data/ejercicios";
import { DEPORTES, NIVELES_DEPORTE, OBJETIVOS, TEMPORADAS, nombreDeporte, type Objetivo, type Perfil } from "../lib/generar";
import { useApp } from "../lib/store";
import { C, F } from "../lib/tema";

const LUGARES: { id: Lugar; t: string; e: string }[] = [
  { id: "gym", t: "Gimnasio completo", e: "🏢" }, { id: "mancuernas", t: "Mancuernas en casa", e: "🏠" }, { id: "peso", t: "Solo con mi peso", e: "🤸" }];
const NIVELES = [{ id: 1, t: "Principiante", d: "Poco o nada de gimnasio" }, { id: 2, t: "Intermedio", d: "Entreno hace meses" }, { id: 3, t: "Avanzado", d: "Entreno hace años" }] as const;
const ZONAS: { id: Zona; t: string }[] = [{ id: "rodilla", t: "Rodilla" }, { id: "hombro", t: "Hombro" }, { id: "espalda", t: "Espalda baja" }, { id: "muneca", t: "Muñeca" }];

const Op = ({ on, onPress, t, d, e }: { on: boolean; onPress: () => void; t: string; d?: string; e?: string }) => (
  <Pressable onPress={() => { toque(); onPress(); }} accessibilityRole="button" accessibilityState={{ selected: on }} style={[s.op, on && s.opOn]}>
    {e ? <Text style={{ fontSize: 26 }}>{e}</Text> : null}
    <View style={{ flex: 1 }}><Text style={s.opT}>{t}</Text>{d ? <Text style={s.opD}>{d}</Text> : null}</View>
    <View style={[s.radio, on && { borderColor: C.acc, backgroundColor: C.acc }]} />
  </Pressable>
);

export default function Bienvenida() {
  const app = useApp();
  const ins = useSafeAreaInsets();
  // Desde la web se puede llegar con el objetivo ya elegido: /app/bienvenida?obj=grasa&nivel=1
  const q = useLocalSearchParams<{ obj?: string; nivel?: string }>();
  // Paso 0: elegir entre que Plena arme la rutina o cargar la del profe (si viene de la web con objetivo, se saltea).
  const [paso, setPaso] = useState(q.obj ? 1 : 0);
  const objIni: Objetivo = (OBJETIVOS.some((o) => o.id === q.obj) && !OBJETIVOS.find((o) => o.id === q.obj)?.deporte ? q.obj : "musculo") as Objetivo;
  const nivelIni = (q.nivel === "2" ? 2 : q.nivel === "3" ? 3 : 1) as 1 | 2 | 3;
  const [p, setP] = useState<Perfil>({ nombre: "", objetivo: objIni, dias: 3, nivel: nivelIni, lugar: "gym", cuidar: [], deporte: "ninguno", nivelDeporte: "amateur", temporada: "pretemporada" });
  const conDeporte = !!p.deporte && p.deporte !== "ninguno";
  const [objs, setObjs] = useState<Objetivo[]>([objIni]);
  const togObj = (o: Objetivo) => {
    const n = objs.includes(o) ? objs.filter((x) => x !== o) : objs.length >= 3 ? objs : [...objs, o];
    setObjs(n);
    if (n.length) set({ objetivo: n[0], extras: n.slice(1) });
  };
  const set = (x: Partial<Perfil>) => setP({ ...p, ...x });
  const fin = () => { app.crearPlan(p); contar("rutina-creada"); router.replace("/hoy"); };
  const pasos = 9;
  const atras = () => paso === 1 && !q.obj ? setPaso(0) : paso <= 1 ? (router.canGoBack() ? router.back() : router.replace("/")) : setPaso(paso === 4 && !conDeporte ? 2 : paso - 1);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: ins.top + 24, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
      <View style={{ maxWidth: 560, width: "100%", alignSelf: "center" }}>
        {paso > 0 ? (
          <View style={s.top}>
            <Pressable onPress={atras} accessibilityRole="button" style={s.atras}><Text style={s.atrasT}>‹ Atrás</Text></Pressable>
            <View style={s.dots}>{Array.from({ length: pasos }, (_, i) => <View key={i} style={[s.dot, i < paso && { backgroundColor: C.acc }]} />)}</View>
          </View>
        ) : null}

        {paso === 0 ? (
          <View>
            <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} accessibilityRole="button" style={[s.atras, { marginBottom: 12 }]}><Text style={s.atrasT}>‹ Atrás</Text></Pressable>
            <Text style={s.h2}>¿Cómo querés arrancar?</Text>
            <Text style={s.p}>Elegí una. Después podés cambiar la rutina cuando quieras.</Text>
            <Op on={false} e="✨" t="Armame una rutina" d="Te hacemos 8 preguntas y Plena arma tu plan en 2 minutos." onPress={() => setPaso(1)} />
            <Op on={false} e="📋" t="Tengo la rutina de mi profe" d="Cargala vos y usá la app para anotar pesos, descansos y tu progreso." onPress={() => { contar("rutina-profe-inicio"); router.push("/editar?modo=profe"); }} />
            <Pressable onPress={() => { contar("rutina-profe-soyprofe"); router.push("/editar?modo=alumno"); }} accessibilityRole="button" style={{ marginTop: 22, minHeight: 44, justifyContent: "center" }}>
              <Text style={[s.opT, { color: C.acc, textAlign: "center" }]}>¿Sos profe? Armá la rutina de tu alumno y mandásela por WhatsApp →</Text>
            </Pressable>
          </View>
        ) : null}
        {paso === 1 ? (
          <View>
            <Text style={s.h2}>¿Cómo te llamás?</Text>
            <Text style={s.p}>Para personalizar tu plan. Es opcional.</Text>
            <TextInput value={p.nombre} onChangeText={(v) => set({ nombre: v.slice(0, 24) })} placeholder="Tu nombre" placeholderTextColor={C.soft} style={s.input} autoFocus returnKeyType="next" onSubmitEditing={() => setPaso(2)} />
            <Boton onPress={() => setPaso(2)}>Seguir</Boton>
          </View>
        ) : null}

        {paso === 2 ? (
          <View>
            <Text style={s.h2}>¿Entrenás para algún deporte?</Text>
            <Text style={s.p}>Orientamos la rutina a lo que necesita tu deporte.</Text>
            <View style={s.grid}>
              {DEPORTES.map((d) => (
                <Pressable key={d.id} onPress={() => { toque(); const n: Objetivo[] = d.id === "ninguno" ? (objs.filter((x) => x !== "rendimiento" && x !== "prevencion").length ? objs.filter((x) => x !== "rendimiento" && x !== "prevencion") : ["musculo"]) : ["rendimiento"];
                  setObjs(n); set({ deporte: d.id, objetivo: n[0], extras: n.slice(1) }); }}
                  style={[s.dep, p.deporte === d.id && s.opOn]} accessibilityRole="button" accessibilityState={{ selected: p.deporte === d.id }}>
                  <Text style={{ fontSize: 26 }}>{d.e}</Text><Text style={s.depT}>{d.t}</Text>
                </Pressable>
              ))}
            </View>
            <Boton onPress={() => setPaso(conDeporte ? 3 : 4)}>Seguir</Boton>
          </View>
        ) : null}

        {paso === 3 ? (
          <View>
            <Text style={s.h2}>Tu nivel en {nombreDeporte(p.deporte).toLowerCase()}</Text>
            {NIVELES_DEPORTE.map((n) => <Op key={n.id} on={p.nivelDeporte === n.id} onPress={() => set({ nivelDeporte: n.id })} t={n.t} d={n.d} />)}
            <Text style={[s.h2, { fontSize: 28, marginTop: 24 }]}>¿En qué momento estás?</Text>
            {TEMPORADAS.map((n) => <Op key={n.id} on={p.temporada === n.id} onPress={() => set({ temporada: n.id })} t={n.t} d={n.d} />)}
            <Boton onPress={() => setPaso(4)}>Seguir</Boton>
          </View>
        ) : null}

        {paso === 4 ? (
          <View>
            <Text style={s.h2}>¿Qué querés lograr?</Text>
            <Text style={s.p}>Elegí hasta 3. El primero que elijas es el principal.</Text>
            {OBJETIVOS.filter((o) => conDeporte || !o.deporte).map((o) => {
              const idx = objs.indexOf(o.id);
              return <Op key={o.id} on={idx >= 0} onPress={() => togObj(o.id)} t={o.t} d={idx === 0 ? "⭐ Principal · " + o.d : o.d} e={o.e} />;
            })}
            <Boton disabled={!objs.length} onPress={() => setPaso(5)}>Seguir</Boton>
          </View>
        ) : null}

        {paso === 5 ? (
          <View>
            <Text style={s.h2}>¿Cuántos días por semana?</Text>
            <View style={s.nums}>
              {([2, 3, 4, 5] as const).map((n) => (
                <Pressable key={n} onPress={() => { toque(); set({ dias: n }); }} style={[s.num, p.dias === n && s.opOn]} accessibilityRole="button" accessibilityState={{ selected: p.dias === n }}>
                  <Text style={s.numT}>{n}</Text><Text style={s.opD}>días</Text>
                </Pressable>
              ))}
            </View>
            <Text style={s.p}>{conDeporte ? "Días de gimnasio, sin contar tus entrenamientos o partidos. " + (p.dias >= 4 ? "Ojo: con mucho deporte, 4–5 días de gimnasio es bastante." : "2 o 3 días suele ser lo ideal junto con un deporte.") : p.dias <= 3 ? "Ideal para empezar." : "Más volumen: necesitás dormir y comer bien para recuperar."}</Text>
            <Boton onPress={() => setPaso(6)}>Seguir</Boton>
          </View>
        ) : null}

        {paso === 6 ? (
          <View>
            <Text style={s.h2}>Tu nivel y dónde entrenás</Text>
            {NIVELES.map((n) => <Op key={n.id} on={p.nivel === n.id} onPress={() => set({ nivel: n.id })} t={n.t} d={n.d} />)}
            <View style={{ height: 16 }} />
            {LUGARES.map((l) => <Op key={l.id} on={p.lugar === l.id} onPress={() => set({ lugar: l.id })} t={l.t} e={l.e} />)}
            <Boton onPress={() => setPaso(7)}>Seguir</Boton>
          </View>
        ) : null}

        {paso === 7 ? (
          <View>
            <Text style={s.h2}>Tus datos</Text>
            <Text style={s.p}>Con esto calculamos con cuánto peso empezar en cada ejercicio. Después la app lo va ajustando según cómo te vaya.</Text>
            <Text style={s.lbl}>Sexo</Text>
            <View style={s.nums}>
              {([["hombre", "Hombre"], ["mujer", "Mujer"], ["otro", "Prefiero no decir"]] as const).map(([id, t]) => (
                <Pressable key={id} onPress={() => { toque(); set({ sexo: id }); }} style={[s.num, { paddingVertical: 12 }, p.sexo === id && s.opOn]} accessibilityRole="button" accessibilityState={{ selected: p.sexo === id }}>
                  <Text style={[s.opT, { textAlign: "center" }]}>{t}</Text>
                </Pressable>
              ))}
            </View>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={s.lbl}>Edad</Text>
                <TextInput value={p.edad ? String(p.edad) : ""} onChangeText={(v) => set({ edad: parseInt(v.replace(/\D/g, ""), 10) || undefined })} keyboardType="number-pad" placeholder="Ej.: 35" placeholderTextColor={C.soft} style={s.input} maxLength={2} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.lbl}>Peso (kg)</Text>
                <TextInput value={p.pesoCorporal ? String(p.pesoCorporal) : ""} onChangeText={(v) => set({ pesoCorporal: parseInt(v.replace(/\D/g, ""), 10) || undefined })} keyboardType="number-pad" placeholder="Ej.: 78" placeholderTextColor={C.soft} style={s.input} maxLength={3} />
              </View>
            </View>
            <Text style={s.lbl}>¿Ya entrenás? (opcional)</Text>
            <Text style={s.opD}>Si sabés con cuánto peso hacés unas 10 repeticiones, ponelo: el cálculo sale mucho más preciso. ¿No sabés? Dejalo vacío y después hacé el Test de pesos desde la pestaña Plan.</Text>
            <View style={{ flexDirection: "row", gap: 8 }}>
              {([["sentadilla", "Sentadilla con barra"], ["banca", "Press de banca"], ["jalon", "Jalón al pecho"]] as const).map(([k, t]) => (
                <View key={k} style={{ flex: 1 }}>
                  <Text style={[s.opD, { minHeight: 34 }]}>{t}</Text>
                  <TextInput value={p.refs?.[k] ? String(p.refs[k]) : ""} keyboardType="number-pad" placeholder="kg" placeholderTextColor={C.soft} maxLength={3}
                    onChangeText={(v) => set({ refs: { ...(p.refs || {}), [k]: parseInt(v.replace(/\D/g, ""), 10) || undefined } })}
                    style={[s.input, { marginTop: 4, paddingVertical: 10 }]} accessibilityLabel={t + " en kilos"} />
                </View>
              ))}
            </View>
            <Text style={s.aviso}>Es una estimación prudente. La primera vez que hagas cada ejercicio, después de la primera serie te preguntamos cuántas repeticiones más podías hacer y lo ajustamos al toque. Si no querés completar nada, seguí igual.</Text>
            <Boton onPress={() => setPaso(8)}>Seguir</Boton>
          </View>
        ) : null}

        {paso === 8 ? (
          <View>
            <Text style={s.h2}>¿Alguna zona para cuidar?</Text>
            <Text style={s.p}>Evitamos los ejercicios que más la cargan. Podés elegir varias o ninguna.</Text>
            {ZONAS.map((z) => (
              <Op key={z.id} on={p.cuidar.includes(z.id)} t={z.t}
                onPress={() => set({ cuidar: p.cuidar.includes(z.id) ? p.cuidar.filter((x) => x !== z.id) : [...p.cuidar, z.id] })} />
            ))}
            <Boton onPress={() => setPaso(9)}>Seguir</Boton>
          </View>
        ) : null}

        {paso === 9 ? (
          <View>
            <Text style={s.h2}>Listo{p.nombre ? ", " + p.nombre : ""} 💪</Text>
            <Text style={s.p}>
              {conDeporte ? nombreDeporte(p.deporte) + " (" + NIVELES_DEPORTE.find((n) => n.id === p.nivelDeporte)?.t.toLowerCase() + ", " + TEMPORADAS.find((n) => n.id === p.temporada)?.t.toLowerCase() + ") · " : ""}{objs.map((o) => OBJETIVOS.find((x) => x.id === o)?.t).join(" + ")} · {p.dias} días por semana · {NIVELES.find((n) => n.id === p.nivel)?.t.toLowerCase()} · {LUGARES.find((l) => l.id === p.lugar)?.t.toLowerCase()}
              {p.pesoCorporal ? " · " + p.pesoCorporal + " kg" : ""}{p.cuidar.length ? " · cuidando " + p.cuidar.map((z) => ZONAS.find((x) => x.id === z)?.t.toLowerCase()).join(", ") : ""}
            </Text>
            <Text style={s.aviso}>Esta rutina es orientativa y no reemplaza a un profesor ni a un médico. Si tenés una lesión o una condición de salud, consultá antes de empezar.</Text>
            <Boton onPress={fin}>Armar mi rutina</Boton>
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 20 },
  atras: { minHeight: 44, justifyContent: "center" },
  atrasT: { color: C.soft, fontFamily: F.fuerte, fontSize: 16 },
  dots: { flexDirection: "row", gap: 6 },
  dot: { width: 22, height: 6, borderRadius: 3, backgroundColor: C.line },
  marca: { flexDirection: "row", alignItems: "center", gap: 14, marginTop: 20 },
  marcaT: { color: C.ink, fontFamily: F.titulo, fontSize: 30, letterSpacing: 2 },
  logo: { width: 72, height: 72, borderRadius: 20, backgroundColor: C.bg, borderWidth: 1, borderColor: C.line, flexDirection: "row", alignItems: "flex-end", justifyContent: "center", paddingBottom: 12 },
  logoT: { color: C.acc, fontFamily: F.titulo, fontSize: 52, lineHeight: 52 },
  logoPunto: { width: 9, height: 9, borderRadius: 5, backgroundColor: C.ink, marginLeft: 3, marginBottom: 4 },
  h1: { color: C.ink, fontFamily: F.titulo, fontSize: 54, lineHeight: 56, marginTop: 24 },
  h2: { color: C.ink, fontFamily: F.titulo, fontSize: 38, lineHeight: 40, marginBottom: 6 },
  p: { color: C.soft, fontFamily: F.texto, fontSize: 16, lineHeight: 23, marginTop: 8 },
  aviso: { color: C.soft, fontFamily: F.texto, fontSize: 13, lineHeight: 19, marginTop: 20, opacity: 0.85 },
  input: { color: C.ink, fontFamily: F.medio, fontSize: 20, backgroundColor: C.card, borderRadius: 14, borderWidth: 2, borderColor: C.line, padding: 16, marginTop: 16 },
  op: { flexDirection: "row", alignItems: "center", gap: 14, backgroundColor: C.card, borderWidth: 2, borderColor: C.line, borderRadius: 16, padding: 14, marginTop: 10, minHeight: 60 },
  opOn: { borderColor: C.acc, backgroundColor: C.accSoft },
  opT: { color: C.ink, fontFamily: F.fuerte, fontSize: 16 },
  opD: { color: C.soft, fontFamily: F.texto, fontSize: 13, marginTop: 2 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.line },
  nums: { flexDirection: "row", gap: 10, marginTop: 12 },
  num: { flex: 1, alignItems: "center", backgroundColor: C.card, borderWidth: 2, borderColor: C.line, borderRadius: 16, paddingVertical: 16 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 14 },
  dep: { width: "31%", flexGrow: 1, alignItems: "center", gap: 4, backgroundColor: C.card, borderWidth: 2, borderColor: C.line, borderRadius: 16, paddingVertical: 14 },
  depT: { color: C.ink, fontFamily: F.fuerte, fontSize: 13, textAlign: "center" },
  lbl: { color: C.ink, fontFamily: F.fuerte, fontSize: 14, marginTop: 18 },
  numT: { color: C.ink, fontFamily: F.titulo, fontSize: 40 },
});
