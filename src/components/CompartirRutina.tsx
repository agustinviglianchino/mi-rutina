import React, { useState } from "react";
import { Platform, Text } from "react-native";
import { compartirRutina } from "../lib/compartir";
import { useApp } from "../lib/store";
import { C, F } from "../lib/tema";
import { Boton } from "./ui";

/** Botón "Compartí tu rutina": imagen para historias con el link de Plena. Solo en la web. */
export function CompartirRutina() {
  const app = useApp();
  const [msg, setMsg] = useState("");
  if (Platform.OS !== "web" || !app.plan) return null;
  return (
    <>
      <Boton onPress={async () => setMsg(await compartirRutina(app.plan!, app.datos.perfil?.nombre?.trim() || undefined))}>📸 Compartí tu rutina en historias</Boton>
      {msg ? <Text style={{ color: C.soft, fontFamily: F.medio, fontSize: 14, marginTop: 8, textAlign: "center" }}>{msg}</Text> : null}
    </>
  );
}
