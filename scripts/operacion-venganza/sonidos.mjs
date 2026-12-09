// Los sonidos de las escenas (src/lib/operacion-venganza/escena<n>.js), hechos
// con el modelo de efectos de sonido de ElevenLabs: solo efectos, sin voces.
// Los escriben los sonidos.mjs de cada escena, con su lista de sonidos por
// toma, en public/operacion-venganza.
//
// Un sonido de una escena va en su carpeta y empieza en su `cuadro`, o en
// cada uno de sus `cuadros` (los pasos, de pisadas.json). Dura lo que su tira
// desde ahí, o sus `segundos`, y suena entero aunque la toma cambie. Con
// `cada`, vuelve a sonar cada tantos segundos, hasta el cuadro `hasta` o el
// fin de la toma; un sonido que se repite, con `hasta`, se calla ahí, y con
// `tramo`, repite solo esos segundos del archivo. Con `adentro`, suena con
// el eco de la sala en que está. Los de `fondo` son los ambientes del lugar y
// los motores: se repiten sin corte mientras sigan en la toma que viene, y
// entran y salen fundidos. Un efecto solo se repite con `bucle: true`. Los
// `detalles` de un fondo son sonidos sueltos (una gaviota, una silla que
// cruje) que vuelven a cualquier hora, cada `azar` segundos, mientras el
// fondo suena. Cada sonido lleva su `nivel` en NIVELES: lo fuerte que debe
// sonar.
//
// Un efecto corto empieza en su golpe, sin el silencio con que lo entrega
// ElevenLabs (mezcla.mjs); uno largo, si lo pide con `golpe`: unas ruedas
// que chirrían al tocar la cubierta.
//
// Nada empieza en seco: un efecto entra en una centésima, un fondo en poco
// más de medio segundo, y lo que pida `entra` en esos segundos. Lo que sigue
// sonando en la toma que viene pasa en `entra` a como suena en ella. `lejos`,
// de 0 a 1, es lo lejos que está de la cámara: suena más bajo y más opaco; y
// `tono`, cuánto se acelera (1, tal cual). Los dos pueden ser una curva,
// [[cuadro, valor], …], desde el comienzo de la toma. Así un caza suena
// siempre con su motor: llega del horizonte, pasa junto a la cámara bajando
// de tono, aterriza y se apaga; y la misma ráfaga suena distinta en cada
// toma.
//
// Lo que suena desde un lugar lleva su `fuente`: quién lo hace, que su toma 3D
// ubica (`fuentes` en escenaN/tomas.mjs). mezcla.mjs saca de ahí su `pan`, el
// lado de la cámara en que suena cuadro a cuadro, y el juego lo lleva a cada
// oído. Los pasos traen el suyo de pisadas.json. Lo demás suena alrededor.
//
// Con `variantes`, se piden tantas versiones del mismo texto (nombre,
// nombre-2, …) y cada vez que suena elige una al azar, nunca la de la vez
// anterior, desde un punto cualquiera si se repite: lo que vuelve a sonar
// nunca suena igual.
//
// Un caza o un cañón con `lejano` trae su capa lejana (nombre-lejos: lo mismo
// oído a un kilómetro, con su propio texto si es de ElevenLabs), que el juego
// cruza con la cercana según `lejos`. Con `dB`, suena más fuerte que su
// `nivel`: el F-22 de duky, el caza más fuerte.
//
// Los que suenan en varias escenas están en COMUNES, con su largo, y van en
// una carpeta aparte. Un sonido sin `texto` es uno que ya se pidió:
// uno de COMUNES o uno de antes en la escena.
//
// El SDK lee la clave de ELEVENLABS_API_KEY, que vive en .env.local y nunca en
// el código. Los mp3 se commitean, porque cada sonido gasta créditos: sin
// nombres, la escena pide solo los que faltan; con nombres, rehace esos.

import { existsSync, readFileSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js'
import { cuadrosDe } from '../../src/lib/operacion-venganza/escena1.js'

const PUBLICO = fileURLToPath(new URL('../../public', import.meta.url))

// En inglés, que es como mejor los sigue el modelo. Duky es un pato de goma:
// cuando lo aprietan, chilla. Los fondos duran 10 s, para que no se note
// dónde vuelven a empezar, y no traen nada suelto adentro: lo suelto va en
// sus `detalles`, que vuelven al azar.
// Un paso de cada uno, adentro (el piso de acero de las salas) y en la
// cubierta, que no es de metal: es una pista, de superficie rugosa. Suenan en
// cada pisada (pisadas.json), y al correr, con su paso de carrera.
const ADENTRO = "on the hard steel floor of a ship's command room"
const EN_LA_CUBIERTA = 'on the rough non-skid surface of an aircraft carrier flight deck outdoors, like on asphalt, gritty, no metal'
const QUIENES = {
  almirante: ['suave', 'a stately admiral in leather dress shoes: a firm, measured heel strike'],
  'duck-one': ['suave', 'a brisk officer in polished military boots: a crisp heel click'],
  moby: ['medio', 'a big, heavy man in combat boots: a loud heavy stomp'],
  duke: ['suave', 'a light, graceful man in fine leather-soled shoes: one short, crisp, dainty heel tap that stops at once, no shuffle, no scrape'],
  marinero: ['suave', 'a sailor in rubber-soled work boots: a soft, muffled step'],
}
const paso = (nivel, quien, donde) => ({ nivel, segundos: 0.5, texto: `Starting right away: one single footstep of ${quien}, ${donde}, one step only` })
const carrera = (quien) => ({ nivel: 'medio', segundos: 0.5, texto: `Starting right away: one single fast, hard running footstep of ${quien}, ${EN_LA_CUBIERTA}, one step only` })
const PASOS = {
  ...Object.fromEntries(Object.entries(QUIENES).flatMap(([nombre, [nivel, quien]]) => [[`paso-${nombre}`, paso(nivel, quien, ADENTRO)], [`paso-${nombre}-cubierta`, paso(nivel, quien, EN_LA_CUBIERTA)]])),
  'carrera-almirante': carrera('a heavy admiral in leather dress shoes'),
  'carrera-marinero': carrera('a panicked sailor in rubber-soled work boots'),
}

const ruido = (donde) => ({
  nivel: 'apenas',
  segundos: 10,
  bucle: true,
  fondo: true,
  texto: `Very low, steady room tone ${donde}, like brown noise, completely uniform from the first second to the last, no events, no tones, no voices`,
})
const ambiente = (nivel, texto, detalles) => ({ nivel, segundos: 10, bucle: true, fondo: true, texto, detalles })
const SIN_EVENTOS = 'steady and even, with no distinct events'
const EN_CUBIERTA = ['gaviota-1', 'gaviota-2', 'gaviota-3', 'rafaga-en-cubierta']

// Cada caza suena como el de verdad, en todo lo que se oye de él (en el
// Vault, «Sonido de los cazas»): el A-10 de moby silba (su fan) más de lo que
// ruge, y es el más suave; el F/A-18C de duke ruge fuerte, áspero y agudo; el
// F-22 de duky es el más fuerte, un trueno grave y nítido (DUKY: los dB que
// le saca al Hornet a 300 m); el F-14 de duck-one, grave y gutural.
export const TOMCAT = "an F-14 Tomcat's two TF30 turbofans: a deep, throaty roar with a rising metallic howl"
export const DUKY = { dB: 4 }

// Su motor: parejo de principio a fin, como desde otro caza que vuela a su
// lado (lo que sube y baja lo pone el juego), y su capa `lejano`, a un
// kilómetro, que el juego cruza con él según lo lejos que va
// (src/lib/audio.js). ElevenLabs suele entregarlos como pasadas: se piden
// como un zumbido uniforme, como los fondos.
const aSuLado = (caza, timbre) =>
  `A completely uniform, continuous jet engine drone recorded from a chase plane flying in formation right beside ${caza}, constant distance and constant power from the first second to the last: ${timbre}. Static like a background ambience, no fly-by, no doppler, no swells, no fades, no events`
export const aUnKilometro = (caza, timbre) => ({
  influencia: 0.9,
  texto: `A constant, distant jet drone: ${caza} far away, about a kilometer from the listener, at a fixed distance over the open sea: ${timbre}, the same loudness from the first second to the last. Static like a background ambience, no fly-by, no doppler, no swells, no events`,
})
const motor = (texto, lejano, extra) => ({ nivel: 'fuerte', segundos: 8, bucle: true, fondo: true, variantes: 3, influencia: 0.85, texto, lejano, ...extra })
// La capa lejana de un sonido va junto a él, con `-lejos` en el nombre.
export const lejanaDe = (ruta) => ruta.replace(/\.mp3$/, '-lejos.mp3')

// Los cañones rotativos, como los de verdad (en el Vault, «Sonido de los
// cazas»), que rafagas.mjs arma tiro a tiro: los tiros por segundo de cada
// uno (`cadencia`, uno por tubo suelto), lo que tardan en llegar a ella
// (`arranca`, s), su tiro (la parte de rafagas/) y cómo frenan.
// - El GAU-8 de moby (A-10): 3.900 tiros por minuto, el BRRRT.
// - El M61A1 de duck-one (F-14): 6.000 por minuto.
// - Los M61A2 de duky (F-22): 6.000 por minuto. El modelo del juego lleva
//   uno por ala, y la compuerta se abre antes de disparar y se cierra
//   después.
export const CANONES = {
  'gau-8': { cadencia: [65], arranca: 0.5, tiro: 'tiro-30', frena: 'frena-gau8' },
  m61a1: { cadencia: [100], arranca: 0.3, tiro: 'tiro-20', frena: 'frena-m61' },
  m61a2: { cadencia: [100, 102], arranca: 0.3, tiro: 'tiro-20', frena: 'frena-m61', compuerta: true },
}
// Lo parejo de una ráfaga repite los mismos tiros cada VUELTA s, desde que
// terminó el arranque y se apagaron sus colas (la más larga, de lejos, dura
// menos de COLA s): ese es el tramo que se repite mientras dispara.
export const VUELTA = 2
const COLA = 1
export const tramoDe = (canon) => [CANONES[canon].arranca + COLA, CANONES[canon].arranca + COLA + VUELTA]

// La ropa y las sillas, cuando alguien se mueve.
const roce = (texto) => ({ nivel: 'susurro', segundos: 0.8, texto: `Starting right away: ${texto}` })
// Sin nombrar a nadie: con una persona en el texto, el modelo le pone voz.
const deDuckOne = (segundos, variantes, texto) => ({ nivel: 'suave', segundos, variantes, texto: `Starting right away: ${texto}` })
// La pasada de un caza junto a la cámara, grabada como de verdad (`texto`):
// crece desde lejos, truena al pasar con su Doppler y se aleja, en
// `variantes` versiones. Con `pico`, el juego la hace sonar con lo más fuerte
// justo cuando el caza pasa más cerca (mezcla.mjs mide dónde está). Es de lo
// más fuerte del juego, como el cañón de moby.
export const pasadaDe = (texto, variantes = 5) => ({ nivel: 'estruendo', variantes, pico: true, segundos: 4, texto })
const DE_VERDAD = 'real field recording, no music, no cartoon, no video game sound'

// Lo que se oye del portaaviones desde adentro, a cualquier hora.
const lejano = (azar, texto) => ({ nivel: 'susurro', segundos: 2, azar, texto: `${texto}, far away inside a huge steel ship, muffled through bulkheads` })

export const COMUNES = {
  // El barco trabaja: nada de aviones despegando ni de tonos sostenidos, que
  // se oyen como voces. Lo que pasa, pasa en sus detalles.
  'sala-de-mando': ambiente(
    'susurro',
    'Steady room noise inside a closed steel control room on a huge ship under way: a constant low rumble of distant engines and a soft airflow hiss from the vents, like brown noise, completely uniform from the first second to the last, no events, no swells, no waves, no creaks, no tones, no voices',
    ['silla-cruje-1', 'silla-cruje-2', 'escotilla-lejana', 'cadenas-lejanas', 'tractor-lejano'],
  ),
  'escotilla-lejana': lejano([9, 22], 'A heavy steel hatch slams shut with a dull metallic thud and its latch clanks'),
  'cadenas-lejanas': lejano([11, 26], 'Tie-down chains rattle and clink as deck crews move them'),
  'tractor-lejano': lejano([14, 30], 'A small aircraft tow tractor drives slowly past on the flight deck above, its diesel engine puttering'),
  ropa: { ...roce('the short rustle of a uniform sleeve as someone moves their arm, soft fabric, close'), variantes: 4 },
  // Los ruidos de fondo: la capa de abajo de cada lugar, casi inaudible, que
  // se pone sola debajo de su ambiente (ver `capasDe`).
  'ruido-casco': ruido('inside a huge steel ship: a deep, constant hull hum and faint machinery vibration'),
  'ruido-cabina': ruido('in a fighter jet cockpit: the faint electrical hum of avionics and a soft airflow hiss from the vents'),
  'ruido-mar': ruido('outdoors far out at sea: a soft broadband wind wash and a distant surf hiss'),
  'ruido-viento': ruido('at high altitude: a soft, even rushing hiss of thin wind'),
  // Lo que se mueve en una toma en que nadie camina: quien está en la cabina
  // toca los mandos, y el caza que vuela, se ladea.
  mandos: { nivel: 'susurro', segundos: 0.9, variantes: 4, texto: "Starting right away: a gloved hand on a fighter jet control stick: a soft leather glove creak, a small switch click and a seat harness strap rustle" },
  alabeo: { nivel: 'medio', segundos: 2, variantes: 3, texto: 'A fighter jet banking in flight, heard from close: a smooth airy whoosh of air over the wings rising and falling, the engine roar shifting' },
  // La bocina del portaaviones, que se oye lejos sobre el mar.
  bocina: { nivel: 'alto', segundos: 4, texto: "A huge aircraft carrier's deep ship horn blowing one long, low blast across the open sea, echoing far over the water" },
  // Duck-One se mueve con todas sus medallas: un sonido por movimiento, y
  // varias versiones de cada uno, que nunca suenan dos veces seguidas igual.
  'duck-one-brazo': deDuckOne(0.8, 4, 'the short stiff rustle of a uniform sleeve moving, and many small light medals clinking and tinkling'),
  'duck-one-gira': deDuckOne(1.2, 3, 'a crisp uniform fabric rustle, a soft leather heel scuff on a hard floor and many small medals swinging and jingling together'),
  'duck-one-pecho': deDuckOne(0.8, 3, 'stiff uniform fabric stretching tight, and many small light medals rattling all at once in one bright little shake'),
  'silla-cruje': roce('a leather office chair creaks once as the person sitting in it shifts their weight'),
  cubierta: ambiente(
    'suave',
    `Aircraft carrier flight deck at sunset on the open ocean: strong gusty sea wind, flags and cables flapping and humming in the wind, distant deck machinery, a far-off jet engine idling, ${SIN_EVENTOS}`,
    EN_CUBIERTA,
  ),
  'mar-desde-cubierta': ambiente(
    'suave',
    `High up on the edge of an aircraft carrier deck over the open ocean: strong steady sea wind and the deep wash of waves breaking against the huge hull far below, no birds, ${SIN_EVENTOS}`,
    EN_CUBIERTA,
  ),
  mar: ambiente(
    'suave',
    `The open ocean far from any coast at sunset: deep rolling swells, wind blowing over the water, waves slapping against each other, vast and empty, no shore, no birds, ${SIN_EVENTOS}`,
  ),
  'cabina-en-cubierta': ambiente(
    'alto',
    `Inside a fighter jet cockpit parked on an aircraft carrier deck: the engine idling with a steady turbine whine, soft avionics hum, sea wind muffled through the canopy, ${SIN_EVENTOS}`,
  ),
  // La cabina de cada uno suena como su caza: la de duck-one, vieja y
  // destartalada; las otras, como las de verdad: en el A-10 silban los
  // motores justo detrás; en el Hornet manda el aire acondicionado, y en el
  // F-22, el retumbo grave de sus motores.
  cabina: ambiente('alto', `Inside an old fighter jet cockpit in flight: a slightly uneven engine drone, the airframe rattling and creaking, a soft radio static hiss, ${SIN_EVENTOS}`),
  'cabina-moby': ambiente(
    'alto',
    `Inside the cockpit of an A-10 Warthog in flight, heard from the pilot's seat: the loud, steady high-pitched whine of the two TF34 fan engines mounted just behind the cockpit, a rushing hiss of air from the vents, the rugged airframe vibrating and rattling softly, ${SIN_EVENTOS}`,
  ),
  'cabina-duke': ambiente(
    'alto',
    `Inside the cockpit of an F/A-18 Hornet in flight, heard from the pilot's seat: a strong, steady hiss of air conditioning from the vents, the muffled whine and roar of the two F404 engines through the airframe and the canopy, a faint avionics hum, ${SIN_EVENTOS}`,
  ),
  'cabina-duky': ambiente(
    'alto',
    `Inside the cockpit of an F-22 Raptor in flight, heard from the pilot's seat: the deep, heavy rumble of the two F119 engines felt through the seat, a steady rushing hiss of air conditioning, wind over the canopy, a faint avionics hum, powerful, ${SIN_EVENTOS}`,
  ),
  sala: ambiente(
    'suave',
    'Busy naval combat information center inside a warship: a steady electronic hum, regular soft radar sweep beeps, consoles chirping, keyboards typing, muffled radio static, no voices',
    ['radio-estatica'],
  ),
  cielo: ambiente('suave', `High altitude open sky: a steady powerful wind rushing past and a distant jet engine drone, airy and wide, ${SIN_EVENTOS}`),
  // Duky y sus armas, que suenan en el combate y en las escenas 9 a 11 como
  // las de verdad: su pasada, transónica (casi no se le oye venir y llega de
  // golpe, con el caza), sus cañones (rafagas.mjs: los dos juntos, 3 dB más
  // que uno), sus misiles, su railgun prototipo, sus bombas que revientan y
  // las balas que pasan cerca.
  'pasada-duky': {
    ...pasadaDe(
      'A real recording of an F-22 Raptor doing a transonic high-speed pass right past the camera: almost silent until the last instant, then the jet and its sound arrive at once in a violent tearing blast of air, deep thunder ripping the sky with a huge doppler drop, rolling away behind it. Jet engines only, no explosion',
      6,
    ),
    ...DUKY,
  },
  'canon-f22': { nivel: 'alto', dB: 3, bucle: true, tramo: tramoDe('m61a2'), lejano: true },
  misil: {
    nivel: 'alto',
    variantes: 2,
    segundos: 1.5,
    texto: `Starting right away: an AIM-9 Sidewinder missile launched off a fighter jet's wing rail: a sharp ignition bang and a fierce roaring rocket motor hiss rushing away into the distance, no explosion, ${DE_VERDAD}`,
  },
  'rayo-carga': {
    nivel: 'alto',
    segundos: 1,
    texto: 'Starting right away: a huge naval railgun charging its capacitor banks: a deep electrical hum and a high capacitor whine rising steadily in pitch for one second, mechanical and physical, no sci-fi beeps, no sparkle, no electric zaps',
  },
  rayo: {
    nivel: 'fuerte',
    segundos: 1.5,
    texto: 'Starting right away: a massive electromagnetic railgun firing: one violent, deafening supersonic crack like a heavy cannon, a deep metallic thump and a shockwave boom rolling away across the sky; not an electric shock, no zap, no sparkle, real recording',
  },
  estalla: {
    nivel: 'alto',
    variantes: 3,
    segundos: 1.2,
    texto: `Starting right away: a cluster bomb bursting in mid-air: a sharp, heavy explosion crack and a spray of fragments whizzing outward, then a short smoky rumble, ${DE_VERDAD}`,
  },
  roce: {
    nivel: 'medio',
    variantes: 4,
    segundos: 0.6,
    texto: 'Starting right away: a single supersonic bullet passing very close by: a sharp snapping crack and a short airy whoosh of displaced air, gone instantly, no impact, no ricochet, real recording',
  },
  // Cuando vuelan juntos suenan los dos motores a la vez: nunca un tercero.
  'motor-moby': motor(
    "An A-10 Warthog's two TF34 high-bypass turbofans recorded from a chase plane flying alongside at the same speed: a loud, piercing, high-pitched fan whine and whistle over a soft airy whooshing roar, like a giant hair dryer, very little low rumble. One long steady sound at constant power from start to end, no fly-by, no doppler, no swells, no fades, no events",
    {
      influencia: 0.8,
      texto:
        'An A-10 Warthog flying steadily about a kilometer away over the open sea: a thin, distant, high-pitched turbofan whistle with a faint airy hum, carried on the wind and wavering slightly, almost no rumble. One long steady sound from start to end, no fly-by, no doppler, no swells, no events',
    },
    { influencia: 0.8 },
  ),
  'motor-duke': motor(
    aSuLado('an F/A-18 Hornet', 'the harsh, raspy roar of its two F404 turbofans with a sharp high-pitched edge, no whistle'),
    aUnKilometro('an F/A-18 Hornet', 'a faint, constant, slightly harsh jet drone'),
  ),
  'motor-duky': motor(
    aSuLado('an F-22 Raptor', 'the deep, thunderous roar of its two F119 engines'),
    aUnKilometro('an F-22 Raptor', 'a deep, heavy, constant jet drone'),
    DUKY,
  ),

  'gaviota-1': { nivel: 'suave', segundos: 1.5, azar: [10, 26], texto: 'A single seagull cries twice overhead, outdoors with sea wind' },
  'gaviota-2': { nivel: 'suave', segundos: 1.5, azar: [12, 30], texto: 'Two seagulls squawk briefly in the distance over the sea' },
  'gaviota-3': { nivel: 'suave', segundos: 2, azar: [14, 32], texto: 'A seagull calls out loudly as it glides past, a long laughing cry' },
  'rafaga-en-cubierta': { nivel: 'suave', segundos: 2.5, azar: [7, 16], texto: "A strong gust of sea wind sweeps across a ship's open deck and fades" },
  'silla-cruje-1': { nivel: 'susurro', segundos: 1, azar: [8, 20], texto: 'A leather office chair creaks softly as someone shifts their weight in it' },
  'silla-cruje-2': { nivel: 'susurro', segundos: 1, azar: [9, 22], texto: 'A swivel chair turns slightly with a short squeak and a soft leather creak' },
  'radio-estatica': { nivel: 'susurro', segundos: 1, azar: [5, 12], textoSolo: true, texto: 'A short burst of crackling white noise static from a loudspeaker, with a sharp electronic click at the start, only noise' },

  // La alarma del portaaviones: en la cubierta, tal cual; en una sala, con
  // `adentro`; desde el mar, `lejos`. Solo la alarma: los pasos son de
  // quienes se ven correr.
  alarma: {
    nivel: 'fuerte',
    segundos: 3,
    bucle: true,
    fondo: true,
    texto: "A warship's general quarters alarm: a loud, harsh electronic klaxon tone repeating at a steady rhythm over the ship's loudspeakers, only the alarm, no footsteps, no voices, no other sounds",
  },
  encendedor: { nivel: 'medio', segundos: 2, texto: 'A single flick of a metal lighter: one click, the flame catches with a soft whoosh, then one slow puff on a cigar' },
  // Las de duck-one: muchas, chicas y livianas, que se mueven mientras camina.
  // Se piden de cerca: de lejos, ElevenLabs las entrega casi mudas.
  medallas: {
    nivel: 'alto',
    segundos: 6,
    bucle: true,
    variantes: 4,
    texto: 'Close-up recording: many small, light military medals jingling and clinking on a uniform chest as someone walks: a long, continuous, clearly audible shimmer of little metal pieces, bright and present, never heavy',
  },
  gafas: { nivel: 'susurro', segundos: 2.5, texto: 'Sunglasses folded and unfolded with a crisp plastic hinge click' },
  silla: { nivel: 'suave', segundos: 2.1, texto: 'A heavy office chair swivels and rolls back on a hard floor as someone stands up' },
  'silla-gira': { nivel: 'suave', segundos: 1, texto: 'A leather office swivel chair turning around with a creaking squeak' },
  'sillas-giran': { nivel: 'medio', segundos: 1.5, texto: 'Several leather swivel chairs turning around at the same time, overlapping creaks and squeaks' },
  'se-sienta': {
    nivel: 'alto',
    segundos: 1.5,
    texto: 'Starting right away: a heavy man flops back down into a leather office chair, a loud thump of the cushion and a long squeaky creak of the chair springs',
  },
  ...PASOS,
  destello: { nivel: 'medio', segundos: 3.5, texto: 'A bright magical sparkle ding with a glittering shimmer tail' },
}

const rutaComun = (nombre) => `/operacion-venganza/sonidos/${nombre}.mp3`
// Lo fuerte que suena cada sonido, en LUFS: quien lo reproduce lo lleva a eso,
// porque ElevenLabs los entrega a cualquier volumen. Un ambiente de sala es
// un susurro y el portaaviones partido en dos, un estruendo.
export const NIVELES = { apenas: -42, susurro: -36, suave: -30, medio: -24, alto: -19, fuerte: -15, estruendo: -11 }

// Las pisadas de `quien` en una toma (pisadas.json), [cuadro, pan]: su paso
// en cada una, del lado de la cámara en que pisa, y lo que dura su caminata,
// desde la primera hasta un poco después de la última (para las medallas de
// duck-one, que se mueven mientras camina).
const PISADAS = JSON.parse(readFileSync(new URL('./pisadas.json', import.meta.url), 'utf8'))
const pisadasDe = (numero, toma, quien) => {
  const pasos = Object.entries(PISADAS[numero]?.[toma] ?? {})
    .filter(([clave]) => clave.replace(/\d+$/, '') === quien)
    .flatMap(([, deUno]) => deUno)
    .sort((a, b) => a[0] - b[0])
  if (!pasos.length) throw new Error(`${quien} no camina en la toma ${toma} de la escena ${numero}`)
  return pasos
}
export const pasosDe = (numero) => (toma, quien, nombre) => {
  const pasos = pisadasDe(numero, toma, quien)
  return { toma, nombre, cuadros: pasos.map(([cuadro]) => cuadro), pan: pasos }
}
export const caminataDe = (numero) => (toma, quien) => {
  const pasos = pisadasDe(numero, toma, quien)
  return { toma, cuadro: pasos[0][0], hasta: pasos.at(-1)[0] + 2 }
}

export const rutaDeSonido = (numero, nombre) => (COMUNES[nombre] ? rutaComun(nombre) : `/operacion-venganza/escena${numero}/sonidos/${nombre}.mp3`)
export const rutaDeSonidoDeCombate = (nombre) => (COMUNES[nombre] ? rutaComun(nombre) : `/operacion-venganza/combate/sonidos/${nombre}.mp3`)

// Cada sonido de la lista, en cada una de sus `tomas` (o en su `toma`), con lo
// que hay que pedir y cómo suena: cuánto dura, si se repite y desde qué cuadro.
// Un sonido sin `texto` es el que ya se pidió, el común o el de la escena, y
// suena como se pidió: con su nivel, su largo y, si se repetía, repitiéndose.
// Los `detalles` de un fondo común van en las mismas tomas que él.
// Cada toma lleva sus capas: el ruido de fondo de su lugar (lo dice su primer
// ambiente) y, si nada se mueve en ella, un movimiento a un tercio de la tira:
// las medallas de duck-one si habla él, o lo del lugar. La música (`musica`)
// no es un sonido de la escena: la pone el juego.
const LUGARES = [
  [/^sala/, 'ruido-casco', 'ropa'],
  [/^cabina/, 'ruido-cabina', 'mandos'],
  [/^(cubierta|mar-desde-cubierta|alarma|corren)$/, 'ruido-mar', 'ropa'],
  [/^mar$/, 'ruido-mar'],
  [/^(cielo|motor-)/, 'ruido-viento', 'alabeo'],
]
const capasDe = (TOMAS, SONIDOS, pedidos) => {
  const esFondo = (s) => Boolean((COMUNES[s.nombre] ?? pedidos[s.nombre ?? s.toma] ?? s).fondo)
  return TOMAS.flatMap((toma) => {
    const de = SONIDOS.filter((s) => !s.musica && (s.tomas ?? [s.toma]).includes(toma.id))
    const fondo = de.find(esFondo)
    const [, ruido, movimiento] = (fondo && LUGARES.find(([lugar]) => lugar.test(fondo.nombre ?? fondo.toma))) ?? []
    if (!ruido) return []
    if (de.some((s) => !esFondo(s))) return [{ toma: toma.id, nombre: ruido }]
    const gesto = toma.lineas.some((l) => l.quien === 'Duck-One') ? 'duck-one-brazo' : movimiento
    return [{ toma: toma.id, nombre: ruido }, ...(gesto ? [{ toma: toma.id, nombre: gesto, cuadro: Math.floor(cuadrosDe(toma) * 0.3) }] : [])]
  })
}

export const sonidosDe = (TOMAS, conMusica) => {
  const SONIDOS = conMusica.filter((s) => !s.musica)
  const pedidos = Object.fromEntries(SONIDOS.filter((s) => s.texto).map((s) => [s.nombre ?? s.toma, s]))
  const conDetalles = [...SONIDOS, ...capasDe(TOMAS, SONIDOS, pedidos)].flatMap((sonido) => [
    sonido,
    ...(COMUNES[sonido.nombre]?.detalles ?? []).map((nombre) => ({ tomas: sonido.tomas ?? [sonido.toma], nombre })),
  ])
  return conDetalles.flatMap((sonido) =>
    (sonido.tomas ?? [sonido.toma]).map((id) => {
      const toma = TOMAS.find((t) => t.id === id)
      const { nombre = id, cuadro = 0, cuadros, cada, hasta, adentro, entra, lejos, tono, pan, fuente } = sonido
      const pedido = COMUNES[nombre] ?? pedidos[nombre] ?? sonido
      return {
        toma: id,
        nombre,
        cuadro,
        cuadros,
        cada,
        hasta,
        adentro,
        entra,
        lejos,
        tono,
        pan,
        fuente,
        tramo: sonido.tramo ?? pedido.tramo,
        variantes: pedido.variantes,
        pico: pedido.pico,
        golpe: pedido.golpe,
        lejano: pedido.lejano,
        dB: pedido.dB,
        influencia: pedido.influencia,
        textoSolo: pedido.textoSolo,
        azar: pedido.azar,
        texto: pedido.texto,
        segundos: pedido.segundos ?? sonido.segundos ?? ((cuadrosDe(toma) - cuadro) * toma.ms) / 1000,
        bucle: Boolean(sonido.bucle ?? pedido.bucle),
        fondo: Boolean(pedido.fondo ?? sonido.fondo),
        nivel: pedido.nivel ?? 'medio',
      }
    }),
  )
}

// Nada de voces: el modelo las pone donde hay alguien o algo con vida. Con
// `textoSolo`, el texto va sin ese aviso: en un sonido corto sin nadie (unos
// pitidos), el modelo lo lee en voz alta. `influencia` es cuánto se apega el
// modelo al texto, de 0 a 1 (0,5, si no lo dice).
const SIN_VOCES = '; no human voice, no human speech, no human shouting'

const pedir = (cliente, { texto, segundos, bucle, tramo, textoSolo, influencia = 0.5 }) =>
  cliente.textToSoundEffects.convert({
    text: textoSolo ? texto : texto + SIN_VOCES,
    modelId: 'eleven_text_to_sound_v3',
    durationSeconds: segundos,
    loop: bucle && !tramo,
    promptInfluence: influencia,
    outputFormat: 'mp3_44100_96',
  })

// Pide cada sonido de la lista (con su `ruta` en `base`, public si no lo
// dice) una vez, con sus versiones y su capa lejana si tiene texto: sin
// nombres en la línea de comandos, los que faltan; con nombres, esos.
// Las rutas de las versiones de un sonido: la primera es la suya.
export const variantesDe = (ruta, variantes = 1) => Array.from({ length: variantes }, (_, i) => (i ? ruta.replace(/\.mp3$/, `-${i + 1}.mp3`) : ruta))

export async function escribir(sonidos, base = PUBLICO) {
  const nombres = process.argv.slice(2)
  const cliente = new ElevenLabsClient()
  const hechos = new Set()
  for (const sonido of sonidos) {
    if (!sonido.texto) continue
    const pedidos = [
      ...variantesDe(sonido.ruta, sonido.variantes).map((ruta, i) => [ruta, i ? `${sonido.nombre}-${i + 1}` : sonido.nombre, sonido]),
      ...(sonido.lejano?.texto ? [[lejanaDe(sonido.ruta), `${sonido.nombre}-lejos`, { ...sonido, ...sonido.lejano }]] : []),
    ]
    for (const [ruta, nombre, pedido] of pedidos) {
      const archivo = base + ruta
      if (hechos.has(archivo)) continue
      hechos.add(archivo)
      if (nombres.length ? !nombres.includes(nombre) : existsSync(archivo)) continue
      await mkdir(dirname(archivo), { recursive: true })
      await writeFile(archivo, await pedir(cliente, pedido))
      console.log(nombre)
    }
  }
}

export const escribirSonidos = (numero, TOMAS, SONIDOS) =>
  escribir(sonidosDe(TOMAS, SONIDOS).map((sonido) => ({ ...sonido, ruta: rutaDeSonido(numero, sonido.nombre) })))
