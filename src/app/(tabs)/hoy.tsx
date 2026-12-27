
import { Redirect, router } from "expo-router";
import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CompartirRutina } from "../../components/CompartirRutina";
import { Festejo, ParaTuRutina, Recordatorio } from "../../components/Logros";
import { EjercicioCard } from "../../components/EjercicioCard";
import { Boton, Fila, Seccion, Tarjeta, toque } from "../../components/ui";
import { DIAS, hoyISO } from "../../lib/fechas";
import { usePro } from "../../lib/proCtx";
import { useApp } from "../../lib/store";
import { C, F } from "../../lib/tema";
import { sugerir } from "../../lib/progresion";
import { useTimer } from "../../lib/timer";

const CARAS = ["😫", "😕", "😐", "🙂", "💪"];

export default function Hoy() {
  const app = useApp();
  const pro = usePro();
  const timer = useTimer();
  const ins = useSafeAreaInsets();

  const [elegido, setElegido] = useState<string | null>(null);
  const [movAbierta, setMovAbierta] = useState(true);
  const [guiaVista, setGuiaVista] = useState(false);
  const [fin, setFin] = useState(false);

  if (!app.listo) {
    return <View style={{ flex: 1, backgroundColor: C.bg }} />;
  }

  if (!app.plan) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg, padding: 24, paddingTop: ins.top + 40, gap: 14 }}>
        <Text style={{ color: C.ink, fontFamily: F.titulo, fontSize: 40, lineHeight: 42, textTransform: "uppercase" }}>Todavía no tenés rutina</Text>
        <Text style={{ color: C.soft, fontFamily: F.texto, fontSize: 16, lineHeight: 23 }}>Contestá unas preguntas y te armamos un plan de 4 semanas: ejercicios, series, descansos y con cuánto peso arrancar.</Text>
        <Boton onPress={() => router.push("/bienvenida")}>Armar mi rutina</Boton>
      </View>
    );
  }

  const plan = app.plan;
  const diaId = elegido || app.diaSugerido();
  const dia = plan.dias.find((d) => d.id === diaId) || plan.dias[0];
  const ses = app.sesionDe(dia.id);
  const sem = app.semana();

  const hoyToca = dia.diasSemana.includes(new Date().getDay());
  const yaHoy = app.datos.registro.some((r) => r.fecha === hoyISO());
  const totalEntrenos = app.datos.registro.length;

  const estaSemana = app.datos.registro.filter((r) => {
    const d = new Date(r.fecha + "T12:00");
    const h = new Date();
    const lunes = new Date(h);

    lunes.setDate(h.getDate() - ((h.getDay() + 6) % 7));
    lunes.setHours(0, 0, 0, 0);

    return d >= lunes;
  }).length;

  const { ok, tot } = (() => {
    let ok = 0;
    let tot = 0;
    let coreHecho = false;

    for (const e of dia.ejercicios) {
      const n = (ses.hechas[e.id] || []).filter(Boolean).length;
      ok += n;

      if (e.grupo === "core") {
        if (n) {
          coreHecho = true;
          tot += e.series;
        }
      } else {
        tot += e.series;
      }
    }

    if (dia.ejercicios.some((e) => e.grupo === "core") && !coreHecho) {
      tot += 2;
    }

    return { ok, tot };
  })();

  const pct = tot ? Math.min(100, Math.round((ok / tot) * 100)) : 0;

  const movHecha = dia.movilidad.every((_, i) => ses.mov[i]);

  const f0 = new Date().toLocaleDateString("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  const ultimo = app.datos.registro[app.datos.registro.length - 1];

  const huboMolestias =
    !!ultimo?.molestias &&
    !/^(nada|ninguna?|no|0|-)\.?$/i.test(ultimo.molestias.trim());

  const lento =
    app.datos.fuente === "propia"
      ? app.datos.perfil?.objetivo === "lesion"
      : true;

  const cargaDe = (e: { id: string; carga?: string }) =>
    e.carga ||
    (/swing/.test(e.id)
      ? "rusa"
      : /jalon|triceps|face|polea|femoral/.test(e.id)
        ? "maquina"
        : /press-pecho|press-hombro|remo|curl|farmer|goblet/.test(e.id)
          ? "mancuerna"
          : "barra");

  const fecha = f0.charAt(0).toUpperCase() + f0.slice(1).toLowerCase();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: C.bg }}
      contentContainerStyle={{ paddingBottom: 160 }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={[s.head, { paddingTop: ins.top + 18 }]}>
        <View style={s.headRow}>
          <View style={{ flex: 1 }}>
            <Text style={s.fecha}>{fecha}</Text>

            <Text style={s.titulo}>{dia.nombre}</Text>

            <Text style={s.sub}>
              {hoyToca ? "Hoy toca" : "Próximo entrenamiento"} ·{" "}
              {dia.diasSemana.map((x) => DIAS[x]).join(" · ")}
            </Text>
          </View>

          <View style={s.racha}>
            <Text style={s.rachaN}>
              {estaSemana}
              <Text style={s.rachaDe}>/{plan.dias.length}</Text>
            </Text>

            <Text style={s.rachaT}>esta semana</Text>
          </View>
        </View>

        <View style={s.semana}>
          <Text style={s.semanaT}>
            <Text style={{ fontFamily: F.fuerte }}>
              {plan.profe ? `${pro.avisoProfe ? "🔄 " + pro.avisoProfe + " " : ""}Semana ${sem} con la rutina de tu profe.` : `Semana ${sem} de ${plan.semanas}.`}{" "}
            </Text>
            {plan.profe ? "Anotá los kilos de cada serie para ver cuánto mejorás." : plan.consejosSemana[sem - 1] || ""}
          </Text>
        </View>

        <View style={s.progRow}>
          <Text style={s.progT}>
            {ok} de {tot} series
          </Text>
          <Text style={s.progT}>{pct}%</Text>
        </View>

        <View style={s.bar}>
          <View style={[s.barIn, { width: `${pct}%` }]} />
        </View>
      </View>

      <View style={s.cuerpo}>
        {app.datos.registro.length === 0 && !guiaVista ? (
          <Pressable
            onPress={() => {
              setGuiaVista(true);
              router.push("/guia");
            }}
            accessibilityRole="button"
          >
            <Tarjeta style={{ borderColor: C.acc }}>
              <Text style={s.aviso}>
                👋 ¿Primera vez? Tocá acá y mirá cómo se usa en 1 minuto.
              </Text>
            </Tarjeta>
          </Pressable>
        ) : null}

        {app.planNuevo && app.datos.fuente === "agustin" ? (
          <Pressable onPress={app.cerrarAviso}>
            <Tarjeta style={{ borderColor: C.acc }}>
              <Text style={s.aviso}>
                ✨ Tu rutina se actualizó. Tocá para cerrar.
              </Text>
            </Tarjeta>
          </Pressable>
        ) : null}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingTop: 16 }}
        >
          {plan.dias.map((d) => (
            <Pressable
              key={d.id}
              onPress={() => {
                toque();
                setElegido(d.id);
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: d.id === dia.id }}
              style={[s.dia, d.id === dia.id && s.diaOn]}
            >
              <Text
                style={[
                  s.diaT,
                  d.id === dia.id && { color: C.bg },
                ]}
              >
                {d.nombre.split(" y ")[0].split(",")[0]}
              </Text>

              <Text
                style={[
                  s.diaS,
                  d.id === dia.id && { color: C.bg },
                ]}
              >
                {d.diasSemana.map((x) => DIAS[x]).join(" · ")}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <Text style={s.regla}>{plan.regla}</Text>

        <Pressable onPress={() => setMovAbierta(!movAbierta)}>
          <Seccion extra={movHecha ? "✓ Hecha" : dia.movilidadMin}>
            {movAbierta ? "▾" : "▸"} Movilidad
          </Seccion>
        </Pressable>

        {movAbierta ? (
          <Tarjeta style={{ paddingVertical: 4 }}>
            {dia.movilidad.map((m, i) => (
              <Fila
                key={i}
                hecho={!!ses.mov[i]}
                titulo={m.nombre}
                detalle={m.detalle}
                dosis={m.dosis}
                onPress={() =>
                  app.editarSesion(dia.id, (x) => {
                    const mov = x.mov.slice();
                    mov[i] = !mov[i];
                    return { ...x, mov };
                  })
                }
              />
            ))}
          </Tarjeta>
        ) : null}

        <Seccion extra={`${dia.ejercicios.length} ejercicios`}>
          Entrenamiento
        </Seccion>

        {dia.ejercicios.map((e, n) => (
          <EjercicioCard
            key={dia.id + e.id}
            e={e}
            n={n + 1}
            hechas={ses.hechas[e.id] || []}
            historial={app.datos.pesos[e.id] || []}
            onPeso={(kg) => app.ponerPeso(e.id, kg)}
            carga={cargaDe(e)}
            sug={
              e.conPeso
                ? sugerir(app.datos.pesos[e.id] || [], {
                    carga: cargaDe(e),
                    inicioKg: e.inicioKg,
                    lento,
                    molestias: huboMolestias,
                    descarga: sem === plan.semanas,
                  })
                : null
            }
            onSerie={(i, kg) => {
              const marcar = !(ses.hechas[e.id] || [])[i];

              app.editarSesion(dia.id, (x) => {
                const h = (x.hechas[e.id] || []).slice();
                h[i] = !h[i];

                return {
                  ...x,
                  hechas: { ...x.hechas, [e.id]: h },
                };
              });

              if (marcar && kg !== null) {
                app.ponerPeso(e.id, kg);
              }

              if (marcar) {
                timer.arrancar(e.descanso);
              }
            }}
          />
        ))}

        <Seccion extra="3–5 min">Vuelta a la calma</Seccion>

        <Tarjeta style={{ paddingVertical: 4 }}>
          {plan.vueltaCalma.map((m, i) => (
            <Fila
              key={i}
              hecho={!!ses.calma[i]}
              titulo={m.nombre}
              detalle={m.detalle}
              dosis={m.dosis}
              onPress={() =>
                app.editarSesion(dia.id, (x) => {
                  const c = x.calma.slice();
                  c[i] = !c[i];

                  return { ...x, calma: c };
                })
              }
            />
          ))}
        </Tarjeta>

        {yaHoy ? (
          <Tarjeta
            ok
            style={{ alignItems: "center", paddingVertical: 24 }}
          >
            <Text style={s.hechoT}>¡Entrenamiento hecho! 💪</Text>

            <Text style={s.hechoS}>
              Trabajado, no agotado. Llevás {totalEntrenos}{" "}
              {totalEntrenos === 1
                ? "entrenamiento"
                : "entrenamientos"}.
            </Text>
          </Tarjeta>
        ) : (
          <Tarjeta>
            <Text style={s.finT}>¿Cómo te sentiste?</Text>

            <View style={s.caras}>
              {CARAS.map((c, i) => (
                <Pressable
                  key={i}
                  onPress={() => {
                    toque();
                    app.editarSesion(dia.id, (x) => ({
                      ...x,
                      energia: i + 1,
                    }));
                  }}
                  accessibilityLabel={`Energía ${i + 1} de 5`}
                  accessibilityState={{
                    selected: ses.energia === i + 1,
                  }}
                  style={[
                    s.cara,
                    ses.energia === i + 1 && s.caraOn,
                  ]}
                >
                  <Text style={{ fontSize: 26 }}>{c}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={s.lbl}>
              Molestias (rodilla, aductor, hombro…)
            </Text>

            <TextInput
              defaultValue={ses.molestias}
              multiline
              placeholder="Ej.: nada / tiró un poco el aductor"
              placeholderTextColor={C.soft}
              onEndEditing={(ev) => {
                const v = ev.nativeEvent.text.trim().slice(0, 300);

                app.editarSesion(dia.id, (x) => ({
                  ...x,
                  molestias: v,
                }));
              }}
              onBlur={(ev: any) => {
                const v = String(
                  ev?.nativeEvent?.text ??
                    ev?.target?.value ??
                    ""
                )
                  .trim()
                  .slice(0, 300);

                if (v) {
                  app.editarSesion(dia.id, (x) => ({
                    ...x,
                    molestias: v,
                  }));
                }
              }}
              style={s.input}
            />

            <Boton
              disabled={!ok}
              onPress={() => {
                timer.saltar();
                app.terminar(dia.id);
                setFin(true);
              }}
            >
              Terminar entrenamiento
            </Boton>
          </Tarjeta>
        )}

        <ParaTuRutina />
        <Recordatorio />

        <View style={{ marginTop: 24 }}>
          <CompartirRutina />
        </View>
        <Festejo visible={fin} onCerrar={() => setFin(false)} />
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  head: {
    backgroundColor: C.acc,
    paddingHorizontal: 20,
    paddingBottom: 18,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  headRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },

  // Texto oscuro sobre verde lima
  fecha: {
    color: C.bg,
    fontFamily: F.medio,
    fontSize: 14,
    opacity: 0.9,
  },
  titulo: {
    color: C.bg,
    fontFamily: F.titulo,
    fontSize: 40,
    lineHeight: 42,
    marginTop: 2,
  },
  sub: {
    color: C.bg,
    fontFamily: F.medio,
    fontSize: 13,
    opacity: 0.9,
    marginTop: 4,
  },
  racha: {
    backgroundColor: "rgba(0,0,0,.18)",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: "center",
  },
  rachaN: {
    color: C.bg,
    fontFamily: F.titulo,
    fontSize: 34,
    lineHeight: 36,
  },
  rachaDe: {
    fontSize: 20,
    opacity: 0.8,
  },
  rachaT: {
    color: C.bg,
    fontFamily: F.medio,
    fontSize: 11,
  },
  semana: {
    backgroundColor: "rgba(0,0,0,.18)",
    borderRadius: 14,
    padding: 12,
    marginTop: 14,
  },
  semanaT: {
    color: C.bg,
    fontFamily: F.texto,
    fontSize: 14,
    lineHeight: 20,
  },
  progRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
  },
  progT: {
    color: C.bg,
    fontFamily: F.fuerte,
    fontSize: 14,
  },
  bar: {
    height: 10,
    borderRadius: 5,
    backgroundColor: "rgba(0,0,0,.25)",
    marginTop: 6,
    overflow: "hidden",
  },
  barIn: {
    height: "100%",
    backgroundColor: C.bg,
    borderRadius: 5,
  },

  // Contenido original
  cuerpo: {
    paddingHorizontal: 16,
    maxWidth: 640,
    width: "100%",
    alignSelf: "center",
  },
  aviso: {
    color: C.ink,
    fontFamily: F.medio,
    fontSize: 15,
  },
  dia: {
    borderRadius: 16,
    borderWidth: 2,
    borderColor: C.line,
    backgroundColor: C.card,
    paddingHorizontal: 16,
    paddingVertical: 10,
    minHeight: 56,
    justifyContent: "center",
  },
  diaOn: {
    backgroundColor: C.ink,
    borderColor: C.ink,
  },
  diaT: {
    color: C.ink,
    fontFamily: F.titulo,
    fontSize: 19,
  },
  diaS: {
    color: C.soft,
    fontFamily: F.medio,
    fontSize: 12,
  },
  regla: {
    color: C.soft,
    fontFamily: F.texto,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 14,
  },
  hechoT: {
    color: C.ink,
    fontFamily: F.titulo,
    fontSize: 30,
  },
  hechoS: {
    color: C.soft,
    fontFamily: F.texto,
    fontSize: 14,
    marginTop: 6,
    textAlign: "center",
  },
  finT: {
    color: C.ink,
    fontFamily: F.titulo,
    fontSize: 24,
  },
  caras: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
  },
  cara: {
    flex: 1,
    minHeight: 52,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: C.line,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: C.bg,
  },
  caraOn: {
    borderColor: C.acc,
    backgroundColor: C.accSoft,
  },
  lbl: {
    color: C.ink,
    fontFamily: F.fuerte,
    fontSize: 14,
    marginTop: 16,
  },
  input: {
    color: C.ink,
    fontFamily: F.texto,
    fontSize: 16,
    backgroundColor: C.bg,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: C.line,
    padding: 12,
    minHeight: 72,
    marginTop: 8,
    textAlignVertical: "top",
  },
});