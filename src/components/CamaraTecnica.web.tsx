// Cámara con detector de postura (solo web). El video se procesa en el celu y no se guarda ni se manda.
import React, { useEffect, useRef, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Entrenador, HUESOS, type Aviso, type Modo, type Punto } from "../lib/tecnica";
import { C, F } from "../lib/tema";

function base() {
  const b = location.pathname.split("/")[1] || "app";
  return `${location.origin}/${b}/mediapipe`;
}
let detector: Promise<any> | null = null;
function cargarDetector() {
  if (!detector) detector = (async () => {
    const url = base();
    // Se carga aparte (no va en el código de la app) para que la app no pese más.
    const mod = await (new Function("u", "return import(u)"))(url + "/vision_bundle.mjs");
    const files = await mod.FilesetResolver.forVisionTasks(url);
    const crear = (delegate: "GPU" | "CPU") => mod.PoseLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: url + "/pose.task", delegate }, runningMode: "VIDEO", numPoses: 1,
    });
    try { return await crear("GPU"); } catch { return await crear("CPU"); }
  })();
  detector.catch(() => { detector = null; });
  return detector;
}

function decir(t: string) {
  try {
    const s = window.speechSynthesis; if (!s) return;
    s.cancel();
    const u = new SpeechSynthesisUtterance(t.replace(/^Rep \d+: /, ""));
    u.lang = "es-AR"; u.rate = 1.05; s.speak(u);
  } catch {}
}

export function CamaraTecnica({ modo, onCerrar }: { modo: Modo; onCerrar: () => void }) {
  const video = useRef<HTMLVideoElement | null>(null);
  const lienzo = useRef<HTMLCanvasElement | null>(null);
  const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando");
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState<Aviso>({ texto: "Preparando la cámara…", ok: true });
  const [reps, setReps] = useState(0);
  const [seg, setSeg] = useState(0);
  const [voz, setVoz] = useState(true);
  const vozRef = useRef(true); vozRef.current = voz;
  const [frontal, setFrontal] = useState(true);

  useEffect(() => {
    let vivo = true, stream: MediaStream | null = null, raf = 0;
    const ent = new Entrenador(modo);
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: frontal ? "user" : "environment", width: { ideal: 720 }, height: { ideal: 1280 } }, audio: false });
        const v = video.current!; v.srcObject = stream; await v.play();
        const det = await cargarDetector();
        if (!vivo) return;
        setEstado("listo");
        let ultimoT = -1;
        const ciclo = () => {
          if (!vivo) return;
          const v2 = video.current, cv = lienzo.current;
          if (v2 && cv && v2.readyState >= 2 && v2.currentTime !== ultimoT) {
            ultimoT = v2.currentTime;
            const ahora = performance.now();
            const r = det.detectForVideo(v2, ahora);
            const l: Punto[] | undefined = r?.landmarks?.[0];
            cv.width = v2.videoWidth; cv.height = v2.videoHeight;
            const g = cv.getContext("2d")!;
            g.clearRect(0, 0, cv.width, cv.height);
            if (l) {
              g.lineWidth = Math.max(4, cv.width / 120); g.lineCap = "round"; g.strokeStyle = C.acc;
              for (const [a, b] of HUESOS) {
                if ((l[a].visibility ?? 0) < 0.5 || (l[b].visibility ?? 0) < 0.5) continue;
                g.beginPath(); g.moveTo(l[a].x * cv.width, l[a].y * cv.height); g.lineTo(l[b].x * cv.width, l[b].y * cv.height); g.stroke();
              }
              g.fillStyle = "#F4F1EC";
              for (const i of [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]) {
                if ((l[i].visibility ?? 0) < 0.5) continue;
                g.beginPath(); g.arc(l[i].x * cv.width, l[i].y * cv.height, Math.max(5, cv.width / 90), 0, Math.PI * 2); g.fill();
              }
            }
            const a = ent.analizar(l, ahora);
            if (a) { setAviso(a); if (vozRef.current && (a.texto.startsWith("Rep") || !a.ok)) decir(a.texto); }
            setReps(ent.reps); setSeg(ent.segundos);
          }
          raf = requestAnimationFrame(ciclo);
        };
        ciclo();
      } catch (e: any) {
        if (!vivo) return;
        setEstado("error");
        setError(e?.name === "NotAllowedError" ? "No diste permiso para usar la cámara. Activalo en los ajustes del navegador y probá de nuevo." : "No pudimos abrir la cámara o el detector. Probá de nuevo con buena conexión.");
      }
    })();
    return () => { vivo = false; cancelAnimationFrame(raf); stream?.getTracks().forEach((t) => t.stop()); try { window.speechSynthesis?.cancel(); } catch {} };
  }, [modo, frontal]);

  const espejo = frontal ? { transform: "scaleX(-1)" } : {};
  const caja: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", ...espejo };
  return (
    <View style={{ flex: 1, backgroundColor: "#000" }}>
      <video ref={video} playsInline muted style={caja} />
      <canvas ref={lienzo} style={caja} />
      <View style={{ position: "absolute", top: 16, left: 16, right: 16, flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
        <Pressable onPress={onCerrar} style={boton}><Text style={botonT}>✕ Cerrar</Text></Pressable>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Pressable onPress={() => setFrontal(!frontal)} style={boton}><Text style={botonT}>🔄</Text></Pressable>
          <Pressable onPress={() => setVoz(!voz)} style={boton}><Text style={botonT}>{voz ? "🔊 Voz" : "🔇 Voz"}</Text></Pressable>
        </View>
      </View>
      {estado === "listo" ? (
        <View style={{ position: "absolute", top: 76, right: 16, backgroundColor: C.acc, borderRadius: 20, paddingHorizontal: 18, paddingVertical: 8, alignItems: "center" }}>
          <Text style={{ color: C.bg, fontFamily: F.titulo, fontSize: 48, lineHeight: 50 }}>{modo === "plancha" ? seg + "s" : reps}</Text>
          <Text style={{ color: C.bg, fontFamily: F.fuerte, fontSize: 11 }}>{modo === "plancha" ? "ALINEADO" : "REPS"}</Text>
        </View>
      ) : null}
      <View style={{ position: "absolute", left: 16, right: 16, bottom: 28, backgroundColor: estado === "error" ? C.danger : aviso.ok ? "rgba(14,14,16,.88)" : C.warn, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: aviso.ok ? C.acc : C.warn }}>
        <Text style={{ color: estado === "error" || aviso.ok ? C.ink : C.bg, fontFamily: F.fuerte, fontSize: 18, lineHeight: 24 }}>
          {estado === "error" ? error : estado === "cargando" ? "Preparando el detector… (la primera vez tarda unos segundos)" : aviso.texto}
        </Text>
      </View>
    </View>
  );
}
const boton = { backgroundColor: "rgba(14,14,16,.75)", borderRadius: 99, paddingHorizontal: 14, paddingVertical: 9, borderWidth: 1, borderColor: C.line };
const botonT = { color: C.ink, fontFamily: F.fuerte, fontSize: 14 };
