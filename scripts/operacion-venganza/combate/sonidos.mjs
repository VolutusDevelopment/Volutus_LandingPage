// Los sonidos de los niveles
// (src/comportamiento/operacion-venganza/combate.js): todo lo que pasa en la
// pelea, por quién lo hace, con `cuando` suena y su `nivel` (../sonidos.mjs).
// El cielo y los motores son el fondo y se repiten; lo demás son efectos. Los
// que traen `ruta` son de las escenas: un caza que pasa o se va suena igual en
// las dos partes del juego.
//
//   node --env-file=.env.local scripts/operacion-venganza/combate/sonidos.mjs [nombre…]

import { COMUNES, escribir, pasadaDe, rutaDeSonido, rutaDeSonidoDeCombate } from '../sonidos.mjs'

// Cada caza suena como el de verdad: su motor, en hasta tres versiones que se
// turnan (el juego le cambia el volumen, el filtro y el tono según dónde va), y su
// pasada junto a la cámara (`pasadaDe`, en ../sonidos.mjs). El motor tiene
// que ser parejo de principio a fin: lo que sube y baja lo pone el juego, y
// uno que crece solo suena como una pasada que no se ve. Se pide con más
// `influencia` (cuánto se apega al texto): con la de siempre, ElevenLabs lo
// entregaba como una pasada, y aun así no siempre sale parejo: Duck-One
// tiene dos versiones y Duky una, las que salieron parejas en tres rondas.
// Cada caza suena igual en su motor y en su pasada, y su texto entra entero
// en los 450 caracteres de ElevenLabs.
const TOMCAT = 'an F-14 Tomcat with its two TF30 turbofans: a deep, throaty roar with a metallic howl'
const WARTHOG = "an A-10 Warthog with its two TF34 turbofans: a heavy roar with the Warthog's famous high-pitched whistle"
const HORNET = 'an F/A-18 Hornet with its two F404 turbofans: a sharp, smooth roar with a clean turbine whine'
const RAPTOR = 'an F-22 Raptor with its two F119 engines: a deep, powerful jet roar'
const motor = (grupo, caza, variantes = 3) => ({
  grupo,
  nivel: 'medio',
  fondo: true,
  bucle: true,
  variantes,
  influencia: 0.8,
  cuando: 'Su motor, mientras está en la vista: más fuerte cerca, más agudo al acercarse.',
  segundos: 8,
  texto: `${caza}, recorded from a chase plane flying alongside at the same speed: one long, steady jet roar at constant power and volume from start to end, jet engines only, no fly-by, no doppler, no swells, no fades, no events`,
})
const pasada = (grupo, sonido) => ({ grupo, cuando: 'Cada pasada junto a la cámara, en la portada y en la pelea.', ...sonido })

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
  'se-va': { grupo: 'Todos los cazas', nivel: 'alto', cuando: 'Al ganar, los cazas se van.', ruta: rutaDeSonido(10, 'retirada') },
  bengalas: {
    grupo: 'Todos los cazas',
    nivel: 'medio',
    variantes: 3,
    cuando: 'Las bengalas de Duke, y las de Duck-One cuando evade.',
    segundos: 1.5,
    texto: 'Starting right away: a fighter jet ejecting a salvo of decoy flares: a quick series of soft pneumatic thumps from the dispenser, then the bright flares burning with a fizzing hiss as they fall away, no explosion, no gunfire, real recording',
  },
  estalla: { grupo: 'Todos los cazas', cuando: 'Una bomba de racimo que revienta delante del caza.', ...COMUNES.estalla },

  'motor-duck-one': motor('Duck-One', TOMCAT, 2),
  'pasada-duck-one': pasada('Duck-One', pasadaDe(TOMCAT)),
  ametralladora: {
    grupo: 'Duck-One',
    nivel: 'alto',
    variantes: 4,
    cuando: 'Cada ráfaga, mal apuntada.',
    segundos: 0.6,
    texto: `Starting right away: one short burst from an F-14 Tomcat's M61 Vulcan 20 mm rotary cannon, heard from outside the jet: a ripping, buzzing roar of about a third of a second, then silence, real field recording, no music, no cartoon, no video game sound`,
  },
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

  'motor-moby': motor('Moby-Duck', WARTHOG),
  'pasada-moby': pasada('Moby-Duck', pasadaDe(WARTHOG)),
  // Suena en bucle mientras dispara: su `tramo`, sin la subida del comienzo.
  // Una ráfaga larga y pareja, que se repite en su `tramo` mientras dispara:
  // 30 vueltas del traqueteo del BRRRT, para que no se note la unión.
  'canon-gordo': {
    grupo: 'Moby-Duck',
    nivel: 'estruendo',
    cuando: 'Mientras dispara el cañón de siete tubos, y nada más.',
    segundos: 4,
    influencia: 0.7,
    tramo: [0.15, 1.73],
    texto: "An A-10 Warthog's GAU-8 Avenger 30 mm Gatling cannon firing one long, sustained burst, heard from outside nearby: the iconic deep tearing BRRRRRRT buzzsaw roar at full volume from the very first instant to the very last, constant and unbroken for four seconds, no pause, no fade, real field recording",
  },
  'canon-enfria': {
    grupo: 'Moby-Duck',
    nivel: 'alto',
    cuando: 'Al soltar el gatillo: el cañón deja de girar.',
    segundos: 1.6,
    texto: "Starting right away: an A-10 Warthog's GAU-8 cannon right after a burst: its seven barrels keep spinning and wind down with a fading hydraulic whir and a metallic clatter, the echo of the burst rolling away, real recording",
  },
  cohete: {
    grupo: 'Moby-Duck',
    nivel: 'alto',
    variantes: 3,
    cuando: 'Cada cohete sin guía de sus salvas.',
    segundos: 0.9,
    texto: `Starting right away: a single Hydra 70 unguided rocket fired from an A-10's rocket pod: a sharp ignition crack and a fierce hissing rocket motor roar rushing away, no explosion, real field recording, no music, no cartoon, no video game sound`,
  },

  'motor-duke': motor('Duke SkyDucker', HORNET),
  'pasada-duke': pasada('Duke SkyDucker', pasadaDe('an F/A-18 Hornet with its two F404 turbofans in afterburner: a loud, powerful, sharp roar with a clean turbine whine')),
  destello: { grupo: 'Duke SkyDucker', cuando: 'Los destellos que lo rodean mientras posa.', ...COMUNES.destello },

  'motor-duky': motor('Duky', RAPTOR, 1),
  'pasada-duky': pasada('Duky', COMUNES['pasada-duky']),
  'canon-f22': { grupo: 'Duky', cuando: 'Cada ráfaga de sus balas violeta.', ...COMUNES['canon-f22'] },
  anillo: {
    grupo: 'Todos los cazas',
    nivel: 'alto',
    cuando: 'Los anillos de balas: seis o más a la vez.',
    segundos: 1,
    texto: `Starting right away: a one-second burst from a fighter jet's M61A2 Vulcan 20 mm rotary cannon swept across the sky: one continuous ripping roar that stops abruptly, real field recording, no music, no cartoon, no video game sound`,
  },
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
  roce: { grupo: 'Quien juega', cuando: 'Un tiro desde el fondo que pasa cerca sin dar.', ...COMUNES.roce },
  zumbido: {
    grupo: 'Quien juega',
    nivel: 'medio',
    variantes: 4,
    cuando: 'Una bala que pasa rozando sin dar.',
    segundos: 0.5,
    texto: 'A single bullet whizzing very close past the ear: a sharp, fast zip, gone instantly',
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
const ORDEN = ['pasada-duky', 'pasada-moby', 'pasada-duke', 'pasada-duck-one', 'canon-gordo', 'canon-enfria', 'rayo-carga', 'rayo', 'canon-f22', 'aire', 'roce', 'bengalas', 'estalla', 'torpe']
const posicion = (nombre) => (ORDEN.includes(nombre) ? ORDEN.indexOf(nombre) : -1)

if (import.meta.main)
  await escribir(
    Object.entries(SONIDOS)
      .sort(([a], [b]) => posicion(a) - posicion(b))
      .map(([nombre, sonido]) => ({ nombre, bucle: false, ...sonido, ruta: sonido.ruta ?? rutaDeSonidoDeCombate(nombre) })),
  )
