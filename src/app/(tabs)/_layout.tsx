import { Tabs } from "expo-router";
import { View } from "react-native";
import { IcoComida, IcoInicio, IcoPlan, IcoProgreso, IcoRutina } from "../../components/Iconos";
import { BarraTimer } from "../../components/BarraTimer";
import { C, F } from "../../lib/tema";
import { ProPanel } from "../../components/ProPanel";
import { usePro } from "../../lib/proCtx";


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
        <Tabs.Screen name="index" options={{ title: "Inicio", tabBarIcon: ({ focused }) => <IcoInicio size={24} color={focused ? C.acc : C.soft} /> }} />
        <Tabs.Screen name="hoy" options={{ title: "Rutina", tabBarIcon: ({ focused }) => <IcoRutina size={26} color={focused ? C.acc : C.soft} /> }} />
        <Tabs.Screen name="progreso" options={{ title: "Progreso", tabBarIcon: ({ focused }) => <IcoProgreso size={24} color={focused ? C.acc : C.soft} /> }} />
        <Tabs.Screen name="comida" options={{ title: "Comida", tabBarIcon: ({ focused }) => <IcoComida size={24} color={focused ? C.acc : C.soft} /> }} />
        <Tabs.Screen name="historial" options={{ href: null }} />
        <Tabs.Screen name="plan" options={{ title: "Plan", tabBarIcon: ({ focused }) => <IcoPlan size={24} color={focused ? C.acc : C.soft} /> }} />
      </Tabs>
      <BarraTimer abajo={76} />
    </View>
  );
}
