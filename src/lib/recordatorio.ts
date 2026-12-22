// Recordatorio para entrenar: arma un evento que se repite los días de su rutina, con aviso, para la agenda del celular.
// Funciona en iPhone y Android sin servidor: el celular avisa aunque la app esté cerrada.
import { contar } from "./contar";

const DIAS = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"]; // diasSemana del plan: 1 = lunes … 7 = domingo
const dos = (n: number) => String(n).padStart(2, "0");

export function archivoRecordatorio(diasSemana: number[], hora: string, link: string) {
  const [h, m] = hora.split(":").map(Number);
  const hoy = new Date(); hoy.setHours(h, m, 0, 0);
  const f = `${hoy.getFullYear()}${dos(hoy.getMonth() + 1)}${dos(hoy.getDate())}T${dos(h)}${dos(m)}00`;
  const by = (diasSemana.length ? diasSemana : [1, 3, 5]).map((d) => DIAS[(d - 1 + 7) % 7]).join(",");
  const fin = new Date(hoy.getTime() + 60 * 60 * 1000);
  const ff = `${fin.getFullYear()}${dos(fin.getMonth() + 1)}${dos(fin.getDate())}T${dos(fin.getHours())}${dos(fin.getMinutes())}00`;
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Plena Fit//ES", "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT", `UID:plena-${Date.now()}@plenafit.com.ar`, `DTSTAMP:${f}`, `DTSTART:${f}`, `DTEND:${ff}`,
    `RRULE:FREQ=WEEKLY;BYDAY=${by}`, "SUMMARY:💪 Hoy entrenás con Plena", `DESCRIPTION:Abrí tu rutina: ${link}`, `URL:${link}`,
    "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Hoy entrenás con Plena", "TRIGGER:PT0M", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
}

export function descargarRecordatorio(diasSemana: number[], hora: string) {
  const link = `${location.origin}/${location.pathname.split("/")[1] || "app"}/hoy`;
  const b = new Blob([archivoRecordatorio(diasSemana, hora, link)], { type: "text/calendar" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "entrenar-con-plena.ics"; a.click();
  contar("recordatorio");
}
