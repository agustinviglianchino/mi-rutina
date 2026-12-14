import { BarlowCondensed_600SemiBold, BarlowCondensed_800ExtraBold } from "@expo-google-fonts/barlow-condensed";
import { Inter_400Regular, Inter_500Medium, Inter_700Bold } from "@expo-google-fonts/inter";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AppProvider } from "../lib/store";
import { C } from "../lib/tema";
import { TimerProvider } from "../lib/timer";

export default function Raiz() {
  const [ok] = useFonts({ BarlowCondensed_600SemiBold, BarlowCondensed_800ExtraBold, Inter_400Regular, Inter_500Medium, Inter_700Bold });
  if (!ok) return <View style={{ flex: 1, backgroundColor: C.bg }} />;
  return (
    <SafeAreaProvider>
      <AppProvider>
        <TimerProvider>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
            <Stack.Screen name="editar" options={{ presentation: "modal" }} />
            <Stack.Screen name="test" options={{ presentation: "modal" }} />
          </Stack>
        </TimerProvider>
      </AppProvider>
    </SafeAreaProvider>
  );
}
