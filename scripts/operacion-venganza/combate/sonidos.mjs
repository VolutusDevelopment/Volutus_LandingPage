// Los sonidos de los niveles
// (src/comportamiento/operacion-venganza/combate.js): todo lo que pasa en la
// pelea, por quién lo hace, con `cuando` suena y su `nivel` (../sonidos.mjs).
// El cielo y los motores son el fondo y se repiten; lo demás son efectos. Los
// que traen `ruta` son de las escenas: un caza que pasa o se va suena igual en
// las dos partes del juego.
//
//   node --env-file=.env.local scripts/operacion-venganza/combate/sonidos.mjs [nombre…]

import { COMUNES, DUKY, aUnKilometro, escribir, pasadaDe, rutaDeSonido, rutaDeSonidoDeCombate, tramoDe } from '../sonidos.mjs'

// Cada caza suena como el de verdad (CAZAS, en ../sonidos.mjs): su motor, en
// hasta tres versiones que se turnan (el juego le cambia el volumen, el
// filtro, el tono y su capa lejana según dónde va), y su pasada junto a la
// cámara (`pasadaDe`). Los motores de moby, duke y duky son los de las
// escenas, más bajos: en la pelea suena todo a la vez. El de duck-one es
// suyo: dos versiones parejas, con su capa lejana.
const TOMCAT = 'an F-14 Tomcat with its two TF30 turbofans: a deep, throaty roar with a metallic howl'
const enLaPelea = (grupo, sonido) => ({ grupo, cuando: 'Su motor, mientras está en la vista: más fuerte y más claro cerca, más agudo al acercarse.', ...sonido, nivel: 'medio' })
const pasada = (grupo, sonido) => ({ grupo, cuando: 'Cada pasada junto a la cámara, en la portada y en la pelea.', ...sonido })
// Cada cañón rotativo, armado tiro a tiro a su cadencia de verdad
// (../rafagas.mjs): arranca, repite su tramo mientras dispara y, al soltar el
// gatillo, suena lo que sigue a su tramo; de lejos, con su capa lejana.
const canon = (grupo, cual, sonido) => ({ grupo, bucle: true, tramo: tramoDe(cual), lejano: true, ...sonido })

export const GRUPOS = ['El cielo', 'Todos los cazas', 'Duck-One', 'Moby-Duck', 'Duke SkyDucker', 'Duky', 'Quien juega', 'Las ventanas']

export const SONIDOS = {
  aire: {
    grupo: 'El cielo',
    nivel: 'susurro',
    fondo: true,
    bucle: true,
    cuando: 'De fondo, en los tres niveles: el aire de la altura, sin motores.',
    segundos: 10,
    texto: 'Very soft high altitude air: a gentle, even breeze in the open sky, calm and airy, no engines, no aircraft, no gusts, steady and even, with no distinct events',
  },
  rafaga: {
    grupo: 'El cielo',
    nivel: 'medio',
    cuando: 'Cada ráfaga de viento, que corre a quien juega y curva las balas.',
    segundos: 2.2,
    texto: 'A strong gust of wind whooshing past and fading away',
  },

  tonel: {
    grupo: 'Todos los cazas',
    nivel: 'alto',
    cuando: 'Los toneles de Duck-One y Duky en las embestidas, y la barrena de Duky.',
    segundos: 1.2,
    texto: 'A fighter jet doing a fast barrel roll: a swirling whoosh of air and engine roar panning across',
  },
  impacto: {
    grupo: 'Todos los cazas',
    nivel: 'alto',
    cuando: 'Un misil que le pega a quien juega.',
    segundos: 0.8,
    texto: 'A small mid-air explosion pop with a crackle of debris',
  },
  alerta: {
    grupo: 'Todos los cazas',
    nivel: 'medio',
    cuando: 'El aviso antes de una embestida o de que el railgun dispare.',
    segundos: 0.8,
    textoSolo: true,
    texto: 'A fighter jet cockpit collision warning: two fast, urgent, high-pitched electronic beeps',
  },
  'se-va': { grupo: 'Todos los cazas', nivel: 'alto', dB: DUKY.dB, cuando: 'Al ganar, los cazas se van.', ruta: rutaDeSonido(10, 'retirada') },
  bengalas: {
    grupo: 'Todos los cazas',
    nivel: 'medio',
    variantes: 3,
    cuando: 'Las bengalas de Duke, y las de Duck-One cuando evade.',
    segundos: 1.5,
    texto: 'Starting right away: a fighter jet ejecting a salvo of decoy flares: a quick series of soft pneumatic thumps from the dispenser, then the bright flares burning with a fizzing hiss as they fall away, no explosion, no gunfire, real recording',
  },
  estalla: { grupo: 'Todos los cazas', cuando: 'Una bomba de racimo que revienta delante del caza.', ...COMUNES.estalla },

  'motor-duck-one': enLaPelea('Duck-One', {
    fondo: true,
    bucle: true,
    variantes: 2,
    influencia: 0.8,
    segundos: 8,
    texto: `${TOMCAT}, recorded from a chase plane flying alongside at the same speed: one long, steady jet roar at constant power and volume from start to end, jet engines only, no fly-by, no doppler, no swells, no fades, no events`,
    lejano: aUnKilometro('an F-14 Tomcat', 'a deep, throaty, constant jet drone with a faint metallic tone'),
  }),
  'pasada-duck-one': pasada(
    'Duck-One',
    pasadaDe(
      `A real recording of ${TOMCAT} doing a fast, low fly-by right past the camera: the roar builds from far away, peaks as it passes close with a sharp doppler drop, then thunders away into the distance; jet turbines only, never a propeller or piston engine`,
    ),
  ),
  ametralladora: canon('Duck-One', 'm61a1', { nivel: 'alto', cuando: 'Mientras dispara su M61A1 de 20 mm, 6.000 tiros por minuto, mal apuntado.' }),
  bomba: {
    grupo: 'Duck-One',
    nivel: 'medio',
    cuando: 'Cada bomba que suelta («Desde abajo»); Moby también las tira. Revienta con `impacto`, al llegar.',
    segundos: 1,
    texto: `Starting right away: a bomb released from a fighter jet's pylon: the heavy mechanical clunk of the ejector rack, then the rush of air as it drops away, no whistle, no explosion, real field recording, no music, no cartoon, no video game sound`,
  },
  torpe: {
    grupo: 'Duck-One',
    nivel: 'medio',
    cuando: 'Se le va el ala y da tirones de mandos.',
    segundos: 1.4,
    texto: 'A clumsy fighter jet wobbling in the air: a long soft groan of the airframe and an uneven surge of the engine rising and falling, smooth, no bangs, no clicks, no gunfire, no stutter',
  },
  rasante: {
    grupo: 'Duck-One',
    nivel: 'medio',
    bucle: true,
    cuando: 'Mientras huye a ras del mar («Huida»), salpicando.',
    segundos: 3,
    texto: 'Sea water spraying and hissing as a jet skims just above the waves, rushing wind',
  },

  'motor-moby': enLaPelea('Moby-Duck', COMUNES['motor-moby']),
  'pasada-moby': pasada(
    'Moby-Duck',
    pasadaDe(
      'A real recording of an A-10 Warthog doing a low fly-by right past the camera: its piercing high-pitched turbofan whistle grows as it approaches, a soft airy whooshing roar as it passes close with a gentle doppler drop, then the whine fades away behind it. Slow and smooth, jet turbines only, never a propeller or piston engine',
    ),
  ),
  // El BRRRT: 3.900 tiros por minuto, 65 por segundo. Llega a su cadencia en
  // medio segundo, y al soltar, los siete tubos siguen girando y frenan.
  'canon-gordo': canon('Moby-Duck', 'gau-8', { nivel: 'estruendo', cuando: 'Mientras dispara el GAU-8 de 30 mm, de siete tubos.' }),
  cohete: {
    grupo: 'Moby-Duck',
    nivel: 'alto',
    variantes: 3,
    cuando: 'Cada cohete sin guía de sus salvas.',
    segundos: 0.9,
    texto: `Starting right away: a single Hydra 70 unguided rocket fired from an A-10's rocket pod: a sharp ignition crack and a fierce hissing rocket motor roar rushing away, no explosion, real field recording, no music, no cartoon, no video game sound`,
  },

  'motor-duke': enLaPelea('Duke SkyDucker', COMUNES['motor-duke']),
  'pasada-duke': pasada(
    'Duke SkyDucker',
    pasadaDe(
      'A real recording of an F/A-18 Hornet doing a fast, low fly-by right past the camera: a sharp howling roar builds quickly, a harsh raspy blast as it passes close with a sharp doppler drop, then the roar rumbles away with a crackle. Jet turbines only, never a propeller or piston engine',
    ),
  ),
  destello: { grupo: 'Duke SkyDucker', cuando: 'Los destellos que lo rodean mientras posa.', ...COMUNES.destello },

  'motor-duky': enLaPelea('Duky', COMUNES['motor-duky']),
  'pasada-duky': pasada('Duky', COMUNES['pasada-duky']),
  'canon-f22': { grupo: 'Duky', cuando: 'Mientras disparan sus dos M61A2 de 20 mm (uno por ala) sus balas violeta.', ...COMUNES['canon-f22'] },
  misil: { grupo: 'Duky', cuando: 'Cada misil guiado que lanza.', ...COMUNES.misil },
  fijado: {
    grupo: 'Duky',
    nivel: 'medio',
    bucle: true,
    cuando: 'Mientras un misil te sigue (la mira roja).',
    segundos: 1.2,
    texto: 'A fighter jet missile lock-on warning tone, fast urgent beeping',
  },
  'rayo-carga': { grupo: 'Duky', cuando: 'El railgun, mientras se carga y apunta.', ...COMUNES['rayo-carga'] },
  rayo: { grupo: 'Duky', cuando: 'El railgun, al disparar: tiembla la pantalla.', ...COMUNES.rayo },

  golpe: {
    grupo: 'Quien juega',
    nivel: 'alto',
    cuando: 'Cada golpe: 6 PV, u 8 en el nivel 3.',
    segundos: 0.5,
    texto: 'A retro 8-bit video game hurt sound, a short harsh crunchy hit',
  },
  'golpe-fuerte': {
    grupo: 'Quien juega',
    nivel: 'fuerte',
    cuando: 'El rayo de Duky (15 PV), o un caza que te choca.',
    segundos: 0.8,
    texto: 'A heavy crunchy retro video game damage hit with a low boom',
  },
  // Las balas pasan a Mach 3: no silban, restallan, y antes de que llegue el
  // estampido del cañón.
  roce: { grupo: 'Quien juega', cuando: 'Una bala de 20 mm que pasa rozando sin dar.', ...COMUNES.roce },
  'chasquido-30': {
    grupo: 'Quien juega',
    nivel: 'medio',
    variantes: 4,
    cuando: 'Una bala de 30 mm de Moby que pasa rozando sin dar.',
    segundos: 0.5,
    texto: 'Starting right away: one heavy 30 mm cannon round passing very close by at supersonic speed: a loud, deep, violent snapping crack and a short heavy whoosh of displaced air, gone instantly. No impact, no ricochet, real recording',
  },
  pausa: {
    grupo: 'Quien juega',
    nivel: 'medio',
    cuando: 'Al pausar, o al levantar el dedo.',
    segundos: 0.6,
    texto: 'A retro 8-bit game pause sound, two short descending blips',
  },
  derrota: {
    grupo: 'Quien juega',
    nivel: 'alto',
    cuando: 'Al quedarse sin PV.',
    segundos: 2.5,
    texto: 'A short sad retro 8-bit video game over jingle, descending notes',
  },
  victoria: {
    grupo: 'Quien juega',
    nivel: 'alto',
    cuando: 'Al sobrevivir la última vista.',
    segundos: 2.5,
    texto: 'A short triumphant retro 8-bit video game victory jingle',
  },

  radio: {
    grupo: 'Las ventanas',
    nivel: 'medio',
    cuando: 'Cuando se abre el cuadro de comunicaciones o cambia quien habla.',
    segundos: 0.5,
    texto: 'A short military radio squelch click, the start of a radio transmission',
  },
  letra: {
    grupo: 'Las ventanas',
    nivel: 'susurro',
    cuando: 'Mientras se escribe el texto.',
    segundos: 0.5,
    texto: 'A tiny soft retro 8-bit text blip, a single short beep',
  },
  vista: {
    grupo: 'Las ventanas',
    nivel: 'medio',
    cuando: 'El rótulo de cada vista, al empezar el ataque.',
    segundos: 1,
    texto: 'A short retro 8-bit alert chime, two rising notes, ready to fight',
  },
  elegir: {
    grupo: 'Las ventanas',
    nivel: 'suave',
    cuando: 'Al moverse por un menú.',
    segundos: 0.5,
    texto: 'A tiny retro 8-bit menu cursor move blip',
  },
  aceptar: {
    grupo: 'Las ventanas',
    nivel: 'medio',
    cuando: 'Al elegir en un menú: «Jugar», «Reintentar», un final.',
    segundos: 0.6,
    texto: 'A short retro 8-bit menu confirm sound, a bright two-note select',
  },
}

// Los nuevos van primero los más necesarios, por si se acaban los créditos.
const ORDEN = ['pasada-duky', 'pasada-moby', 'pasada-duke', 'motor-duck-one', 'chasquido-30', 'rayo-carga', 'rayo', 'aire', 'roce', 'bengalas', 'estalla', 'torpe']
const posicion = (nombre) => (ORDEN.includes(nombre) ? ORDEN.indexOf(nombre) : -1)

if (import.meta.main)
  await escribir(
    Object.entries(SONIDOS)
      .sort(([a], [b]) => posicion(a) - posicion(b))
      .map(([nombre, sonido]) => ({ nombre, bucle: false, ...sonido, ruta: sonido.ruta ?? rutaDeSonidoDeCombate(nombre) })),
  )
