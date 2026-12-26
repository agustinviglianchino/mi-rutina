// De acá la app baja la rutina vigente. Para cambiar la rutina sin publicar una versión nueva,
// se edita ese archivo y la app la toma al abrirse. Si no hay internet, usa la última que bajó.
export const RUTINA_URL = "https://plenafit.com.ar/app/rutina.json";

// PLENA FIT Pro (cuentas, suscripción y respaldo). La clave "publishable" es pública:
// solo deja hacer lo que permiten las reglas de cada tabla.
export const SUPA_URL = "https://gwmlgpupbijqmgejhkhj.supabase.co";
export const SUPA_KEY = "sb_publishable_2JOPoP5t8PRwZPUc6NDHmg_goWcpiCd";
export const PRO_PRECIO = 6990;     // por mes, en pesos (el cobro real lo define el servidor)
export const PRUEBA_DIAS = 7;      // días gratis antes de pedir Pro (normal)
// Lanzamiento: quien empieza a usar la app antes de esta fecha tiene el primer mes gratis.
export const PROMO_DIAS = 30;
export const PROMO_HASTA = Date.parse("2027-02-01T03:00:00Z"); // 31/1/2027 23:59 en Argentina
export const diasDePrueba = (primerUso: number) => (primerUso < PROMO_HASTA ? PROMO_DIAS : PRUEBA_DIAS);
