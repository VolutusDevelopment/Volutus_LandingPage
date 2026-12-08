// Los sonidos de la escena 9 (src/lib/operacion-venganza/escena9.js), toma por
// toma (../sonidos.mjs). Solo efectos: los diálogos van sin voz.
//
//   node --env-file=.env.local scripts/operacion-venganza/escena9/sonidos.mjs [nombre…]

import { pasosDe, escribirSonidos } from '../sonidos.mjs'
import { TOMAS } from '../../../src/lib/operacion-venganza/escena9.js'

// Una ráfaga corta de los dos M61A2 de Duky (rafagas.mjs), con su capa lejana.
const RAFAGA = { nombre: 'canon-f22-corta', nivel: 'alto', dB: 3, lejano: true }
const EN_LA_SALA = ['monitores', 'pasando', 'metodologia', 'futuro', 'antes', 'mira', 'reflejo', 'nomegusta']

const paso = pasosDe(9)

export const SONIDOS = [
  { tomas: EN_LA_SALA, nombre: 'sala-de-mando' },
  {
    tomas: ['monitores', 'mira'],
    nombre: 'combate-en-pantalla',
    nivel: 'suave',
    bucle: true,
    fondo: true,
    texto: 'A real aerial dogfight heard through a small monitor speaker across a room: muffled jet engine roars, short cannon bursts, a missile launch whoosh and distant explosions, tinny and far, no music',
  },
  // La pelea en la pantalla corta entre cámaras (CABINAS en tomas.mjs): de
  // fondo, el motor del F-22, y en cada corte lo que se ve, con las armas de
  // verdad. En `ataca`, cada toma dura 6 cuadros: la cabina disparando, desde
  // quien juega (las balas le pasan cerca), los misiles, la bomba que revienta
  // a los 0,45 s, el railgun, que dispara a los 0,4 s, y a ras del mar. Cada
  // vez que dispara, una ráfaga corta de sus dos cañones (rafagas.mjs); desde
  // quien juega, las balas restallan antes de que llegue el estampido.
  { tomas: ['vuela', 'ataca', 'esquiva'], nombre: 'motor-duky' },
  { toma: 'ataca', ...RAFAGA, cuadros: [0], lejos: 0.2 },
  { toma: 'ataca', nombre: 'roce', cuadros: [6, 6.5, 7, 8.5, 9] },
  { toma: 'ataca', ...RAFAGA, cuadros: [7.5], lejos: 0.4 },
  { toma: 'ataca', ...RAFAGA, cuadros: [31] },
  { toma: 'ataca', nombre: 'misil', cuadros: [12.7] },
  { toma: 'ataca', nombre: 'estalla', cuadros: [21] },
  { toma: 'ataca', nombre: 'rayo-carga', cuadros: [24] },
  { toma: 'ataca', nombre: 'rayo', cuadros: [26.7] },
  { toma: 'ataca', nombre: 'pasada-duky', cuadros: [30] },
  // En `vuela`, las tomas de afuera (desde el 6 y el 18) pasan rugiendo.
  { toma: 'vuela', nombre: 'pasada-duky', cuadros: [6, 18] },
  // Feliz, duky rebota en el asiento y se mece de lado a lado: cuatro veces
  // por tira (dukyFeliz en tomas.mjs), y chilla un poco en cada una.
  ...[
    ['vuela', [0, 6, 12, 18]],
    ['ataca', [0, 9, 18, 27]],
    ['esquiva', [0, 6, 12, 18]],
  ].map(([toma, cuadros]) => ({
    toma,
    nombre: 'rebote',
    nivel: 'susurro',
    cuadros,
    segundos: 0.5,
    texto: 'Starting right away: a rubber duck toy bounces once on a padded seat, one small soft squeak of rubber',
  })),
  // Quien juega se le viene encima y duky da un tonel completo del 7 al 19.
  {
    toma: 'esquiva',
    nivel: 'alto',
    cuadro: 5,
    segundos: 3.5,
    entra: 0.2,
    texto:
      'Inside the cockpit of an F-22 Raptor in flight: the pilot snaps the jet into a fast full aileron roll, the deep rumble of the two F119 engines surging, the wind roar over the canopy rising and swirling around, the airframe creaking under the load, then leveling out smoothly',
  },
  paso('reflejo', 'moby', 'paso-moby'),
  { toma: 'reflejo', nombre: 'apagado', nivel: 'suave', texto: 'A CRT monitor switching off with a soft electric pop and a fading whine' },
]

if (import.meta.main) await escribirSonidos(9, TOMAS, SONIDOS)
