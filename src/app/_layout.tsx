import { BarlowCondensed_600SemiBold, BarlowCondensed_800ExtraBold } from "@expo-google-fonts/barlow-condensed";
import { Inter_400Regular, Inter_500Medium, Inter_700Bold } from "@expo-google-fonts/inter";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Platform, Pressable, Text, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppProvider } from "../lib/store";
import { ProProvider } from "../lib/proCtx";
import { C } from "../lib/tema";
import { TimerProvider } from "../lib/timer";

export default function Raiz() {
  const [ok, error] = useFonts({ BarlowCondensed_600SemiBold, BarlowCondensed_800ExtraBold, Inter_400Regular, Inter_500Medium, Inter_700Bold });
  // Si las letras tardan o fallan, la app arranca igual con las del sistema.
  const [espera, setEspera] = useState(true);
  useEffect(() => { const t = setTimeout(() => setEspera(false), 3000); return () => clearTimeout(t); }, []);
  if (!ok && !error && espera) return <View style={{ flex: 1, backgroundColor: C.bg }} />;
  return (
    <SafeAreaProvider>
      <AppProvider>
        <ProProvider>
        <TimerProvider>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
            <Stack.Screen name="editar" options={{ presentation: "modal" }} />
            <Stack.Screen name="test" options={{ presentation: "modal" }} />
            <Stack.Screen name="guia" options={{ presentation: "modal" }} />
            <Stack.Screen name="pro" />
            <Stack.Screen name="tecnica" />
            <Stack.Screen name="desafios" />
          </Stack>
        </TimerProvider>
        </ProProvider>
      </AppProvider>
    </SafeAreaProvider>
  );
}

/** Borra la copia guardada de la app (no los datos) y la vuelve a cargar. */
export async function reparar() {
  if (Platform.OS !== "web") return;
  try {
    const regs = await navigator.serviceWorker?.getRegistrations?.();
    await Promise.all((regs || []).map((r) => r.unregister()));
    const ks = await caches?.keys?.();
    await Promise.all((ks || []).map((k) => caches.delete(k)));
  } catch {}
  location.reload();
}

/** Si algo se rompe, en vez de pantalla en blanco mostramos qué pasó y cómo arreglarlo. */
export function ErrorBoundary({ error, retry }: { error: Error; retry: () => Promise<void> }) {
  const b = { backgroundColor: C.acc, borderRadius: 14, padding: 16, alignItems: "center" as const, marginTop: 12 };
  return (
    <View style={{ flex: 1, backgroundColor: C.bg, padding: 24, justifyContent: "center" }}>
      <Text style={{ color: C.ink, fontSize: 26, fontWeight: "800", marginBottom: 8 }}>Algo falló 😕</Text>
      <Text style={{ color: C.soft, fontSize: 15, lineHeight: 22 }}>Tus datos están a salvo. Tocá "Reparar" para bajar la última versión de la app.</Text>
      <Pressable style={b} onPress={reparar}><Text style={{ color: "#fff", fontWeight: "800", fontSize: 18 }}>Reparar</Text></Pressable>
      <Pressable style={[b, { backgroundColor: "transparent", borderWidth: 1, borderColor: C.line }]} onPress={retry}><Text style={{ color: C.ink, fontWeight: "700" }}>Reintentar</Text></Pressable>
      <Text selectable style={{ color: C.soft, fontSize: 12, marginTop: 20 }}>Detalle: {String(error?.message || error)}</Text>
    </View>
  );
}
