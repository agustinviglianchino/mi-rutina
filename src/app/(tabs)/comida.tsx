import React, { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Boton, Seccion, Tarjeta } from "../../components/ui";
import { corta, hoyISO } from "../../lib/fechas";
import {
  bloqueo, calcular, CONDICIONES, fmt, lineas, listaSuper, NO_COME, porcionComida, porcionDia, platoDe, slots, sugerirAjuste,
  type ObjComida, type PerfilComida, type Tag,
} from "../../lib/nutricion";
import { useApp } from "../../lib/store";
import { C, F } from "../../lib/tema";

const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const hoyIdx = () => (new Date().getDay() + 6) % 7;

const Chip = ({ on, t, d, onPress, flex }: { on: boolean; t: string; d?: string; onPress: () => void; flex?: boolean }) => (
  <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: on }}
    style={[s.chip, flex && { flexGrow: 1, flexBasis: "30%" }, on && { borderColor: C.acc, backgroundColor: C.accSoft }]}>
    <Text style={[s.chipT, on && { color: C.ink }]}>{t}</Text>
    {d ? <Text style={s.chipD}>{d}</Text> : null}
  </Pressable>
);

function Formulario({ inicial, onListo, onCancelar }: { inicial: PerfilComida; onListo: (p: PerfilComida) => void; onCancelar?: () => void }) {
  const [p, setP] = useState<PerfilComida>(inicial);
  const set = (x: Partial<PerfilComida>) => setP((v) => ({ ...v, ...x }));
  const num = (v: string) => parseInt(v.replace(/\D/g, ""), 10) || 0;
  const ok = p.edad > 0 && p.peso > 0 && p.altura > 100;
  const ninguna = p.condiciones.length === 0;
  return (
    <View>
      <Text style={s.h1}>Tu plan de comidas</Text>
      <Text style={s.p}>Con estos datos calculamos cuánto comer para tu objetivo y te armamos un menú de ejemplo con comidas de todos los días.</Text>

      <Text style={s.lbl}>Sexo</Text>
      <View style={s.fila}>{(["hombre", "mujer", "otro"] as const).map((x) => <Chip key={x} flex on={p.sexo === x} t={x === "otro" ? "Prefiero no decir" : x[0].toUpperCase() + x.slice(1)} onPress={() => set({ sexo: x })} />)}</View>
      <View style={s.fila}>
        {([["edad", "Edad", "35", 2], ["peso", "Peso (kg)", "78", 3], ["altura", "Altura (cm)", "175", 3]] as const).map(([k, t, ph, max]) => (
          <View key={k} style={{ flex: 1 }}>
            <Text style={s.lbl}>{t}</Text>
            <TextInput value={p[k] ? String(p[k]) : ""} onChangeText={(v) => set({ [k]: num(v) } as any)} keyboardType="number-pad" placeholder={"Ej.: " + ph}
              placeholderTextColor={C.soft} maxLength={max} style={s.input} accessibilityLabel={t} />
          </View>
        ))}
      </View>

      <Text style={s.lbl}>Tu trabajo o día a día</Text>
      <View style={s.fila}>
        <Chip flex on={p.trabajo === 1} t="Sentado" d="oficina, auto" onPress={() => set({ trabajo: 1 })} />
        <Chip flex on={p.trabajo === 2} t="De pie" d="camino bastante" onPress={() => set({ trabajo: 2 })} />
        <Chip flex on={p.trabajo === 3} t="Físico" d="cargo, me muevo" onPress={() => set({ trabajo: 3 })} />
      </View>
      <Text style={s.lbl}>Días que entrenás o hacés deporte por semana</Text>
      <View style={s.fila}>{[0, 1, 2, 3, 4, 5, 6].map((n) => <Chip key={n} on={p.diasEntreno === n} t={String(n)} onPress={() => set({ diasEntreno: n })} />)}</View>

      <Text style={s.lbl}>¿Qué buscás con la comida?</Text>
      <View style={s.fila}>
        {([["bajar", "Bajar grasa", "🔥"], ["mantener", "Mantenerme", "⚖️"], ["subir", "Ganar músculo", "💪"]] as [ObjComida, string, string][]).map(([k, t, e]) =>
          <Chip key={k} flex on={p.objetivo === k} t={e + " " + t} onPress={() => set({ objetivo: k })} />)}
      </View>
      <Text style={s.lbl}>Comidas por día</Text>
      <View style={s.fila}>{([3, 4, 5] as const).map((n) => <Chip key={n} flex on={p.comidas === n} t={String(n)} d={n === 3 ? "sin merienda" : n === 4 ? "con merienda" : "con colación"} onPress={() => set({ comidas: n })} />)}</View>

      <Text style={s.lbl}>Tu alimentación</Text>
      <View style={s.fila}>
        <Chip flex on={p.dieta === "omni"} t="Como de todo" onPress={() => set({ dieta: "omni" })} />
        <Chip flex on={p.dieta === "vegetariano"} t="Vegetariano" onPress={() => set({ dieta: "vegetariano" })} />
        <Chip flex on={p.dieta === "vegano"} t="Vegano" onPress={() => set({ dieta: "vegano" })} />
      </View>
      <View style={s.fila}>
        <Chip flex on={p.sinTacc} t="Sin TACC (celíaco)" onPress={() => set({ sinTacc: !p.sinTacc })} />
        <Chip flex on={p.sinLactosa} t="Sin lactosa" onPress={() => set({ sinLactosa: !p.sinLactosa })} />
      </View>
      <Text style={s.lbl}>¿Algo que no comas?</Text>
      <View style={s.fila}>{NO_COME.map((x) => <Chip key={x.id} on={p.noCome.includes(x.id)} t={x.t}
        onPress={() => set({ noCome: p.noCome.includes(x.id) ? p.noCome.filter((y) => y !== x.id) : [...p.noCome, x.id as Tag] })} />)}</View>

      <Text style={s.lbl}>¿Tenés alguna de estas situaciones?</Text>
      <View style={s.fila}>
        <Chip on={ninguna} t="Ninguna" onPress={() => set({ condiciones: [] })} />
        {CONDICIONES.map((c) => <Chip key={c} on={p.condiciones.includes(c)} t={c}
          onPress={() => set({ condiciones: p.condiciones.includes(c) ? p.condiciones.filter((y) => y !== c) : [...p.condiciones, c] })} />)}
      </View>

      <Text style={s.aviso}>Es una guía general para personas sanas. No reemplaza a un nutricionista.</Text>
      <Boton disabled={!ok} onPress={() => onListo(p)}>Armar mi plan</Boton>
      {onCancelar ? <Boton tipo="borde" onPress={onCancelar}>Cancelar</Boton> : null}
    </View>
  );
}

export default function ComidaPantalla() {
  const app = useApp();
  const ins = useSafeAreaInsets();
  const { comida } = app;
  const [editando, setEditando] = useState(false);
  const [dia, setDia] = useState(hoyIdx());
  const [kg, setKg] = useState("");
  const [verSuper, setVerSuper] = useState(false);

  const per = app.datos.perfil;
  const inicial: PerfilComida = comida.perfil || {
    sexo: per?.sexo || "hombre", edad: per?.edad || 0, peso: per?.pesoCorporal || 0, altura: 0,
    trabajo: 1, diasEntreno: app.plan?.dias.length || 3,
    objetivo: per?.objetivo === "grasa" ? "bajar" : per?.objetivo === "musculo" ? "subir" : "mantener",
    comidas: 4, dieta: "omni", sinTacc: false, sinLactosa: false, noCome: [], condiciones: [], ajuste: 0,
  };
  const p = comida.perfil;
  const calc = useMemo(() => (p ? calcular(p) : null), [p]);

  const cuerpo = (() => {
    if (!p || editando) return (
      <Formulario inicial={inicial} onCancelar={p ? () => setEditando(false) : undefined}
        onListo={(np) => { app.editarComida((c) => ({ ...c, perfil: { ...np, ajuste: c.perfil?.ajuste || 0 } })); setEditando(false); }} />
    );
    const stop = bloqueo(p);
    if (stop || !calc) return (
      <View>
        <Text style={s.h1}>Plan de comidas</Text>
        <Tarjeta><Text style={s.t}>🩺 Mejor con un profesional</Text><Text style={s.p}>{stop}</Text></Tarjeta>
        <Boton tipo="borde" onPress={() => setEditando(true)}>Cambiar mis datos</Boton>
      </View>
    );
    const d = porcionDia(calc);
    const sug = sugerirAjuste(p, comida.pesos, comida.ultimoAjuste);
    const lista = verSuper ? listaSuper(p, comida.elecciones) : [];
    return (
      <View>
        <Text style={s.h1}>Plan de comidas</Text>
        {calc.aviso ? <Text style={[s.p, { color: C.warn }]}>{calc.aviso}</Text> : null}

        <Tarjeta>
          <View style={{ flexDirection: "row", alignItems: "baseline", gap: 8 }}>
            <Text style={s.big}>{calc.kcal.toLocaleString("es-AR")}</Text><Text style={s.p}>kcal por día</Text>
          </View>
          <View style={s.macros}>
            {([["Proteínas", calc.prot, C.acc], ["Carbohidratos", calc.carbo, C.warn], ["Grasas", calc.grasa, C.ok]] as const).map(([t, g, col]) => (
              <View key={t} style={s.macro}><Text style={[s.macroN, { color: col }]}>{g} g</Text><Text style={s.chipD}>{t}</Text></View>
            ))}
          </View>
          <Text style={s.p}>💧 Agua: unos {String(calc.agua).replace(".", ",")} litros por día, más medio litro por cada hora de entrenamiento.</Text>
          {p.ajuste ? <Text style={s.chipD}>Incluye un ajuste de {p.ajuste > 0 ? "+" : ""}{p.ajuste} kcal según tu progreso.</Text> : null}
        </Tarjeta>

        <Seccion>Medí con tu mano</Seccion>
        <Tarjeta>
          <Text style={s.p}>Sin balanza: en el día tenés que llegar a más o menos</Text>
          <Text style={s.li}>✋ <Text style={s.b}>{fmt(Math.round(d.p * 2) / 2)} palmas</Text> de proteína (carne, pollo, pescado, huevo, tofu)</Text>
          <Text style={s.li}>🤲 <Text style={s.b}>{fmt(Math.round(d.c * 2) / 2)} puñados</Text> de carbohidratos (arroz, papa, fideos, pan, fruta)</Text>
          <Text style={s.li}>👍 <Text style={s.b}>{fmt(Math.round(d.g * 2) / 2)} pulgares</Text> de grasas (aceite, palta, frutos secos)</Text>
          <Text style={s.li}>✊ <Text style={s.b}>4 puños o más</Text> de verduras</Text>
          <Text style={s.chipD}>Palma: el tamaño y grosor de tu palma. Puñado: lo que entra en tu mano ahuecada. Pulgar: el tamaño de tu pulgar.</Text>
        </Tarjeta>

        <Seccion>Menú de ejemplo</Seccion>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingVertical: 4 }}>
          {DIAS.map((t, i) => <Chip key={t} on={dia === i} t={t + (i === hoyIdx() ? " · hoy" : "")} onPress={() => setDia(i)} />)}
        </ScrollView>
        {slots(p.comidas).map((sl) => {
          const pl = platoDe(p, dia, sl, comida.elecciones);
          if (!pl) return <Tarjeta key={sl.id}><Text style={s.t}>{sl.nombre}</Text><Text style={s.p}>No encontramos opciones con tus restricciones.</Text></Tarjeta>;
          return (
            <Tarjeta key={sl.id}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Text style={s.chipD}>{sl.nombre.toUpperCase()}</Text>
                <Pressable onPress={() => app.editarComida((c) => ({ ...c, elecciones: { ...c.elecciones, [dia + "-" + sl.id]: (c.elecciones[dia + "-" + sl.id] || 0) + 1 } }))}
                  accessibilityRole="button" accessibilityLabel={"Cambiar " + sl.nombre} style={s.cambiar}><Text style={s.cambiarT}>🔄 Cambiar</Text></Pressable>
              </View>
              <Text style={s.t}>{pl.nombre}</Text>
              {lineas(p, pl, porcionComida(calc, sl)).map((l) => <Text key={l} style={s.li}>{l}</Text>)}
            </Tarjeta>
          );
        })}

        <Seccion>Alrededor del entrenamiento</Seccion>
        <Tarjeta>
          <Text style={s.li}><Text style={s.b}>Antes (1 a 2 horas):</Text> una comida normal con carbohidratos y algo de proteína. Si entrenás temprano, alcanza con una fruta o una tostada 30 minutos antes.</Text>
          <Text style={s.li}><Text style={s.b}>Después (hasta 2 horas):</Text> una comida con 1 palma de proteína y carbohidratos. Puede ser la comida que te toca.</Text>
          <Text style={s.li}><Text style={s.b}>Durante:</Text> agua. Si pasás de una hora y media intensa, sumá una bebida deportiva o fruta.</Text>
        </Tarjeta>

        <Seccion>Lista del súper</Seccion>
        <Boton tipo="borde" onPress={() => setVerSuper(!verSuper)}>{verSuper ? "Ocultar la lista" : "Ver la lista de la semana"}</Boton>
        {lista.map((g) => (
          <Tarjeta key={g.grupo}><Text style={s.t}>{g.grupo}</Text>{g.items.map((it) => <Text key={it} style={s.li}>• {it}</Text>)}</Tarjeta>
        ))}

        <Seccion>Tu peso semana a semana</Seccion>
        <Tarjeta>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <TextInput value={kg} onChangeText={(v) => setKg(v.replace(/[^\d.,]/g, ""))} keyboardType="decimal-pad" placeholder="Tu peso hoy (kg)" placeholderTextColor={C.soft}
              style={[s.input, { flex: 1, minWidth: 0, marginTop: 0 }]} accessibilityLabel="Tu peso hoy en kilos" />
            <Pressable style={s.anotar} accessibilityRole="button" onPress={() => {
              const n = parseFloat(kg.replace(",", ".")); if (!(n > 30 && n < 300)) return;
              app.editarComida((c) => ({ ...c, pesos: [...c.pesos.filter((x) => x.fecha !== hoyISO()), { fecha: hoyISO(), kg: n }].sort((a, b) => a.fecha.localeCompare(b.fecha)) })); setKg("");
            }}><Text style={s.anotarT}>Anotar</Text></Pressable>
          </View>
          {comida.pesos.length ? <Text style={[s.chipD, { marginTop: 8 }]}>{comida.pesos.slice(-6).map((x) => corta(x.fecha) + ": " + String(x.kg).replace(".", ",") + " kg").join("  ·  ")}</Text> : null}
          <Text style={[s.p, { marginTop: 10 }]}>{sug.texto}</Text>
          {sug.delta ? <Boton onPress={() => app.editarComida((c) => ({ ...c, ultimoAjuste: hoyISO(), perfil: c.perfil ? { ...c.perfil, ajuste: (c.perfil.ajuste || 0) + sug.delta } : c.perfil }))}>
            {`Aplicar ${sug.delta > 0 ? "+" : ""}${sug.delta} kcal`}</Boton> : null}
        </Tarjeta>

        <Boton tipo="borde" onPress={() => setEditando(true)}>Cambiar mis datos</Boton>
        <Text style={s.aviso}>Las calorías salen de una fórmula estándar (Mifflin-St Jeor) y son una estimación. Es una guía general para personas sanas: no reemplaza a un nutricionista. Si tenés una condición de salud, consultá antes de cambiar tu alimentación.</Text>
      </View>
    );
  })();

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 16, paddingTop: ins.top + 16, paddingBottom: 140 }} keyboardShouldPersistTaps="handled">
      <View style={{ maxWidth: 640, width: "100%", alignSelf: "center" }}>{cuerpo}</View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  h1: { color: C.ink, fontFamily: F.titulo, fontSize: 38, marginBottom: 4 },
  p: { color: C.soft, fontFamily: F.texto, fontSize: 15, lineHeight: 22 },
  t: { color: C.ink, fontFamily: F.fuerte, fontSize: 17, marginVertical: 6 },
  li: { color: C.soft, fontFamily: F.texto, fontSize: 15, lineHeight: 22, marginBottom: 6 },
  b: { color: C.ink, fontFamily: F.fuerte },
  big: { color: C.ink, fontFamily: F.titulo, fontSize: 52 },
  lbl: { color: C.ink, fontFamily: F.fuerte, fontSize: 15, marginTop: 18, marginBottom: 8 },
  fila: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14, minHeight: 44, justifyContent: "center", alignItems: "center" },
  chipT: { color: C.soft, fontFamily: F.fuerte, fontSize: 14, textAlign: "center" },
  chipD: { color: C.soft, fontFamily: F.texto, fontSize: 12, lineHeight: 17 },
  input: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 12, color: C.ink, fontFamily: F.fuerte, fontSize: 18, padding: 12 },
  aviso: { color: C.soft, fontFamily: F.texto, fontSize: 13, lineHeight: 19, marginVertical: 16, opacity: 0.85 },
  macros: { flexDirection: "row", gap: 8, marginVertical: 10 },
  macro: { flex: 1, backgroundColor: C.card2, borderRadius: 12, padding: 10, alignItems: "center" },
  macroN: { fontFamily: F.titulo, fontSize: 26 },
  cambiar: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 10, backgroundColor: C.card2 },
  cambiarT: { color: C.ink, fontFamily: F.medio, fontSize: 13 },
  anotar: { backgroundColor: C.acc, borderRadius: 12, paddingHorizontal: 18, justifyContent: "center" },
  anotarT: { color: "#fff", fontFamily: F.fuerte, fontSize: 15 },
});
