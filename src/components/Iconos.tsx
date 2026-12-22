// Íconos de línea de PLENA FIT (mismo estilo que la tienda de la web).
import React from "react";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { C } from "../lib/tema";

type P = { size?: number; color?: string };
const Base = ({ size = 34, color = C.acc, children }: P & { children: React.ReactNode }) => (
  <Svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">{children}</Svg>
);
export const IcoRutina = (p: P) => <Base {...p}><Path d="M6 24h36" /><Rect x={9} y={14} width={5} height={20} rx={1.5} /><Rect x={34} y={14} width={5} height={20} rx={1.5} /><Rect x={4} y={18} width={5} height={12} rx={1.5} /><Rect x={39} y={18} width={5} height={12} rx={1.5} /></Base>;
export const IcoComida = (p: P) => <Base {...p}><Circle cx={24} cy={26} r={14} /><Circle cx={24} cy={26} r={8} /><Path d="M6 8v10a3 3 0 0 0 6 0V8M9 8v32M40 8c-3 2-4 6-4 12h4v20" /></Base>;
export const IcoSuper = (p: P) => <Base {...p}><Path d="M4 8h6l5 22h24l4-15H13" /><Circle cx={18} cy={38} r={3} /><Circle cx={35} cy={38} r={3} /></Base>;
export const IcoTienda = (p: P) => <Base {...p}><Path d="M10 16h28l-2 26H12z" /><Path d="M18 20v-6a6 6 0 0 1 12 0v6" /></Base>;
export const IcoProgreso = (p: P) => <Base {...p}><Path d="M6 40h36" /><Path d="M8 32l10-10 8 7 14-15" /><Path d="M32 14h8v8" /></Base>;
export const IcoPro = (p: P) => <Base {...p}><Path d="M24 5l5.6 11.6 12.4 1.8-9 8.8 2.2 12.6L24 33.8 12.8 39.8 15 27.2l-9-8.8 12.4-1.8z" /></Base>;
export const IcoGuia = (p: P) => <Base {...p}><Path d="M8 10h12a4 4 0 0 1 4 4v26a3 3 0 0 0-3-3H8zM40 10H28a4 4 0 0 0-4 4v26a3 3 0 0 1 3-3h13z" /></Base>;
export const IcoInicio = (p: P) => <Base {...p}><Path d="M6 22L24 7l18 15" /><Path d="M11 19v21h26V19" /><Path d="M20 40V28h8v12" /></Base>;
export const IcoPlan = (p: P) => <Base {...p}><Rect x={9} y={7} width={30} height={36} rx={4} /><Path d="M16 17h16M16 25h16M16 33h10" /></Base>;
export const IcoDesafio = (p: P) => <Base {...p}><Path d="M14 6h20v8a10 10 0 0 1-20 0z" /><Path d="M14 9H7a6 6 0 0 0 7 8M34 9h7a6 6 0 0 1-7 8" /><Path d="M24 24v8M16 42h16M18 42l2-10h8l2 10" /></Base>;
export const IcoMedida = (p: P) => <Base {...p}><Rect x={5} y={16} width={38} height={16} rx={3} /><Path d="M12 16v6M19 16v4M26 16v6M33 16v4M40 16v6" /></Base>;
