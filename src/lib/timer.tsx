import { createAudioPlayer } from "expo-audio";
import * as Haptics from "expo-haptics";
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { Platform } from "react-native";

type T = { restante: number; activo: boolean; terminado: boolean; arrancar: (s: number) => void; sumar: (s: number) => void; saltar: () => void };
const Ctx = createContext<T | null>(null);
export const useTimer = () => useContext(Ctx)!;

export function TimerProvider({ children }: { children: React.ReactNode }) {
  const [fin, setFin] = useState(0);
  const [ahora, setAhora] = useState(Date.now());
  const [terminado, setTerminado] = useState(false);
  const sonado = useRef(true);
  const player = useRef<ReturnType<typeof createAudioPlayer> | null>(null);

  useEffect(() => {
    try { player.current = createAudioPlayer(require("../../assets/beep.wav")); } catch {}
    return () => { try { player.current?.remove(); } catch {} };
  }, []);

  useEffect(() => {
    if (!fin) return;
    const i = setInterval(() => setAhora(Date.now()), 250);
    return () => clearInterval(i);
  }, [fin]);

  const restante = fin ? Math.max(0, Math.ceil((fin - ahora) / 1000)) : 0;

  useEffect(() => {
    if (fin && restante === 0 && !sonado.current) {
      sonado.current = true;
      setTerminado(true);
      try { player.current?.seekTo(0); player.current?.play(); } catch {}
      if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      const t = setTimeout(() => { setFin(0); setTerminado(false); }, 3500);
      return () => clearTimeout(t);
    }
  }, [fin, restante]);

  const arrancar = useCallback((s: number) => { sonado.current = false; setTerminado(false); setAhora(Date.now()); setFin(Date.now() + s * 1000); }, []);
  const sumar = useCallback((s: number) => setFin((f) => (f ? f + s * 1000 : f)), []);
  const saltar = useCallback(() => { sonado.current = true; setFin(0); setTerminado(false); }, []);

  return <Ctx.Provider value={{ restante, activo: !!fin, terminado, arrancar, sumar, saltar }}>{children}</Ctx.Provider>;
}
