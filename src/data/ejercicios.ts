// Biblioteca de ejercicios para armar rutinas.
// lugar: dónde se puede hacer. evita: zonas a cuidar con las que NO conviene (la rutina lo saltea).
export type Patron =
  | "sentadilla" | "bisagra" | "unilateral" | "empuje_h" | "empuje_v" | "tiron_h" | "tiron_v"
  | "biceps" | "triceps" | "core" | "rotacion" | "gemelo" | "potencia" | "lateral" | "acondicionamiento"
  | "prevencion_hombro" | "prevencion_isquios" | "prevencion_aductor";
export type Lugar = "gym" | "mancuernas" | "peso";
export type Zona = "rodilla" | "hombro" | "espalda" | "muneca";
export type Carga = "barra" | "mancuerna" | "maquina" | "rusa" | "otro";
export type Ej = {
  id: string; nombre: string; patron: Patron; lugar: Lugar[]; nivel: 1 | 2 | 3; conPeso: boolean;
  evita: Zona[]; tiempo?: boolean; como: string; video?: string;
  carga?: Carga; ratio?: number; porMano?: boolean; superior?: boolean;
};

// Peso para empezar, como fracción del peso corporal, para un hombre de nivel intermedio
// haciendo ~10 repeticiones con 3 de reserva. Es una estimación conservadora: se ajusta con lo que anote.
const INICIO: Record<string, [Carga, number, boolean?, boolean?]> = {
  // id: [tipo de carga, ratio, por mano, tren superior]
  "sentadilla-barra": ["barra", 0.8], goblet: ["mancuerna", 0.25], prensa: ["maquina", 1.3],
  "rumano-barra": ["barra", 0.8], "rumano-mancuernas": ["mancuerna", 0.25, true], "hip-thrust": ["barra", 0.8],
  "curl-femoral": ["maquina", 0.4], "zancada-atras": ["mancuerna", 0.12, true], bulgara: ["mancuerna", 0.1, true],
  "step-up": ["mancuerna", 0.1, true], "rumano-una": ["mancuerna", 0.15, true],
  "press-banca": ["barra", 0.6, false, true], "press-mancuernas": ["mancuerna", 0.22, true, true],
  "press-hombros": ["mancuerna", 0.13, true, true], "remo-mancuerna": ["mancuerna", 0.25, false, true],
  "remo-polea": ["maquina", 0.6, false, true], jalon: ["maquina", 0.6, false, true], "face-pull": ["maquina", 0.15, false, true],
  "pullover-mancuerna": ["mancuerna", 0.15, false, true], curl: ["mancuerna", 0.1, true, true],
  "triceps-polea": ["maquina", 0.25, false, true], "triceps-frances": ["mancuerna", 0.15, false, true],
  swing: ["rusa", 0.16], lenador: ["maquina", 0.15, false, true], farmer: ["mancuerna", 0.25, true],
  lanzamiento: ["otro", 0.05],
};

export const EJERCICIOS: Ej[] = ([
  // Sentadilla
  { id: "sentadilla-barra", nombre: "Sentadilla con barra", patron: "sentadilla", lugar: ["gym"], nivel: 2, conPeso: true, evita: ["rodilla", "espalda"], como: "Barra sobre la parte alta de la espalda, pies al ancho de hombros. Cadera abajo y atrás, rodillas en la dirección de los pies, tronco firme. Subí empujando el suelo." },
  { id: "goblet", nombre: "Sentadilla goblet", patron: "sentadilla", lugar: ["gym", "mancuernas"], nivel: 1, conPeso: true, evita: ["rodilla"], como: "Mancuerna o pesa rusa pegada al pecho. Bajá entre las piernas con el pecho alto y los talones apoyados. Subí sin que las rodillas se vayan hacia adentro." },
  { id: "prensa", nombre: "Prensa de piernas", patron: "sentadilla", lugar: ["gym"], nivel: 1, conPeso: true, evita: ["rodilla"], como: "Espalda apoyada en el respaldo, pies al ancho de cadera. Bajá hasta donde la cola no se despegue y empujá sin trabar las rodillas arriba." },
  { id: "sentadilla-libre", nombre: "Sentadilla con tu peso", patron: "sentadilla", lugar: ["peso"], nivel: 1, conPeso: false, evita: ["rodilla"], como: "Pies al ancho de hombros, brazos adelante. Cadera abajo y atrás con los talones apoyados. Subí apretando glúteos." },
  { id: "sentadilla-cajon", nombre: "Sentadilla a cajón alto", patron: "sentadilla", lugar: ["gym", "mancuernas", "peso"], nivel: 1, conPeso: false, evita: [], como: "Sentate apenas en un banco o cajón alto y levantate sin impulso. Rango cómodo y sin dolor. Bajá la altura del cajón de a poco a medida que te sientas bien." },
  // Bisagra
  { id: "rumano-barra", nombre: "Peso muerto rumano con barra", patron: "bisagra", lugar: ["gym"], nivel: 2, conPeso: true, evita: ["espalda"], video: "peso muerto rumano con barra", como: "Rodillas apenas flexionadas, la barra baja pegada a las piernas llevando la cadera atrás. Frená al sentir tensión atrás del muslo y volvé apretando glúteos. Espalda neutra." },
  { id: "rumano-mancuernas", nombre: "Peso muerto rumano con mancuernas", patron: "bisagra", lugar: ["gym", "mancuernas"], nivel: 1, conPeso: true, evita: ["espalda"], como: "Mancuernas delante de los muslos. Cadera atrás, mancuernas pegadas a las piernas, espalda neutra. Subí apretando glúteos." },
  { id: "hip-thrust", nombre: "Hip thrust", patron: "bisagra", lugar: ["gym", "mancuernas"], nivel: 1, conPeso: true, evita: [], como: "Espalda alta en un banco, peso sobre la cadera. Elevá hasta alinear hombros, cadera y rodillas apretando glúteos. Sin arquear la zona lumbar." },
  { id: "puente", nombre: "Puente de glúteos", patron: "bisagra", lugar: ["peso", "mancuernas", "gym"], nivel: 1, conPeso: false, evita: [], como: "Boca arriba, pies apoyados. Elevá la pelvis apretando glúteos, sostené un segundo y bajá despacio." },
  { id: "curl-femoral", nombre: "Curl femoral en máquina", patron: "bisagra", lugar: ["gym"], nivel: 1, conPeso: true, evita: [], como: "Ajustá la máquina a tus rodillas. Flexioná llevando los talones hacia la cola y volvé lento, sin despegar la cadera." },
  // Unilateral
  { id: "zancada-atras", nombre: "Zancada hacia atrás", patron: "unilateral", lugar: ["gym", "mancuernas", "peso"], nivel: 1, conPeso: true, evita: ["rodilla"], como: "Paso hacia atrás, bajá controlado con el peso en la pierna de adelante, rodilla alineada con el pie. Volvé empujando el suelo." },
  { id: "bulgara", nombre: "Sentadilla búlgara", patron: "unilateral", lugar: ["gym", "mancuernas", "peso"], nivel: 2, conPeso: true, evita: ["rodilla"], como: "Empeine del pie de atrás en un banco. Bajá controlado, rodilla alineada con el pie, y subí empujando con la pierna de adelante." },
  { id: "step-up", nombre: "Subida al cajón", patron: "unilateral", lugar: ["gym", "mancuernas", "peso"], nivel: 1, conPeso: true, evita: [], como: "Pie entero sobre un cajón bajo. Subí empujando con esa pierna, sin impulsarte con la de abajo, y bajá lento." },
  { id: "rumano-una", nombre: "Peso muerto rumano a una pierna", patron: "unilateral", lugar: ["gym", "mancuernas", "peso"], nivel: 2, conPeso: true, evita: ["espalda"], como: "Parado en una pierna, llevá la cadera atrás y la otra pierna estirada hacia atrás. Espalda recta y cadera nivelada. Sujetate si hace falta." },
  // Empuje horizontal
  { id: "press-banca", nombre: "Press de banca con barra", patron: "empuje_h", lugar: ["gym"], nivel: 2, conPeso: true, evita: ["hombro"], como: "Omóplatos juntos y pies firmes. Bajá la barra a la parte baja del pecho con los codos a unos 45° y empujá." },
  { id: "press-mancuernas", nombre: "Press de pecho con mancuernas", patron: "empuje_h", lugar: ["gym", "mancuernas"], nivel: 1, conPeso: true, evita: [], como: "Acostado en banco. Bajá controlado con los codos algo por debajo de la línea de los hombros y empujá sin chocar las pesas." },
  { id: "flexiones", nombre: "Flexiones", patron: "empuje_h", lugar: ["peso", "mancuernas", "gym"], nivel: 1, conPeso: false, evita: ["muneca"], como: "Manos algo más abiertas que los hombros, cuerpo alineado. Bajá controlado y empujá. Más fácil: manos en un banco." },
  // Empuje vertical
  { id: "press-hombros", nombre: "Press de hombros con mancuernas", patron: "empuje_v", lugar: ["gym", "mancuernas"], nivel: 1, conPeso: true, evita: ["hombro"], como: "Sentado con respaldo. Empujá hacia arriba sin arquear la espalda y bajá hasta la altura de las orejas." },
  { id: "press-landmine", nombre: "Press landmine", patron: "empuje_v", lugar: ["gym"], nivel: 2, conPeso: true, evita: [], como: "Barra con un extremo apoyado en el piso o en un soporte. Empujá el otro extremo hacia arriba y adelante. Es más amable con el hombro que el press vertical." },
  { id: "pike", nombre: "Flexiones pike", patron: "empuje_v", lugar: ["peso"], nivel: 2, conPeso: false, evita: ["hombro", "muneca"], como: "Cadera alta formando una V invertida. Bajá la cabeza hacia el piso entre las manos y empujá." },
  // Tirón horizontal
  { id: "remo-mancuerna", nombre: "Remo con mancuerna", patron: "tiron_h", lugar: ["gym", "mancuernas"], nivel: 1, conPeso: true, evita: [], video: "remo con mancuerna a una mano en banco", como: "Mano y rodilla en un banco, espalda neutra. Llevá la mancuerna hacia la cadera con el codo cerca del cuerpo." },
  { id: "remo-polea", nombre: "Remo en polea sentado", patron: "tiron_h", lugar: ["gym"], nivel: 1, conPeso: true, evita: [], como: "Tronco firme. Llevá el agarre al ombligo juntando los omóplatos, sin balancearte." },
  { id: "remo-invertido", nombre: "Remo invertido", patron: "tiron_h", lugar: ["peso", "gym"], nivel: 2, conPeso: false, evita: [], como: "Colgado de una barra baja o una mesa firme, cuerpo recto. Llevá el pecho a la barra y bajá lento." },
  // Tirón vertical
  { id: "jalon", nombre: "Jalón al pecho", patron: "tiron_v", lugar: ["gym"], nivel: 1, conPeso: true, evita: [], como: "Barra algo más abierta que los hombros. Bajala a la parte alta del pecho llevando los codos abajo. Nunca detrás de la nuca." },
  { id: "dominadas", nombre: "Dominadas", patron: "tiron_v", lugar: ["gym", "peso"], nivel: 3, conPeso: false, evita: ["hombro"], como: "Colgado de la barra, subí hasta pasar el mentón llevando los codos abajo. Bajá completo y controlado. Más fácil: con banda elástica." },
  { id: "pullover-mancuerna", nombre: "Pullover con mancuerna", patron: "tiron_v", lugar: ["mancuernas"], nivel: 1, conPeso: true, evita: ["hombro"], como: "Acostado en banco, mancuerna con las dos manos sobre el pecho. Llevala atrás de la cabeza hasta donde estés cómodo y volvé." },
  // Prevención (hombro, isquios, aductores)
  { id: "face-pull", nombre: "Face pull", patron: "tiron_h", lugar: ["gym"], nivel: 1, conPeso: true, evita: [], como: "Cuerda a la altura de la cara. Tirá hacia la frente separando las manos, hombros lejos de las orejas. Carga liviana y técnica limpia." },
  { id: "rot-externa", nombre: "Rotación externa con banda", patron: "prevencion_hombro", lugar: ["gym", "mancuernas", "peso"], nivel: 1, conPeso: false, evita: [], como: "Codo pegado al cuerpo a 90°. Llevá la mano hacia afuera contra la banda y volvé lento. Cuida el manguito rotador." },
  { id: "nordico", nombre: "Curl nórdico (asistido)", patron: "prevencion_isquios", lugar: ["gym", "mancuernas", "peso"], nivel: 2, conPeso: false, evita: [], video: "curl nórdico asistido", como: "De rodillas con los talones sujetos. Dejate caer hacia adelante lo más lento que puedas con el cuerpo recto y frená con las manos. Asistí con una banda al principio." },
  { id: "copenhague", nombre: "Plancha Copenhague", patron: "prevencion_aductor", lugar: ["gym", "mancuernas", "peso"], nivel: 2, conPeso: false, evita: [], tiempo: true, como: "Plancha lateral con la pierna de arriba apoyada en un banco (rodilla en la versión fácil). Elevá la cadera sosteniendo con el aductor." },
  { id: "aductor-banda", nombre: "Aducción con banda", patron: "prevencion_aductor", lugar: ["gym", "mancuernas", "peso"], nivel: 1, conPeso: false, evita: [], como: "Banda en el tobillo atada a un costado. Llevá la pierna hacia adentro cruzando la otra, controlado." },
  { id: "skater", nombre: "Saltos laterales (skater)", patron: "lateral", lugar: ["gym", "mancuernas", "peso"], nivel: 2, conPeso: false, evita: ["rodilla"], como: "Saltá de costado de una pierna a la otra y frená la caída estable, rodilla alineada con el pie." },
  { id: "soga", nombre: "Saltar la soga", patron: "acondicionamiento", lugar: ["gym", "mancuernas", "peso"], nivel: 1, conPeso: false, evita: [], tiempo: true, como: "Saltitos cortos en la punta de los pies, codos cerca del cuerpo. Si no tenés soga, hacelo igual simulándola." },
  { id: "pogo", nombre: "Saltos de tobillo (pogo)", patron: "potencia", lugar: ["gym", "mancuernas", "peso"], nivel: 1, conPeso: false, evita: ["rodilla"], como: "Saltitos rápidos en el lugar rebotando con los tobillos, rodillas casi rectas. Corto contacto con el piso." },
  // Brazos
  { id: "curl", nombre: "Curl de bíceps", patron: "biceps", lugar: ["gym", "mancuernas"], nivel: 1, conPeso: true, evita: [], como: "Codos pegados al cuerpo. Subí las mancuernas hacia los hombros y bajá lento, sin balancear el tronco." },
  { id: "triceps-polea", nombre: "Tríceps en polea", patron: "triceps", lugar: ["gym"], nivel: 1, conPeso: true, evita: [], como: "Codos pegados al cuerpo. Extendé hacia abajo y volvé sin mover los codos." },
  { id: "triceps-frances", nombre: "Extensión de tríceps con mancuerna", patron: "triceps", lugar: ["mancuernas"], nivel: 1, conPeso: true, evita: ["hombro"], como: "Mancuerna con las dos manos sobre la cabeza. Bajala atrás doblando los codos y extendé sin abrirlos." },
  { id: "fondos-banco", nombre: "Fondos en banco", patron: "triceps", lugar: ["peso"], nivel: 1, conPeso: false, evita: ["hombro", "muneca"], como: "Manos en un banco detrás tuyo. Bajá doblando los codos hacia atrás, poco rango, y subí." },
  // Core
  { id: "plancha", nombre: "Plancha frontal", patron: "core", lugar: ["peso", "mancuernas", "gym"], nivel: 1, conPeso: false, evita: [], tiempo: true, como: "Antebrazos y puntas de pie. Cabeza, tronco y cadera alineados. Cortá antes de que se hunda la cintura." },
  { id: "dead-bug", nombre: "Dead bug", patron: "core", lugar: ["peso", "mancuernas", "gym"], nivel: 1, conPeso: false, evita: [], como: "Boca arriba, brazos al techo, rodillas a 90°. Alejá brazo y pierna contrarios sin despegar la zona lumbar del piso." },
  { id: "plancha-lateral", nombre: "Plancha lateral", patron: "core", lugar: ["peso", "mancuernas", "gym"], nivel: 1, conPeso: false, evita: ["hombro"], tiempo: true, como: "Antebrazo y rodillas (inicial) o pies. Elevá la cadera y mantené el cuerpo alineado." },
  // Rotación
  { id: "pallof", nombre: "Pallof press", patron: "rotacion", lugar: ["gym"], nivel: 1, conPeso: false, evita: [], como: "De costado a una polea o banda a la altura del pecho. Extendé los brazos sin dejar que el tronco gire." },
  { id: "rotacion-banda", nombre: "Rotación con banda", patron: "rotacion", lugar: ["gym", "mancuernas", "peso"], nivel: 1, conPeso: false, evita: ["espalda"], como: "Banda a la altura del pecho, pies firmes. Girá el tronco en un rango corto y controlado." },
  { id: "lenador", nombre: "Leñador en polea", patron: "rotacion", lugar: ["gym"], nivel: 2, conPeso: true, evita: ["espalda"], como: "Polea alta. Llevá el agarre en diagonal hacia la cadera contraria girando desde las caderas, no solo con los brazos." },
  // Gemelo
  { id: "gemelos", nombre: "Elevación de gemelos", patron: "gemelo", lugar: ["peso", "mancuernas", "gym"], nivel: 1, conPeso: true, evita: [], video: "elevación de gemelos de pie", como: "Subí los talones lento, sostené un segundo arriba y bajá controlado, sin rebotar." },
  // Potencia
  { id: "swing", nombre: "Swing con pesa rusa", patron: "potencia", lugar: ["gym", "mancuernas"], nivel: 2, conPeso: true, evita: ["espalda"], como: "Cadera atrás, la pesa pasa entre los muslos. Impulsá la cadera adelante: los brazos solo acompañan. Si no conocés la técnica, hacé puente de glúteos." },
  { id: "salto-cajon", nombre: "Salto al cajón", patron: "potencia", lugar: ["gym", "peso"], nivel: 2, conPeso: false, evita: ["rodilla"], como: "Saltá a un cajón bajo y caé suave con las rodillas alineadas. Bajá caminando, no saltando." },
  { id: "lanzamiento", nombre: "Lanzamiento de pelota medicinal", patron: "potencia", lugar: ["gym"], nivel: 1, conPeso: true, evita: [], como: "De costado a una pared, girá desde la cadera y lanzá la pelota con fuerza. Recibila y repetí." },
  // Lateral / agilidad
  { id: "desplazamiento", nombre: "Desplazamiento lateral", patron: "lateral", lugar: ["peso", "mancuernas", "gym"], nivel: 1, conPeso: false, evita: [], tiempo: true, video: "desplazamiento lateral ejercicio", como: "Pasos cortos de lado a lado sin cruzar los pies. Frená con control y rodillas alineadas." },
  { id: "paso-lateral-banda", nombre: "Paso lateral con banda", patron: "lateral", lugar: ["peso", "mancuernas", "gym"], nivel: 1, conPeso: false, evita: [], como: "Banda arriba de las rodillas, semiflexionado. Pasos laterales cortos sin juntar los pies." },
  // Acondicionamiento
  { id: "farmer", nombre: "Farmer walk", patron: "acondicionamiento", lugar: ["gym", "mancuernas"], nivel: 1, conPeso: true, evita: [], tiempo: true, como: "Una pesa en cada mano. Pasos cortos, postura alta, hombros relajados." },
  { id: "bici-intervalos", nombre: "Bici en intervalos", patron: "acondicionamiento", lugar: ["gym"], nivel: 1, conPeso: false, evita: [], tiempo: true, video: "intervalos bicicleta fija", como: "30 segundos fuerte y 60 suave. Repetí las series que marca la rutina." },
  { id: "escaladores", nombre: "Escaladores", patron: "acondicionamiento", lugar: ["peso", "mancuernas"], nivel: 1, conPeso: false, evita: ["muneca"], tiempo: true, como: "En plancha alta, llevá rodillas al pecho alternando, a ritmo constante y con la cadera baja." },
] as Ej[]).map((e): Ej => {
  const x = INICIO[e.id];
  return x ? { ...e, carga: x[0], ratio: x[1], porMano: !!x[2], superior: !!x[3] } : e;
});
