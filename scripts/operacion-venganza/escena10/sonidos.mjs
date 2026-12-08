// Los sonidos de la escena 10 (src/lib/operacion-venganza/escena10.js), toma
// por toma (../sonidos.mjs). Solo efectos: los diálogos van sin voz.
//
//   node --env-file=.env.local scripts/operacion-venganza/escena10/sonidos.mjs [nombre…]

import { DUKY, caminataDe, pasosDe, escribirSonidos, tramoDe } from '../sonidos.mjs'
import { TOMAS } from '../../../src/lib/operacion-venganza/escena10.js'

const EN_EL_AIRE = ['patrones', 'frente', 'lluvia', 'costado', 'secuencia', 'cola', 'cero', 'silencio', 'chillido', 'retirada', 'respira', 'vacio']
const EN_LA_TORRE = TOMAS.slice(EN_EL_AIRE.length).map((t) => t.id)
// Lo que se oye depende de dónde está la cámara: en la cabina, su cabina y
// sus cañones desde adentro; afuera, su motor y sus cañones desde donde se
// los ve: de frente (desde quien juega), de costado y desde atrás, lejos.
const AFUERA = ['frente', 'costado', 'cola', 'retirada']
const EN_CABINA = EN_EL_AIRE.filter((id) => !AFUERA.includes(id))

// Los dos M61A2 de Duky (rafagas.mjs), que se repiten mientras dispara.
const DE_DUKY = { nivel: 'alto', dB: 3, bucle: true, tramo: tramoDe('m61a2') }
const DESDE_LA_CABINA = { nombre: 'canon-f22-cabina', ...DE_DUKY }

const paso = pasosDe(10)
const caminata = caminataDe(10)

// Más cuadros de tomas.mjs: los misiles salen de a pares en el 6, 11, 16 y 21
// de `lluvia` y en el 1,1 y 4,4 de `costado` (DERROCHE), y las bombas en el
// 13 y 25, que revientan 0,45 s después. Duky se aprieta cada 3 cuadros en
// `chillido`, hasta que grita en su segunda línea (4,36 s); exhala desde el 3
// e inhala desde el 24 (respira), a duck-one se le cae el gorro en el 12 y
// sigue caminando en el 30 (RECOGE), y moby gira el sillón y cae en él en el
// 16 (SE_SIENTA).
export const SONIDOS = [
  { tomas: EN_CABINA, nombre: 'cabina-duky' },
  { toma: 'retirada', nombre: 'cielo' },
  // La pelea, con su música, hasta que duky se retira.
  { tomas: EN_EL_AIRE.slice(0, EN_EL_AIRE.indexOf('retirada') + 1), musica: 'ataque' },
  { tomas: ['frente', 'costado'], nombre: 'motor-duky' },
  { toma: 'cola', nombre: 'motor-duky', lejos: 0.5 },
  // Dispara sin parar de `patrones` a `cero`, donde el último tiro sale en el
  // cuadro 7 (rafaga, hasta: 0.3, en tomas.mjs): sus dos M61A2, armados a su
  // cadencia (rafagas.mjs), oídos desde su cabina, de frente (las balas
  // restallan antes de que llegue el estampido) y de costado.
  { tomas: ['patrones', 'lluvia', 'secuencia'], ...DESDE_LA_CABINA },
  { toma: 'cero', ...DESDE_LA_CABINA, hasta: 7.5 },
  { toma: 'frente', nombre: 'canon-f22-de-frente', ...DE_DUKY },
  { toma: 'costado', nombre: 'canon-f22' },
  { toma: 'cola', nombre: 'canon-f22', lejos: 0.4 },
  { toma: 'lluvia', nombre: 'misil', cuadros: [6, 11, 16, 21] },
  { toma: 'costado', nombre: 'misil', cuadros: [1.1, 4.4] },
  // Las bombas que revientan, 0,45 s después de salir en el 13 y el 25.
  { toma: 'lluvia', nombre: 'estalla', cuadros: [17.5, 29.5] },
  // Al cortar a las tomas de afuera (tomas.mjs), el caza pasa rugiendo: a
  // ras del mar en `lluvia`, contra el sol en `secuencia`, de canto en `cola`.
  { toma: 'lluvia', nombre: 'pasada-duky', cuadros: [20] },
  { toma: 'secuencia', nombre: 'pasada-duky', cuadros: [13.5] },
  { toma: 'cola', nombre: 'pasada-duky', cuadros: [15] },
  // Sin munición deja de disparar de golpe: los tubos frenan, el gatillo no
  // hace nada y la compuerta se cierra. Sin vainas: vuelven al tambor.
  {
    toma: 'cero',
    nombre: 'canon-vacio',
    nivel: 'alto',
    cuadro: 7.5,
    segundos: 4.5,
    texto:
      'Starting right away, inside a fighter jet cockpit: the 20 mm cannon runs out of ammunition, the firing stops at once and the empty barrels whir down to a stop, the trigger clicks again and again with nothing happening, a hydraulic gun door whines shut, and one low warning beep',
  },
  // Se descontrola: se aprieta de golpe y se vuelve a inflar, una y otra vez,
  // en cada apretón (chilla, en tomas.mjs), con versiones que se turnan.
  // Después, su grito de guerra.
  {
    toma: 'chillido',
    nombre: 'aprieta',
    nivel: 'alto',
    cuadros: [1.5, 4.5, 7.5, 10.5, 13.5, 16.5, 19.5, 22.5],
    hasta: 43.6,
    segundos: 0.5,
    variantes: 4,
    texto: 'Starting right away: an angry rubber duck toy squeezed hard and fast, one sharp squeaky honk of air rushing out, then a quick whistle as it sucks the air back in',
  },
  {
    toma: 'chillido',
    nombre: 'grito-de-guerra',
    nivel: 'fuerte',
    cuadro: 43.6,
    segundos: 3,
    texto: 'A rubber squeaky toy squeezed hard and held: one long, loud, shrill squeal of rubber and rushing air, then the air runs out with a sputter, a toy, not a person',
  },
  {
    toma: 'retirada',
    nivel: 'fuerte',
    ...DUKY,
    texto: 'An F-22 Raptor banks hard and accelerates away from the camera in full afterburner: a deep, tearing, crackling roar ripping the air, falling in pitch as it goes and rolling away into the distance like thunder, real recording',
  },
  {
    toma: 'respira',
    nombre: 'exhala',
    nivel: 'medio',
    cuadro: 3,
    segundos: 2,
    texto: 'A rubber duck toy slowly deflates with a long, soft, relieved squeaky sigh of escaping air',
  },
  { toma: 'respira', nombre: 'inhala', nivel: 'medio', cuadro: 24, segundos: 1.8, texto: 'A rubber duck toy slowly reinflates with a gentle rising squeak, calm and steady' },
  { tomas: EN_LA_TORRE, nombre: 'sala-de-mando' },
  {
    tomas: EN_LA_TORRE,
    nombre: 'estatica',
    nivel: 'susurro',
    bucle: true,
    fondo: true,
    segundos: 8,
    texto: 'Soft white noise static hissing from several monitors in a room',
  },
  paso('gorro', 'duckOne', 'paso-duck-one'),
  { ...caminata('gorro', 'duckOne'), nombre: 'medallas' },
  { toma: 'gorro', nivel: 'suave', cuadro: 12, segundos: 0.6, texto: 'A soft cloth military cap falls to the floor with a muffled light flop, no clatter' },
  paso('circulos', 'duke', 'paso-duke'),
  paso('lagrimas', 'moby', 'paso-moby'),
  paso('lagrimas', 'duke', 'paso-duke'),
  paso('sala', 'duke', 'paso-duke'),
  { toma: 'lagrimas', nombre: 'silla-gira' },
  {
    toma: 'lagrimas',
    nombre: 'cae-en-el-sillon',
    nivel: 'fuerte',
    cuadros: [16],
    segundos: 1.5,
    texto: 'Starting right away: a big heavy man drops hard and fast into a leather office chair, a loud thump of the cushion and the chair frame creaking and cracking loudly under his weight',
  },
]

if (import.meta.main) await escribirSonidos(10, TOMAS, SONIDOS)
