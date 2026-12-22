import React, { useState } from "react";
import { Linking, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { corta, hoyISO } from "../lib/fechas";
import { C, F } from "../lib/tema";
import { CALIBRA, calibrar, type Sugerencia } from "../lib/progresion";
import { Demo } from "./Demo";
import { router } from "expo-router";
import { modoDe } from "../lib/tecnica";
import type { Ejercicio } from "../lib/tipos";
import { Etiqueta, Tarjeta, toque } from "./ui";

type P = {
  e: Ejercicio;
  n: number;
  hechas: boolean[];
  historial: { fecha: string; kg: number }[];
  onSerie: (i: number, kg: number | null) => void;
  onPeso: (kg: number) => void;
  sug?: Sugerencia;
  carga?: string;
};

const nOkInicial = (h: boolean[]) => h.filter(Boolean).length;

export function EjercicioCard({ e, n, hechas, historial, onSerie, onPeso, sug, carga }: P) {
  const deHoy = historial.find((x) => x.fecha === hoyISO());
  const anterior = [...historial].reverse().find((x) => x.fecha !== hoyISO());

  const [kg, setKg] = useState<string>(
    deHoy ? String(deHoy.kg) : sug ? String(sug.kg) : anterior ? String(anterior.kg) : ""
  );
  const [abierto, setAbierto] = useState(false);
  const [calibrado, setCalibrado] = useState<string | null>(null);

  // Calibración: la primera vez que hace el ejercicio, después de la primera serie.
  const pedirCalibra =
    e.conPeso && !anterior && nOkInicial(hechas) === 1 && calibrado === null;

  const nOk = hechas.filter(Boolean).length;
  const listo = nOk === e.series;

  const num = () => {
    const v = parseFloat(kg.replace(",", "."));
    return isNaN(v) ? null : v;
  };

  const paso = (d: number) => {
    const v = Math.max(0, Math.round(((num() ?? 0) + d) * 2) / 2);
    setKg(String(v));
    onPeso(v);
    toque();
  };

  return (
    <Tarjeta ok={listo}>
      <View style={s.cab}>
        <Text style={s.nom}>
          <Text style={{ color: C.acc }}>{n}. </Text>
          {e.nombre}
        </Text>
        <Text style={s.meta}>{e.series} × {e.reps}</Text>
      </View>

      <View style={s.tags}>
        {e.etiqueta ? <Etiqueta>{e.etiqueta}</Etiqueta> : null}
        <Etiqueta color={C.soft} fondo={C.card2}>{e.sugerido}</Etiqueta>
      </View>

      {e.conPeso ? (
        <View style={s.pesoFila}>
          <Pressable
            accessibilityLabel="Bajar 2,5 kilos"
            onPress={() => paso(-2.5)}
            style={s.paso}
          >
            <Text style={s.pasoT}>−</Text>
          </Pressable>

          <View style={s.kgBox}>
            <TextInput
              value={kg}
              onChangeText={setKg}
              onEndEditing={() => {
                const v = num();
                if (v !== null) onPeso(v);
              }}
              keyboardType="decimal-pad"
              placeholder="0"
              placeholderTextColor={C.soft}
              style={s.kg}
              accessibilityLabel={"Peso en kilos para " + e.nombre}
              selectTextOnFocus
            />
            <Text style={s.kgU}>{e.porMano ? "kg c/u" : "kg"}</Text>
          </View>

          <Pressable
            accessibilityLabel="Subir 2,5 kilos"
            onPress={() => paso(2.5)}
            style={s.paso}
          >
            <Text style={s.pasoT}>+</Text>
          </Pressable>

          <Text style={s.ult} numberOfLines={2}>
            {anterior
              ? `Última vez\n${anterior.kg} kg · ${corta(anterior.fecha)}`
              : sug
                ? "Primera vez"
                : "Primera vez:\narrancá liviano"}
          </Text>
        </View>
      ) : null}

      {e.conPeso && sug && !deHoy ? (
        <Text
          style={[
            s.sug,
            {
              color:
                sug.tipo === "sube"
                  ? C.ok
                  : sug.tipo === "baja"
                    ? C.warn
                    : C.soft,
            },
          ]}
        >
          {sug.tipo === "sube"
            ? "↑ "
            : sug.tipo === "baja"
              ? "↓ "
              : sug.tipo === "inicio"
                ? "★ "
                : "= "}
          Hoy {sug.kg} kg{e.porMano ? " c/u" : ""}: {sug.motivo}
        </Text>
      ) : null}

      <View style={s.series}>
        {Array.from({ length: e.series }, (_, i) => (
          <Pressable
            key={i}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: !!hechas[i] }}
            accessibilityLabel={"Serie " + (i + 1)}
            onPress={() => {
              toque();
              onSerie(i, e.conPeso ? num() : null);
            }}
            style={[s.serie, hechas[i] && s.serieOk]}
          >
            <Text
              style={[
                s.serieT,
                hechas[i] && { color: C.bg },
              ]}
            >
              {hechas[i] ? "✓" : i + 1}
            </Text>
          </Pressable>
        ))}

        <Text style={s.desc}>
          ⏱ {e.descanso >= 90
            ? "1:" + String(e.descanso - 60).padStart(2, "0")
            : e.descanso + " s"}
        </Text>
      </View>

      {pedirCalibra ? (
        <View style={s.cal}>
          <Text style={s.calT}>
            ¿Cuántas repeticiones más podías hacer con {kg || "ese"} kg?
          </Text>

          <View style={s.calRow}>
            {CALIBRA.map((c) => (
              <Pressable
                key={c.t}
                style={s.calB}
                accessibilityRole="button"
                onPress={() => {
                  toque();
                  const v = num();

                  if (v !== null) {
                    const nuevo = calibrar(v, c.f, carga);

                    if (nuevo !== v) {
                      setKg(String(nuevo));
                      onPeso(nuevo);
                    }

                    setCalibrado(
                      c.f === 1
                        ? `Perfecto: seguí con ${v} kg.`
                        : `Ajustado a ${nuevo} kg para las próximas series.`
                    );
                  } else {
                    setCalibrado("");
                  }
                }}
              >
                <Text style={s.calBT}>{c.t}</Text>
                <Text style={s.calBD}>{c.d}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      {calibrado ? (
        <Text style={[s.sug, { color: C.ok }]}>
          ✓ {calibrado}
        </Text>
      ) : null}

      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Pressable
          onPress={() => setAbierto(!abierto)}
          style={s.comoBtn}
          accessibilityRole="button"
        >
          <Text style={s.comoBtnT}>
            {abierto ? "▾" : "▸"} Cómo se hace
          </Text>
        </Pressable>
        {modoDe(e.id) ? (
          <Pressable onPress={() => { toque(); router.push({ pathname: "/tecnica", params: { id: e.id } }); }} accessibilityRole="button"
            style={{ backgroundColor: C.accSoft, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 7, marginTop: 8 }}>
            <Text style={{ color: C.acc, fontFamily: F.fuerte, fontSize: 13 }}>📷 Revisá tu técnica</Text>
          </Pressable>
        ) : null}
      </View>

      {abierto ? (
        <View>
          <Demo id={e.id} />
          <Text style={s.como}>{e.como}</Text>

          <Pressable
            style={s.yt}
            accessibilityRole="link"
            onPress={() =>
              Linking.openURL(
                "https://www.youtube.com/results?search_query=" +
                  encodeURIComponent(e.video + " técnica correcta")
              )
            }
          >
            <Text style={s.ytT}>
              ▶ Ver video completo en YouTube
            </Text>
          </Pressable>
        </View>
      ) : null}
    </Tarjeta>
  );
}

const s = StyleSheet.create({
  cab: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    gap: 10,
  },
  nom: {
    flex: 1,
    color: C.ink,
    fontFamily: F.titulo,
    fontSize: 25,
    lineHeight: 27,
  },
  meta: {
    color: C.ink,
    fontFamily: F.fuerte,
    fontSize: 15,
  },
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  pesoFila: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 14,
  },
  paso: {
    width: 44,
    height: 48,
    borderRadius: 12,
    backgroundColor: C.card2,
    alignItems: "center",
    justifyContent: "center",
  },
  pasoT: {
    color: C.ink,
    fontFamily: F.fuerte,
    fontSize: 22,
  },
  kgBox: {
    flexDirection: "row",
    alignItems: "baseline",
    backgroundColor: C.bg,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: C.line,
    paddingHorizontal: 10,
    height: 48,
    alignContent: "center",
  },
  kg: {
    color: C.ink,
    fontFamily: F.titulo,
    fontSize: 26,
    width: 58,
    textAlign: "right",
    height: 44,
    paddingVertical: 0,
  },
  kgU: {
    color: C.soft,
    fontFamily: F.medio,
    fontSize: 13,
    marginLeft: 4,
  },
  ult: {
    flex: 1,
    color: C.soft,
    fontFamily: F.texto,
    fontSize: 12,
    lineHeight: 16,
    marginLeft: 4,
  },
  sug: {
    fontFamily: F.medio,
    fontSize: 13,
    marginTop: 8,
    lineHeight: 18,
  },
  cal: {
    backgroundColor: C.accSoft,
    borderRadius: 14,
    padding: 12,
    marginTop: 12,
  },
  calT: {
    color: C.ink,
    fontFamily: F.fuerte,
    fontSize: 14,
  },
  calRow: {
    flexDirection: "row",
    gap: 6,
    marginTop: 10,
  },
  calB: {
    flex: 1,
    backgroundColor: C.bg,
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: "center",
    minHeight: 52,
    justifyContent: "center",
  },
  calBT: {
    color: C.ink,
    fontFamily: F.titulo,
    fontSize: 20,
  },
  calBD: {
    color: C.soft,
    fontFamily: F.medio,
    fontSize: 10,
  },
  series: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 10,
    marginTop: 14,
  },
  serie: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: C.line,
    backgroundColor: C.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  serieOk: {
    backgroundColor: C.ok,
    borderColor: C.ok,
  },
  serieT: {
    color: C.ink,
    fontFamily: F.titulo,
    fontSize: 20,
  },
  desc: {
    color: C.soft,
    fontFamily: F.medio,
    fontSize: 13,
    marginLeft: 4,
  },
  comoBtn: {
    marginTop: 10,
    minHeight: 36,
    justifyContent: "center",
  },
  comoBtnT: {
    color: C.acc,
    fontFamily: F.fuerte,
    fontSize: 14,
  },
  como: {
    color: C.ink,
    fontFamily: F.texto,
    fontSize: 15,
    lineHeight: 22,
    opacity: 0.9,
  },
  yt: {
    marginTop: 12,
    alignSelf: "flex-start",
    backgroundColor: "#E62117",
    borderRadius: 12,
    paddingHorizontal: 14,
    minHeight: 44,
    justifyContent: "center",
  },
  ytT: {
    color: "#fff",
    fontFamily: F.fuerte,
    fontSize: 15,
  },
});