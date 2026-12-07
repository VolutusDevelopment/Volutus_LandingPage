// Los sonidos del atardecer de /nosotros (src/comportamiento/parvada.js y
// flota.js), con los mismos campos que los del combate (../sonidos.mjs): el
// pato cazado grita, cae gritando y se zambulle lejos, y cuando cae el último
// llega el portaaviones con su escolta. Cada pato suena distinto: muchas
// versiones de cada grito, y quien los toca les cambia el tono.
//
//   node --env-file=.env.local scripts/operacion-venganza/nosotros/sonidos.mjs [nombre…]

import { COMUNES, escribir } from '../sonidos.mjs'

export const rutaDeSonidoDeNosotros = (nombre) => (COMUNES[nombre] ? `/operacion-venganza/sonidos/${nombre}.mp3` : `/sonidos/nosotros/${nombre}.mp3`)

export const SONIDOS = {
  cuac: {
    nivel: 'alto',
    variantes: 8,
    cuando: 'Al cazarlo: el pato grita.',
    segundos: 0.7,
    texto: 'Starting right away: one loud, startled cartoon duck QUACK, a single sharp panicked squawk, close',
  },
  wuaa: {
    nivel: 'medio',
    variantes: 8,
    cuando: 'Cuando empieza a caer: grita mientras cae.',
    segundos: 2,
    texto: 'A cartoon duck falling from the sky: one long, descending, panicked squawking wail that fades away as it drops',
  },
  chapuzon: {
    nivel: 'suave',
    variantes: 3,
    cuando: 'Cuando llega al mar, lejos.',
    segundos: 1,
    texto: 'A small bird plunging into the sea far away: a short soft splash',
  },
  flota: {
    nivel: 'medio',
    fondo: true,
    bucle: true,
    cuando: 'Mientras llega la flota.',
    segundos: 10,
    texto: 'Several huge warships approaching slowly across the open sea at sunset: a deep throbbing engine rumble, bow waves and churning wakes, steady and even, with no distinct events',
  },
  mar: { cuando: 'El mar del atardecer, mientras llega la flota.', ...COMUNES.mar },
  bocina: { cuando: 'Cuando la flota asoma en el horizonte.', ...COMUNES.bocina },
}

if (import.meta.main) await escribir(Object.entries(SONIDOS).map(([nombre, sonido]) => ({ nombre, ...sonido, ruta: rutaDeSonidoDeNosotros(nombre) })))
