// Static data: muscle groups, exercise library, day templates, levels and badges.

export const GROUPS = [
  { id: 'chest', n: 'Pecho' }, { id: 'shoulders', n: 'Hombros' }, { id: 'biceps', n: 'Bíceps' },
  { id: 'triceps', n: 'Tríceps' }, { id: 'forearms', n: 'Antebrazos' }, { id: 'core', n: 'Core' },
  { id: 'upback', n: 'Espalda alta' }, { id: 'lats', n: 'Dorsales' }, { id: 'lowback', n: 'Lumbar' },
  { id: 'glutes', n: 'Glúteos' }, { id: 'quads', n: 'Cuádriceps' }, { id: 'hams', n: 'Femorales' },
  { id: 'calves', n: 'Gemelos' }
];
export const GNAME = Object.fromEntries(GROUPS.map(g => [g.id, g.n]));

export const EQUIPMENT = [
  { id: 'db', n: 'Mancuernas ajustables', d: 'La base del plan' },
  { id: 'mat', n: 'Colchoneta', d: 'Para suelo y core' },
  { id: 'bench', n: 'Banco o silla firme', d: 'Press, remo, búlgaras' },
  { id: 'bar', n: 'Barra de dominadas', d: 'Opcional, de puerta' }
];

export const LIMITS = [
  { id: 'knee', n: 'Rodillas' }, { id: 'back', n: 'Espalda baja' }, { id: 'shoulder', n: 'Hombros' }
];

export const GOALS = [
  { id: 'musculo', n: 'Ganar músculo', d: 'Más volumen y fuerza, 8–12 repeticiones' },
  { id: 'definicion', n: 'Definir', d: 'Perder grasa conservando músculo, circuitos al final' },
  { id: 'fuerza', n: 'Fuerza y salud', d: 'Menos repeticiones, más carga, articulaciones fuertes' }
];

export const LEVELS_TXT = [
  { id: 1, n: 'Principiante', d: 'Poco o nada de pesas en el último año' },
  { id: 2, n: 'Intermedio', d: 'Entrenas con regularidad y conoces la técnica básica' },
  { id: 3, n: 'Avanzado', d: 'Varios años entrenando con progresión' }
];

// k: comp | iso | core | carry | cond. eq: equipment required (bw needs nothing).
// avoid: limitations that rule the exercise out. u: unilateral (reps per side).
export const LIB = [
  // squat / lunge
  { id: 'goblet-squat', n: 'Sentadilla goblet', p: 'squat', m: ['quads', 'glutes'], s: ['core'], eq: ['db'], lv: 1, k: 'comp', cue: 'Mancuerna pegada al pecho, codos entre las rodillas al bajar.', err: 'Despegar los talones o redondear la espalda.' },
  { id: 'box-squat', n: 'Sentadilla a la silla', p: 'squat', m: ['quads', 'glutes'], s: ['core'], eq: ['bench'], lv: 1, k: 'comp', cue: 'Toca la silla sin dejarte caer y sube empujando el suelo.', err: 'Sentarte del todo y perder la tensión.' },
  { id: 'heels-goblet', n: 'Sentadilla goblet talones elevados', p: 'squat', m: ['quads'], s: ['glutes', 'core'], eq: ['db'], lv: 2, k: 'comp', avoid: ['knee'], cue: 'Talones sobre un libro o disco, torso vertical, baja profundo.', err: 'Dejar que las rodillas se cierren.' },
  { id: 'db-front-squat', n: 'Sentadilla frontal con mancuernas', p: 'squat', m: ['quads', 'glutes'], s: ['core', 'upback'], eq: ['db'], lv: 2, k: 'comp', cue: 'Mancuernas sobre los hombros, codos altos.', err: 'Inclinar el torso hacia delante.' },
  { id: 'reverse-lunge', n: 'Zancada atrás', p: 'lunge', m: ['quads', 'glutes'], s: ['hams'], eq: ['db'], lv: 1, k: 'comp', u: 1, cue: 'Paso largo atrás, rodilla trasera roza el suelo.', err: 'Paso corto que lleva la rodilla delantera muy adelante.' },
  { id: 'split-squat', n: 'Zancada estática', p: 'lunge', m: ['quads', 'glutes'], s: ['hams'], eq: ['db'], lv: 1, k: 'comp', u: 1, cue: 'Baja vertical, sin mover los pies.', err: 'Empujar con la pierna de atrás.' },
  { id: 'bulgarian', n: 'Sentadilla búlgara', p: 'lunge', m: ['quads', 'glutes'], s: ['hams', 'core'], eq: ['db', 'bench'], lv: 2, k: 'comp', u: 1, avoid: ['knee'], cue: 'Empeine trasero en el banco, peso en el talón de delante.', err: 'Pie delantero demasiado cerca del banco.' },
  { id: 'step-up', n: 'Step-up al banco', p: 'lunge', m: ['quads', 'glutes'], s: ['hams'], eq: ['db', 'bench'], lv: 1, k: 'comp', u: 1, cue: 'Sube con la pierna de arriba, sin impulso de abajo.', err: 'Saltar desde el pie del suelo.' },
  { id: 'lateral-lunge', n: 'Zancada lateral', p: 'lunge', m: ['glutes', 'quads'], s: ['hams'], eq: ['db'], lv: 2, k: 'comp', u: 1, avoid: ['knee'], cue: 'Cadera atrás hacia el lado, pierna contraria estirada.', err: 'Rodilla que se va hacia dentro.' },
  // hinge / glutes
  { id: 'db-rdl', n: 'Peso muerto rumano', p: 'hinge', m: ['hams', 'glutes'], s: ['lowback', 'forearms'], eq: ['db'], lv: 1, k: 'comp', cue: 'Cadera atrás, mancuernas rozando los muslos, espalda neutra.', err: 'Redondear la espalda o doblar mucho las rodillas.' },
  { id: 'db-deadlift', n: 'Peso muerto con mancuernas', p: 'hinge', m: ['glutes', 'hams', 'quads'], s: ['lowback', 'forearms'], eq: ['db'], lv: 1, k: 'comp', avoid: ['back'], cue: 'Mancuernas a los lados, empuja el suelo y extiende la cadera.', err: 'Tirar con la espalda.' },
  { id: 'sl-rdl', n: 'Peso muerto rumano a una pierna', p: 'hinge', m: ['hams', 'glutes'], s: ['core'], eq: ['db'], lv: 2, k: 'comp', u: 1, cue: 'Cadera cuadrada al suelo, pierna libre en línea con la espalda.', err: 'Abrir la cadera hacia el lado.' },
  { id: 'hip-thrust', n: 'Hip thrust con mancuerna', p: 'glute', m: ['glutes'], s: ['hams'], eq: ['db', 'bench'], lv: 1, k: 'comp', cue: 'Espalda alta en el banco, mentón al pecho, pausa arriba.', err: 'Arquear la lumbar al subir.' },
  { id: 'glute-bridge', n: 'Puente de glúteo con mancuerna', p: 'glute', m: ['glutes'], s: ['hams'], eq: ['db', 'mat'], lv: 1, k: 'comp', cue: 'Empuja con los talones y aprieta 2 s arriba.', err: 'Subir con la espalda.' },
  { id: 'sl-hip-thrust', n: 'Hip thrust a una pierna', p: 'glute', m: ['glutes'], s: ['hams', 'core'], eq: ['bench'], lv: 2, k: 'comp', u: 1, cue: 'Cadera nivelada, la otra rodilla al pecho.', err: 'Girar la pelvis.' },
  { id: 'slide-curl', n: 'Curl femoral deslizando', p: 'hamcurl', m: ['hams'], s: ['glutes'], eq: ['mat'], lv: 2, k: 'iso', cue: 'Talones sobre una toalla, cadera arriba, tira hacia los glúteos.', err: 'Dejar caer la cadera.' },
  { id: 'calf-raise', n: 'Elevación de talones con mancuernas', p: 'calf', m: ['calves'], s: [], eq: ['db'], lv: 1, k: 'iso', cue: 'Sube del todo, pausa 1 s, baja lento.', err: 'Rebotar abajo.' },
  { id: 'sl-calf-raise', n: 'Elevación de talón a una pierna', p: 'calf', m: ['calves'], s: [], eq: ['db'], lv: 2, k: 'iso', u: 1, cue: 'En un escalón, rango completo.', err: 'Doblar la rodilla para ayudarte.' },
  // horizontal push
  { id: 'incline-pushup', n: 'Flexiones inclinadas', p: 'hpush', m: ['chest', 'triceps'], s: ['shoulders', 'core'], eq: ['bench'], lv: 1, k: 'comp', cue: 'Manos en el banco, cuerpo en línea, codos a 45°.', err: 'Hundir la cadera.' },
  { id: 'pushup', n: 'Flexiones', p: 'hpush', m: ['chest', 'triceps'], s: ['shoulders', 'core'], eq: [], lv: 2, k: 'comp', cue: 'Pecho al suelo, codos a 45°, glúteos apretados.', err: 'Abrir los codos en cruz.' },
  { id: 'db-bench', n: 'Press de banca con mancuernas', p: 'hpush', m: ['chest', 'triceps'], s: ['shoulders'], eq: ['db', 'bench'], lv: 1, k: 'comp', cue: 'Omóplatos atrás y abajo, baja hasta la línea del pecho.', err: 'Rebotar las mancuernas en el pecho.' },
  { id: 'floor-press', n: 'Press en el suelo con mancuernas', p: 'hpush', m: ['chest', 'triceps'], s: ['shoulders'], eq: ['db', 'mat'], lv: 1, k: 'comp', cue: 'Codos tocan el suelo suave, pausa y empuja.', err: 'Codos a 90° del torso.' },
  { id: 'deficit-pushup', n: 'Flexiones con déficit en mancuernas', p: 'hpush', m: ['chest', 'triceps'], s: ['shoulders', 'core'], eq: ['db'], lv: 3, k: 'comp', avoid: ['shoulder'], cue: 'Manos en las mancuernas, baja más allá de las manos.', err: 'Perder la línea del cuerpo.' },
  { id: 'db-fly', n: 'Aperturas con mancuernas', p: 'fly', m: ['chest'], s: ['shoulders'], eq: ['db', 'bench'], lv: 2, k: 'iso', avoid: ['shoulder'], cue: 'Codos suaves, abre en arco hasta sentir el pecho.', err: 'Bajar demasiado con peso alto.' },
  // vertical push
  { id: 'seated-ohp', n: 'Press de hombros sentado', p: 'vpush', m: ['shoulders', 'triceps'], s: ['upback'], eq: ['db', 'bench'], lv: 1, k: 'comp', avoid: ['shoulder'], cue: 'Espalda apoyada, costillas abajo, empuja arriba y un poco atrás.', err: 'Arquear la espalda.' },
  { id: 'standing-ohp', n: 'Press de hombros de pie', p: 'vpush', m: ['shoulders', 'triceps'], s: ['core'], eq: ['db'], lv: 2, k: 'comp', avoid: ['shoulder'], cue: 'Glúteos y abdomen firmes, mancuernas sobre la cabeza.', err: 'Echar la cadera adelante.' },
  { id: 'arnold', n: 'Press Arnold', p: 'vpush', m: ['shoulders'], s: ['triceps'], eq: ['db'], lv: 2, k: 'comp', avoid: ['shoulder'], cue: 'Gira las palmas mientras empujas.', err: 'Bajar con prisa.' },
  { id: 'neutral-ohp', n: 'Press de hombros agarre neutro', p: 'vpush', m: ['shoulders', 'triceps'], s: [], eq: ['db'], lv: 1, k: 'comp', cue: 'Palmas enfrentadas, recorrido cómodo para el hombro.', err: 'Subir los hombros a las orejas.' },
  { id: 'lateral-raise', n: 'Elevaciones laterales', p: 'lateral', m: ['shoulders'], s: [], eq: ['db'], lv: 1, k: 'iso', cue: 'Codos hacia las paredes, hasta la altura del hombro.', err: 'Balancear el cuerpo.' },
  { id: 'lean-lateral', n: 'Elevación lateral inclinada', p: 'lateral', m: ['shoulders'], s: [], eq: ['db'], lv: 2, k: 'iso', u: 1, cue: 'Sujétate de un marco e inclínate: tensión desde abajo.', err: 'Subir por encima del hombro.' },
  { id: 'rear-fly', n: 'Pájaros', p: 'reardelt', m: ['shoulders', 'upback'], s: [], eq: ['db'], lv: 1, k: 'iso', cue: 'Torso inclinado, abre como alas, meñiques arriba.', err: 'Tirar con la espalda baja.' },
  { id: 'prone-ytw', n: 'Y-T-W boca abajo', p: 'reardelt', m: ['upback', 'shoulders'], s: [], eq: ['mat'], lv: 1, k: 'iso', cue: 'Pulgares arriba, aprieta los omóplatos en cada letra.', err: 'Levantar el cuello.' },
  // pulls
  { id: 'one-arm-row', n: 'Remo a una mano en banco', p: 'hpull', m: ['lats', 'upback'], s: ['biceps', 'forearms'], eq: ['db', 'bench'], lv: 1, k: 'comp', u: 1, cue: 'Tira del codo hacia la cadera, torso quieto.', err: 'Girar el tronco.' },
  { id: 'bent-row', n: 'Remo inclinado con dos mancuernas', p: 'hpull', m: ['upback', 'lats'], s: ['biceps', 'lowback'], eq: ['db'], lv: 1, k: 'comp', avoid: ['back'], cue: 'Torso a 45°, codos hacia atrás, pausa arriba.', err: 'Tirar con impulso.' },
  { id: 'renegade-row', n: 'Remo renegado', p: 'hpull', m: ['lats', 'core'], s: ['upback', 'triceps'], eq: ['db'], lv: 3, k: 'comp', u: 1, avoid: ['shoulder'], cue: 'Plancha sobre mancuernas, pies abiertos, cadera quieta.', err: 'Rotar la cadera.' },
  { id: 'pullup', n: 'Dominadas', p: 'vpull', m: ['lats', 'biceps'], s: ['upback', 'forearms'], eq: ['bar'], lv: 2, k: 'comp', cue: 'Pecho a la barra, baja controlado del todo.', err: 'Balancearte.' },
  { id: 'neg-pullup', n: 'Dominadas negativas', p: 'vpull', m: ['lats', 'biceps'], s: ['upback'], eq: ['bar'], lv: 1, k: 'comp', cue: 'Sube con un salto o silla y baja en 4–5 s.', err: 'Soltarte de golpe.' },
  { id: 'pullover', n: 'Pullover con mancuerna', p: 'vpull', m: ['lats', 'chest'], s: ['triceps'], eq: ['db', 'bench'], lv: 1, k: 'comp', avoid: ['shoulder'], cue: 'Brazos casi rectos, baja hasta sentir el dorsal.', err: 'Doblar los codos y convertirlo en extensión.' },
  // arms
  { id: 'db-curl', n: 'Curl de bíceps', p: 'bicep', m: ['biceps'], s: ['forearms'], eq: ['db'], lv: 1, k: 'iso', cue: 'Codos pegados, baja en 2 s.', err: 'Balancear el torso.' },
  { id: 'hammer-curl', n: 'Curl martillo', p: 'bicep', m: ['biceps', 'forearms'], s: [], eq: ['db'], lv: 1, k: 'iso', cue: 'Pulgares arriba, sin mover los codos.', err: 'Adelantar los codos.' },
  { id: 'conc-curl', n: 'Curl concentrado', p: 'bicep', m: ['biceps'], s: [], eq: ['db', 'bench'], lv: 2, k: 'iso', u: 1, cue: 'Codo apoyado en el muslo, aprieta arriba.', err: 'Ayudarte con el hombro.' },
  { id: 'oh-ext', n: 'Extensión de tríceps sobre la cabeza', p: 'tricep', m: ['triceps'], s: [], eq: ['db'], lv: 1, k: 'iso', avoid: ['shoulder'], cue: 'Codos al techo, baja detrás de la cabeza.', err: 'Abrir los codos.' },
  { id: 'kickback', n: 'Patada de tríceps', p: 'tricep', m: ['triceps'], s: [], eq: ['db'], lv: 1, k: 'iso', u: 1, cue: 'Brazo pegado al cuerpo, extiende del todo.', err: 'Mover el hombro.' },
  { id: 'skull', n: 'Rompecráneos con mancuernas', p: 'tricep', m: ['triceps'], s: [], eq: ['db', 'mat'], lv: 2, k: 'iso', cue: 'Tumbado, baja junto a las sienes.', err: 'Abrir los codos.' },
  { id: 'close-pushup', n: 'Flexiones cerradas', p: 'tricep', m: ['triceps', 'chest'], s: ['core'], eq: [], lv: 2, k: 'iso', cue: 'Manos bajo el pecho, codos pegados.', err: 'Hundir la cadera.' },
  // core & carries
  { id: 'dead-bug', n: 'Dead bug', p: 'core_ant', m: ['core'], s: [], eq: ['mat'], lv: 1, k: 'core', r: '10/lado', cue: 'Lumbar pegada al suelo, exhala al extender.', err: 'Arquear la espalda.' },
  { id: 'plank', n: 'Plancha frontal', p: 'core_ant', m: ['core'], s: ['shoulders'], eq: ['mat'], lv: 1, k: 'core', t: 1, cue: 'Glúteos y abdomen apretados, línea recta.', err: 'Hundir la lumbar.' },
  { id: 'hollow', n: 'Hollow hold', p: 'core_ant', m: ['core'], s: [], eq: ['mat'], lv: 2, k: 'core', t: 1, cue: 'Lumbar al suelo, brazos y piernas largos.', err: 'Despegar la espalda baja.' },
  { id: 'side-plank', n: 'Plancha lateral', p: 'core_rot', m: ['core'], s: ['glutes'], eq: ['mat'], lv: 1, k: 'core', t: 1, u: 1, cue: 'Codo bajo el hombro, cadera alta.', err: 'Dejar caer la cadera.' },
  { id: 'bird-dog', n: 'Bird-dog con pausa', p: 'core_rot', m: ['core', 'lowback'], s: ['glutes'], eq: ['mat'], lv: 1, k: 'core', r: '8/lado', cue: 'Brazo y pierna contrarios, pausa 2 s.', err: 'Rotar la cadera.' },
  { id: 'woodchop', n: 'Leñador con mancuerna', p: 'core_rot', m: ['core'], s: ['shoulders'], eq: ['db'], lv: 2, k: 'core', r: '10/lado', avoid: ['back'], cue: 'Gira desde la cadera, brazos largos.', err: 'Torcer solo la lumbar.' },
  { id: 'farmer', n: 'Paseo del granjero', p: 'carry', m: ['forearms', 'upback'], s: ['core'], eq: ['db'], lv: 1, k: 'carry', t: 1, cue: 'Mancuernas pesadas, hombros atrás, pasos cortos.', err: 'Encorvarte.' },
  { id: 'suitcase', n: 'Paseo de maleta', p: 'carry', m: ['core', 'forearms'], s: ['upback'], eq: ['db'], lv: 1, k: 'carry', t: 1, u: 1, cue: 'Una mancuerna, torso recto sin inclinarte.', err: 'Inclinarte hacia el peso.' },
  // conditioning (low impact)
  { id: 'thruster', n: 'Thruster sin salto', p: 'cond', m: ['quads', 'shoulders'], s: ['glutes', 'core'], eq: ['db'], lv: 1, k: 'cond', t: 1, cue: 'Sentadilla y empuje en un solo movimiento.', err: 'Empujar antes de subir.' },
  { id: 'slow-climber', n: 'Escaladores controlados', p: 'cond', m: ['core', 'shoulders'], s: ['quads'], eq: ['mat'], lv: 1, k: 'cond', t: 1, cue: 'Rodilla al pecho sin saltar.', err: 'Levantar la cadera.' },
  { id: 'skater-step', n: 'Patinador sin salto', p: 'cond', m: ['glutes', 'quads'], s: ['calves'], eq: [], lv: 1, k: 'cond', t: 1, cue: 'Paso lateral largo y cruza detrás.', err: 'Aterrizar con la rodilla bloqueada.' },
  { id: 'db-swing-row', n: 'Remo alterno rápido', p: 'cond', m: ['upback', 'lats'], s: ['core'], eq: ['db'], lv: 1, k: 'cond', t: 1, cue: 'Torso quieto, ritmo alto.', err: 'Balancear el torso.' },
  { id: 'bear-crawl', n: 'Gateo del oso', p: 'cond', m: ['core', 'shoulders'], s: ['quads'], eq: [], lv: 2, k: 'cond', t: 1, avoid: ['shoulder'], cue: 'Rodillas a un palmo del suelo, espalda plana.', err: 'Subir la cadera.' }
];
export const EX = Object.fromEntries(LIB.map(e => [e.id, e]));

// Patterns that can stand in when nothing fits a slot.
export const FALLBACK = { vpull: ['hpull'], hamcurl: ['hinge'], fly: ['hpush'], carry: ['core_ant'], glute: ['hinge'], lateral: ['vpush'], reardelt: ['hpull'], calf: ['lunge'], tricep: ['hpush'], bicep: ['hpull'] };

// Day templates by days per week. Order matters: compound lifts first.
export const TEMPLATES = {
  3: [
    { t: 'Cuerpo completo A', f: 'Sentadilla y empuje', sl: ['squat', 'hpush', 'hpull', 'hinge', 'lateral', 'core_ant', 'bicep'] },
    { t: 'Cuerpo completo B', f: 'Bisagra y hombro', sl: ['hinge', 'vpush', 'vpull', 'lunge', 'reardelt', 'core_rot', 'tricep'] },
    { t: 'Cuerpo completo C', f: 'Zancada y tirón', sl: ['lunge', 'hpull', 'hpush', 'glute', 'tricep', 'carry', 'calf'] }
  ],
  4: [
    { t: 'Torso A', f: 'Empuje', sl: ['hpush', 'hpull', 'vpush', 'lateral', 'tricep', 'bicep', 'core_ant'] },
    { t: 'Pierna A', f: 'Sentadilla', sl: ['squat', 'hinge', 'lunge', 'calf', 'core_rot', 'hamcurl', 'carry'] },
    { t: 'Torso B', f: 'Tirón', sl: ['vpull', 'hpush', 'hpull', 'reardelt', 'bicep', 'tricep', 'core_ant'] },
    { t: 'Pierna B', f: 'Bisagra y glúteo', sl: ['hinge', 'lunge', 'glute', 'squat', 'carry', 'calf', 'core_rot'] }
  ],
  5: [
    { t: 'Empuje', f: 'Pecho, hombro y tríceps', sl: ['hpush', 'vpush', 'fly', 'lateral', 'tricep', 'core_ant', 'tricep'] },
    { t: 'Tirón', f: 'Espalda y bíceps', sl: ['vpull', 'hpull', 'reardelt', 'bicep', 'carry', 'bicep', 'core_rot'] },
    { t: 'Pierna', f: 'Sentadilla y bisagra', sl: ['squat', 'hinge', 'lunge', 'calf', 'core_ant', 'hamcurl', 'glute'] },
    { t: 'Torso', f: 'Fuerza superior', sl: ['hpush', 'hpull', 'vpush', 'vpull', 'lateral', 'core_rot', 'bicep'] },
    { t: 'Inferior', f: 'Glúteo y estabilidad', sl: ['hinge', 'glute', 'lunge', 'squat', 'carry', 'calf', 'core_ant'] }
  ]
};

export const SCHEDULE = { 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5] }; // Monday = 0
export const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export const WEEKS = [
  { n: 'Base', d: 'Técnica y cargas de referencia. Te quedan 3 repeticiones en cada serie.', rir: 3 },
  { n: 'Construir', d: 'Una serie más en los básicos. Te quedan 2 repeticiones.', rir: 2 },
  { n: 'Exigir', d: 'Semana fuerte: te quedan 1 o 2 repeticiones y bajas en 3 s.', rir: 1 },
  { n: 'Descarga', d: 'Menos series y 10 % menos de peso para recuperar y volver más fuerte.', rir: 3 }
];

// h: how to do it (shown under each warm-up move). yt: YouTube search for a demo.
export const WARMUP = {
  general: [
    { n: 'Marcha en el sitio con braceo', d: '45 s', h: 'Sube las rodillas hasta la altura de la cadera y balancea los brazos con los codos a 90°. Empieza suave y sube el ritmo poco a poco.', yt: 'marcha en el sitio calentamiento' },
    { n: 'Círculos de cadera y de hombros', d: '8 por lado', h: 'Manos en la cintura, dibuja círculos amplios con la cadera. Luego deja los brazos sueltos y gira los hombros hacia atrás en círculos grandes.', yt: 'circulos de cadera y hombros calentamiento' },
    { n: 'Gato-vaca lento', d: '6 reps', h: 'En cuatro apoyos, redondea la espalda llevando el ombligo hacia arriba y luego arquéala suave mirando al frente. Muévete vértebra por vértebra y respira con calma.', yt: 'gato vaca ejercicio' }
  ],
  lower: [
    { n: 'Sentadilla al aire hasta la silla', d: '10 reps', h: 'Pies al ancho de los hombros. Lleva la cadera atrás hasta rozar la silla sin sentarte y sube empujando el suelo con los talones.', yt: 'sentadilla a la silla tecnica' },
    { n: 'Puente de glúteo con pausa', d: '10 reps', h: 'Boca arriba, rodillas dobladas y pies apoyados. Sube la cadera apretando los glúteos, sostén 2 s arriba y baja despacio.', yt: 'puente de gluteo tecnica' },
    { n: 'Bisagra de cadera con palo', d: '8 reps', h: 'Un palo de escoba en la espalda tocando cabeza, espalda alta y sacro. Lleva la cadera atrás doblando poco las rodillas sin que el palo se separe.', yt: 'bisagra de cadera con palo' }
  ],
  upper: [
    { n: 'Ángeles en la pared', d: '10 reps', h: 'Espalda, cabeza y glúteos contra la pared. Sube y baja los brazos de W a Y intentando que antebrazos y manos no se despeguen.', yt: 'angeles en la pared ejercicio' },
    { n: 'Flexiones inclinadas suaves', d: '8 reps', h: 'Manos en un banco o mesa firme, cuerpo recto. Baja controlado y empuja sin llegar al cansancio: solo es para activar.', yt: 'flexiones inclinadas tecnica' },
    { n: 'Remo sin peso con pausa', d: '10 reps', h: 'Torso inclinado y espalda recta. Lleva los codos hacia atrás apretando los omóplatos 1 s y vuelve despacio.', yt: 'remo sin peso activacion escapular' }
  ],
  approach: 'Haz 8 repeticiones con la mitad del peso que vas a usar. Sirve para ensayar la técnica y preparar las articulaciones.'
};

// Static stretches for the end of the session. g: muscle groups they relax. secs per side when sides is true.
export const STRETCHES = [
  { id: 'st-quads', n: 'Cuádriceps de pie', g: ['quads'], secs: 30, sides: true, h: 'Apóyate en una pared, sujeta un tobillo detrás de los glúteos y junta las rodillas. Empuja suave la cadera hacia delante.', yt: 'estiramiento cuadriceps de pie' },
  { id: 'st-hams', n: 'Femorales tumbado con toalla', g: ['hams', 'calves'], secs: 30, sides: true, h: 'Boca arriba, pasa una toalla por la planta del pie y sube la pierna recta hasta sentir tensión detrás del muslo. La otra pierna, estirada en el suelo.', yt: 'estiramiento isquiotibiales tumbado toalla' },
  { id: 'st-glute', n: 'Glúteo en figura 4', g: ['glutes', 'lowback'], secs: 30, sides: true, h: 'Boca arriba, cruza un tobillo sobre la rodilla contraria y lleva esa pierna hacia el pecho abrazando el muslo de abajo.', yt: 'estiramiento gluteo figura 4' },
  { id: 'st-hipflex', n: 'Flexor de cadera en zancada', g: ['quads', 'core', 'glutes'], secs: 30, sides: true, h: 'Rodilla de atrás en la colchoneta, aprieta el glúteo de ese lado y lleva la cadera adelante sin arquear la espalda.', yt: 'estiramiento flexor de cadera zancada' },
  { id: 'st-chest', n: 'Pecho en el marco de la puerta', g: ['chest', 'shoulders'], secs: 30, sides: true, h: 'Antebrazo apoyado en el marco a la altura del hombro. Da un paso adelante y gira suave el torso hacia el otro lado.', yt: 'estiramiento pectoral en puerta' },
  { id: 'st-shoulder', n: 'Hombro cruzado', g: ['shoulders', 'upback'], secs: 30, sides: true, h: 'Lleva un brazo recto cruzando el pecho y presiónalo con la otra mano por encima del codo. Hombros abajo, lejos de las orejas.', yt: 'estiramiento hombro cruzado' },
  { id: 'st-triceps', n: 'Tríceps sobre la cabeza', g: ['triceps', 'lats'], secs: 30, sides: true, h: 'Lleva una mano a la espalda por encima de la cabeza y con la otra empuja suave el codo hacia atrás.', yt: 'estiramiento triceps sobre la cabeza' },
  { id: 'st-child', n: 'Postura del niño', g: ['lats', 'lowback', 'upback'], secs: 45, sides: false, h: 'De rodillas, lleva la cadera a los talones y estira los brazos al frente en la colchoneta. Respira lento y deja caer el pecho.', yt: 'postura del niño estiramiento' }
];

/** Five stretches for the muscles a session worked, always ending in child's pose. */
export function stretchesFor(groups) {
  const score = s => s.g.reduce((t, g) => t + (groups[g] || 0), 0);
  const pool = STRETCHES.filter(s => s.id !== 'st-child').sort((a, b) => score(b) - score(a));
  return [...pool.slice(0, 4), STRETCHES.find(s => s.id === 'st-child')];
}

// Levels: XP needed to go from level n to n+1 grows linearly.
export const xpForLevel = n => 120 + (n - 1) * 60;
export const TITLES = [
  { from: 1, n: 'Iniciado' }, { from: 4, n: 'Constante' }, { from: 8, n: 'Guerrero' },
  { from: 13, n: 'Atleta' }, { from: 19, n: 'Élite' }, { from: 27, n: 'Leyenda' }
];

export const BADGES = [
  { id: 'first', n: 'Primera sesión', d: 'Completa tu primer entrenamiento', ic: '1' },
  { id: 'week3', n: 'Semana sólida', d: '3 sesiones en una semana', ic: '3×' },
  { id: 'weekfull', n: 'Semana completa', d: 'Todas las sesiones de una semana del plan', ic: '✓' },
  { id: 'streak2', n: 'Racha de 2', d: '2 semanas seguidas entrenando', ic: '2S' },
  { id: 'streak4', n: 'Racha de 4', d: '4 semanas seguidas entrenando', ic: '4S' },
  { id: 'streak8', n: 'Racha de 8', d: '8 semanas seguidas entrenando', ic: '8S' },
  { id: 'pr1', n: 'Primer récord', d: 'Supera tu mejor marca en un ejercicio', ic: 'PR' },
  { id: 'pr10', n: 'Cazador de récords', d: '10 récords personales', ic: '10' },
  { id: 'sets100', n: '100 series', d: 'Completa 100 series', ic: '100' },
  { id: 'vol10', n: '10 toneladas', d: 'Mueve 10.000 kg en total', ic: '10t' },
  { id: 'vol50', n: '50 toneladas', d: 'Mueve 50.000 kg en total', ic: '50t' },
  { id: 'sess25', n: '25 sesiones', d: 'Completa 25 entrenamientos', ic: '25' },
  { id: 'block', n: 'Bloque completo', d: 'Termina un bloque de 4 semanas', ic: '4W' },
  { id: 'early', n: 'Madrugador', d: 'Entrena antes de las 7:00', ic: '☀' },
  { id: 'night', n: 'Nocturno', d: 'Entrena después de las 21:00', ic: '☾' },
  { id: 'level5', n: 'Nivel 5', d: 'Alcanza el nivel 5', ic: 'L5' },
  { id: 'level10', n: 'Nivel 10', d: 'Alcanza el nivel 10', ic: 'L10' }
];
