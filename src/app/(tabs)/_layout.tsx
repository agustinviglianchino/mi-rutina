import { Tabs } from "expo-router";
import { Text, View } from "react-native";
import { BarraTimer } from "../../components/BarraTimer";
import { C, F } from "../../lib/tema";
import { ProPanel } from "../../components/ProPanel";
import { usePro } from "../../lib/proCtx";

const Icono = ({ e, on }: { e: string; on: boolean }) => <Text style={{ fontSize: 20, opacity: on ? 1 : 0.5 }}>{e}</Text>;

export default function TabsLayout() {
  const pro = usePro();
  // Pasados los días gratis sin Pro, se muestra la pantalla para suscribirse.
  if (pro.bloqueado) return <ProPanel bloqueado />;
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Tabs screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: C.bg },
        tabBarStyle: { backgroundColor: C.card, borderTopColor: C.line, height: 64, paddingTop: 6 },
        tabBarActiveTintColor: C.acc, tabBarInactiveTintColor: C.soft,
        tabBarLabelStyle: { fontFamily: F.fuerte, fontSize: 11 },
      }}>
        <Tabs.Screen name="index" options={{ title: "Hoy", tabBarIcon: ({ focused }) => <Icono e="🏋️" on={focused} /> }} />
        <Tabs.Screen name="progreso" options={{ title: "Progreso", tabBarIcon: ({ focused }) => <Icono e="📈" on={focused} /> }} />
        <Tabs.Screen name="comida" options={{ title: "Comida", tabBarIcon: ({ focused }) => <Icono e="🥗" on={focused} /> }} />
        <Tabs.Screen name="historial" options={{ title: "Historial", tabBarIcon: ({ focused }) => <Icono e="🗓️" on={focused} /> }} />
        <Tabs.Screen name="plan" options={{ title: "Plan", tabBarIcon: ({ focused }) => <Icono e="📋" on={focused} /> }} />
      </Tabs>
      <BarraTimer abajo={76} />
    </View>
  );
}
