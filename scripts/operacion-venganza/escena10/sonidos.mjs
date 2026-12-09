// Los sonidos de la escena 10 (src/lib/operacion-venganza/escena10.js), toma
// por toma (../sonidos.mjs). Solo efectos: los diálogos van sin voz.
//
//   node --env-file=.env.local scripts/operacion-venganza/escena10/sonidos.mjs [nombre…]

import { DUKY, caminataDe, pasosDe, escribirSonidos, tramoDe } from '../sonidos.mjs'
import { cuadrosDe } from '../../../src/lib/operacion-venganza/escena1.js'
import { TOMAS } from '../../../src/lib/operacion-venganza/escena10.js'
import { COLA, LLUVIA, REVIENTA, SUELTA, ULTIMO } from './tomas.mjs'

const EN_EL_AIRE = ['patrones', 'lluvia', 'secuencia', 'cola', 'cero', 'silencio', 'chillido', 'retirada', 'respira', 'vacio']
const EN_LA_TORRE = TOMAS.slice(EN_EL_AIRE.length).map((t) => t.id)
// Lo que se oye depende de dónde está la cámara: en la cabina, su cabina y
// sus cañones desde adentro; detrás del caza, su motor y sus cañones desde
// afuera, más lejos con el teleobjetivo de `cola`.
const AFUERA = ['lluvia', 'cola', 'retirada']
const EN_CABINA = EN_EL_AIRE.filter((id) => !AFUERA.includes(id))

// Los dos M61A2 de Duky (rafagas.mjs), que se repiten mientras dispara.
const DESDE_LA_CABINA = { nombre: 'canon-f22-cabina', nivel: 'alto', dB: 3, bucle: true, tramo: tramoDe('m61a2') }

const paso = pasosDe(10)
const caminata = caminataDe(10)

// Los cuadros salen de lo que pasa en tomas.mjs, en segundos desde el
// comienzo de la toma: cada par de misiles se enciende al terminar de caer de
// su riel (SUELTA) y cada bomba revienta REVIENTA s después de salir.
const toma = (id) => TOMAS.find((t) => t.id === id)
const centesima = (x) => Math.round(x * 100) / 100
const enSegundos = (id, s) => centesima(s / (toma(id).ms / 1000))
const encendidos = (id, { salvas }) => salvas.map((sale) => enSegundos(id, sale + SUELTA))
const revientan = (id, { racimos }) => racimos.map((sale) => enSegundos(id, sale + REVIENTA))
const ULTIMO_TIRO = centesima(ULTIMO * cuadrosDe(toma('cero')))

// Más cuadros de tomas.mjs: a duck-one se le cae el gorro en el 12 y sigue
// caminando en el 30 (RECOGE), y moby gira el sillón y cae en él en el 16
// (SE_SIENTA).
export const SONIDOS = [
  { tomas: EN_CABINA, nombre: 'cabina-duky' },
  { toma: 'retirada', nombre: 'cielo' },
  // La pelea, con su música, hasta que duky se retira.
  { tomas: EN_EL_AIRE.slice(0, EN_EL_AIRE.indexOf('retirada') + 1), musica: 'ataque' },
  { toma: 'lluvia', nombre: 'motor-duky', fuente: 'duky', lejos: 0.15 },
  { toma: 'cola', nombre: 'motor-duky', fuente: 'duky', lejos: 0.4 },
  // Dispara sin parar de `patrones` a `cero`, donde sale el último tiro
  // (ULTIMO): sus dos M61A2, armados a su cadencia (rafagas.mjs), oídos desde
  // su cabina o desde detrás del caza.
  { tomas: ['patrones', 'secuencia'], ...DESDE_LA_CABINA },
  { toma: 'cero', ...DESDE_LA_CABINA, hasta: ULTIMO_TIRO },
  { toma: 'lluvia', nombre: 'canon-f22', fuente: 'duky', lejos: 0.15 },
  { toma: 'cola', nombre: 'canon-f22', fuente: 'duky', lejos: 0.4 },
  { toma: 'lluvia', nombre: 'misil', fuente: 'duky', cuadros: encendidos('lluvia', LLUVIA) },
  { toma: 'cola', nombre: 'misil', fuente: 'duky', cuadros: encendidos('cola', COLA), lejos: 0.4 },
  { toma: 'lluvia', nombre: 'estalla', cuadros: revientan('lluvia', LLUVIA), lejos: 0.5 },
  // Sin munición deja de disparar de golpe: los tubos frenan, el gatillo no
  // hace nada y la compuerta se cierra. Sin vainas: vuelven al tambor.
  {
    toma: 'cero',
    nombre: 'canon-vacio',
    nivel: 'alto',
    cuadro: ULTIMO_TIRO,
    segundos: 4.5,
    texto:
      'Starting right away, inside a fighter jet cockpit: the 20 mm cannon runs out of ammunition, the firing stops at once and the empty barrels whir down to a stop, the trigger clicks again and again with nothing happening, a hydraulic gun door whines shut, and one low warning beep',
  },
  // Se descontrola: chilla con cada apretón y con su grito de guerra, como
  // se aprieta en tomas.mjs (hule.mjs).
  { toma: 'chillido', nombre: 'hule-chillido', nivel: 'fuerte' },
  {
    toma: 'retirada',
    fuente: 'duky',
    nivel: 'fuerte',
    ...DUKY,
    texto: 'An F-22 Raptor banks hard and accelerates away from the camera in full afterburner: a deep, tearing roar ripping the air, falling in pitch as it goes and rolling away into the distance like thunder, real recording',
  },
  // Exhala y después inhala, como se desinfla y se infla en tomas.mjs.
  { toma: 'respira', nombre: 'hule-respira', nivel: 'medio' },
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
