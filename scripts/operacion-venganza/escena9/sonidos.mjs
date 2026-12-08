// Los sonidos de la escena 9 (src/lib/operacion-venganza/escena9.js), toma por
// toma (../sonidos.mjs). Solo efectos: los diálogos van sin voz.
//
//   node --env-file=.env.local scripts/operacion-venganza/escena9/sonidos.mjs [nombre…]

import { CAZAS, pasosDe, escribirSonidos } from '../sonidos.mjs'
import { TOMAS } from '../../../src/lib/operacion-venganza/escena9.js'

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
  // a los 0,45 s, el railgun, que dispara a los 0,4 s, y a ras del mar.
  { tomas: ['vuela', 'ataca', 'esquiva'], nombre: 'motor-f22' },
  { toma: 'ataca', nombre: 'canon-f22', cuadros: [0, 1.5, 3, 4.5, 31, 33, 35] },
  { toma: 'ataca', nombre: 'canon-f22', cuadros: [6, 8, 10], lejos: 0.4 },
  { toma: 'ataca', nombre: 'roce', cuadros: [7.5, 9.5, 11] },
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
    texto: `Inside the cockpit of ${CAZAS.f22} in flight: the pilot snaps the jet into a fast full aileron roll, the engines surging, the wind roar over the canopy rising and swirling around, the airframe creaking under the load, then leveling out smoothly`,
  },
  paso('reflejo', 'moby', 'paso-moby'),
  { toma: 'reflejo', nombre: 'apagado', nivel: 'suave', texto: 'A CRT monitor switching off with a soft electric pop and a fading whine' },
]

if (import.meta.main) await escribirSonidos(9, TOMAS, SONIDOS)
