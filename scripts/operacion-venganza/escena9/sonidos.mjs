// Los sonidos de la escena 9 (src/lib/operacion-venganza/escena9.js), toma por
// toma (../sonidos.mjs). Solo efectos: los diálogos van sin voz.
//
//   node --env-file=.env.local scripts/operacion-venganza/escena9/sonidos.mjs [nombre…]

import { pasosDe, escribirSonidos } from '../sonidos.mjs'
import { cuadrosDe } from '../../../src/lib/operacion-venganza/escena1.js'
import { TOMAS } from '../../../src/lib/operacion-venganza/escena9.js'
import { CARGA, CORTE, DISPARA, SALEN, SUELTA, TONEL } from './tomas.mjs'

const EN_LA_SALA = ['monitores', 'pasando', 'metodologia', 'futuro', 'antes', 'mira', 'reflejo', 'nomegusta']

const paso = pasosDe(9)

// Los cuadros salen de lo que pasa en tomas.mjs: en `u` de la tira, o en
// segundos desde el comienzo de la toma, a la centésima de cuadro.
const toma = (id) => TOMAS.find((t) => t.id === id)
const centesima = (x) => Math.round(x * 100) / 100
const enU = (id, u) => centesima(u * cuadrosDe(toma(id)))
const enSegundos = (id, s) => centesima(s / (toma(id).ms / 1000))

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
  // La pelea en la pantalla (tomas.mjs), en tres planos: el motor del F-22 de
  // fondo, que sigue sin corte de `vuela` a `ataca`, como la imagen, y lo que
  // se ve, cuando se ve.
  { tomas: ['vuela', 'ataca', 'esquiva'], nombre: 'motor-duky', fuente: 'duky', lejos: 0.15 },
  // En `ataca`, los misiles se encienden al terminar de caer de su riel: el
  // derecho, del otro lado, más lejos. Después, el railgun se carga lo que
  // dura `rayo-carga` y dispara.
  { toma: 'ataca', nombre: 'misil', fuente: 'duky', cuadro: enSegundos('ataca', SALEN[0] + SUELTA), lejos: 0.3 },
  { toma: 'ataca', nombre: 'misil', fuente: 'duky', cuadro: enSegundos('ataca', SALEN[1] + SUELTA) },
  { toma: 'ataca', nombre: 'rayo-carga', fuente: 'duky', cuadro: enU('ataca', CORTE) + enSegundos('ataca', DISPARA - CARGA) },
  { toma: 'ataca', nombre: 'rayo', fuente: 'duky', cuadro: enU('ataca', CORTE) + enSegundos('ataca', DISPARA) },
  // El tonel, desde afuera: el aire sobre las alas sube y baja.
  { toma: 'esquiva', nombre: 'alabeo', fuente: 'duky', cuadro: enU('esquiva', TONEL[0]) },
  paso('reflejo', 'moby', 'paso-moby'),
  { toma: 'reflejo', nombre: 'apagado', nivel: 'suave', texto: 'A CRT monitor switching off with a soft electric pop and a fading whine' },
]

if (import.meta.main) await escribirSonidos(9, TOMAS, SONIDOS)
