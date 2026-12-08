// Las ráfagas de los cañones rotativos, armadas tiro a tiro a su cadencia de
// verdad (CANONES en sonidos.mjs). ElevenLabs no la respeta, y es lo que hace
// que un GAU-8 suene a BRRRT (65 tiros por segundo) y un M61 a sierra (100).
// ElevenLabs hace las partes (PARTES: un tiro oído desde cada lugar, los
// tubos que frenan, la compuerta del F-22), que viven en rafagas/, y aquí se
// ponen en su lugar:
//
// - Los tubos aceleran de cero a su cadencia en `arranca` s: los tiros salen
//   cada vez más seguidos, y después parejos.
// - Cada tiro es una versión al azar de su parte, un poco más fuerte o más
//   suave y apenas corrido, como los de verdad, empezando en su golpe. El
//   azar tiene semilla: se arma siempre igual.
// - Lo parejo repite los mismos tiros cada VUELTA s, así que el tramo que el
//   juego repite (`tramoDe`) cierra sin corte. La capa lejana sale con los
//   mismos tiempos que la cercana: el juego las cruza tiro a tiro.
//
// Cada cañón sale `sostenida`: arranca, repite su tramo mientras dispara y,
// después del tramo, lo que queda al soltar (las colas de los últimos tiros,
// los tubos que frenan y la compuerta que se cierra), que el juego toca desde
// ahí con la misma ganancia. Y `corta`, una ráfaga entera, para las escenas.
// De lejos no se oyen los tubos ni la compuerta: solo los tiros y su eco.
//
//   node --env-file=.env.local scripts/operacion-venganza/rafagas.mjs
//
// Con SALIDA=<carpeta>, las deja ahí en vez de en public, para oírlas antes.

import { fileURLToPath } from 'node:url'
import { MUESTRAS, azarCon, guardar, leer, picoDe } from './pcm.mjs'
import { CANONES, VUELTA, escribir, lejanaDe, rutaDeSonido, rutaDeSonidoDeCombate, tramoDe, variantesDe } from './sonidos.mjs'

const PUBLICO = fileURLToPath(new URL('../../public', import.meta.url))
const SALIDA = process.env.SALIDA ?? PUBLICO
const PARTES_EN = fileURLToPath(new URL('./rafagas', import.meta.url))

const UN_TIRO = 'then silence. Only one shot, real field recording'
const parte = (variantes, segundos, texto) => ({ variantes, segundos, texto: `Starting right away: ${texto}` })
export const PARTES = {
  'tiro-30-cerca': parte(4, 0.5, `one single shot of a 30 mm aircraft autocannon heard outdoors at close range: one deep, violent, explosive muzzle blast with a heavy concussive thump, ${UN_TIRO}`),
  'tiro-30-lejos': parte(4, 1.5, `one single shot of a 30 mm cannon heard from about a kilometer away across the open sea: one deep, dull, booming thud with a rolling echo, ${UN_TIRO}`),
  'tiro-20-cerca': parte(4, 0.5, `one single shot of a 20 mm aircraft cannon heard outdoors at close range: one sharp, hard, cracking muzzle blast, ${UN_TIRO}`),
  'tiro-20-lejos': parte(4, 1.5, `one single shot of a 20 mm cannon heard from about a kilometer away across the open sea: one dull, distant boom with a short rolling echo, ${UN_TIRO}`),
  'tiro-20-cabina': parte(4, 0.5, 'one single shot of a 20 mm cannon built into a fighter jet, heard from inside the closed cockpit: one muffled, heavy thump felt through the airframe with a short metallic rattle, then silence. Only one shot, real recording'),
  'frena-gau8': parte(1, 1.5, 'right after a burst, the seven barrels of a huge 30 mm Gatling cannon keep spinning with no shots and wind down: a heavy hydraulic motor whir falling in pitch and a fast mechanical clatter slowing to a stop. No gunfire, real recording'),
  'frena-m61': parte(1, 1.2, 'right after a burst, the six barrels of a 20 mm Gatling aircraft cannon keep spinning with no shots and wind down: a high hydraulic whir falling in pitch and a light mechanical rattle slowing to a stop in half a second. No gunfire, real recording'),
  'compuerta-abre': parte(1, 0.5, 'a small hydraulic gun port door on a fighter jet snaps open in an instant: one quick sharp hydraulic hiss and a hard metallic clack, then silence. No gunfire, real recording'),
  'compuerta-cierra': parte(1, 2.5, 'a small hydraulic gun port door on a fighter jet slowly closes: a steady hydraulic whine for two seconds and a solid metallic clunk as it locks, then silence. No gunfire, real recording'),
}

// Desde dónde se oye cada tiro: su parte, cuánto suena antes de que lo tape
// el que sigue (`corte`, s), en cuánto se apaga su estampido (`decae`, s: de
// cerca, el de un tiro de verdad dura unos milisegundos; de lejos queda el
// eco entero) y si se oyen los tubos y la compuerta. De frente, desde quien
// recibe los tiros, las balas restallan al pasar (el `roce` de las escenas)
// y el estampido del cañón llega `RETRASO` s después.
const LUGARES = {
  cerca: { parte: 'cerca', corte: 0.14, decae: { 'tiro-30': 0.025, 'tiro-20': 0.012 }, mecanica: true },
  lejos: { parte: 'lejos', corte: 0.9 },
  cabina: { parte: 'cabina', corte: 0.12, decae: { 'tiro-20': 0.015 }, mecanica: true },
  frente: { parte: 'cerca', corte: 0.14, decae: { 'tiro-20': 0.012 }, chasquidos: true },
}
const RETRASO = 0.3
// El azar de cada tubo sale de esta semilla. El segundo tubo de un cañón
// doble sale corrido DESFASE s; la compuerta del
// F-22 se abre estos s antes del primer tiro, y se cierra estos s después de
// soltar el gatillo.
const SEMILLA = 7
const DESFASE = 0.012
const ABRE = 0.04
const CIERRA = 0.35
// Lo que dura lo parejo de una ráfaga corta, y lo que suena después de soltar,
// en s.
const CORTA = 0.25
const DESPUES = 3

// Lo que se arma: cada sonido, de qué cañón, desde dónde y cómo, con su capa
// lejana (`lejana`), que va junto a él. Sin `escena`, es del combate (o
// común, si está en COMUNES).
const conCapaLejana = (rafaga) => [rafaga, { ...rafaga, lugar: 'lejos', lejana: true }]
const RAFAGAS = [
  ...Object.entries({ 'canon-gordo': 'gau-8', ametralladora: 'm61a1', 'canon-f22': 'm61a2' }).flatMap(([nombre, canon]) => conCapaLejana({ nombre, canon, lugar: 'cerca', forma: 'sostenida' })),
  ...conCapaLejana({ nombre: 'canon-f22-corta', canon: 'm61a2', lugar: 'cerca', forma: 'corta', escena: 9 }),
  { nombre: 'canon-f22-cabina', canon: 'm61a2', lugar: 'cabina', forma: 'sostenida', escena: 10 },
  { nombre: 'canon-f22-de-frente', canon: 'm61a2', lugar: 'frente', forma: 'sostenida', escena: 10 },
]

// Una parte desde su golpe (lo primero que llega a un tercio del pico, menos
// 5 ms), hasta `largo` s, con su pico en 1 y los bordes fundidos, y apagada
// en `decae` s si lo dice. Sin eso, cada versión correría la cadencia lo que
// tarda en sonar.
const recortar = (x, largo = Infinity, decae = Infinity) => {
  const pico = picoDe(x)
  const desde = Math.max(0, x.findIndex((v) => Math.abs(v) > pico / 3) - Math.round(0.005 * MUESTRAS))
  const y = x.slice(desde, Math.min(x.length, desde + Math.round(largo * MUESTRAS)))
  const fundido = (n, i) => Math.min(1, i / n)
  return y.map((v, i) => (v / pico) * fundido(220, i) * fundido(Math.round(0.02 * MUESTRAS), y.length - 1 - i) * Math.exp(-i / MUESTRAS / decae))
}

const leidas = new Map()
const versionesDe = (ruta, variantes, largo, decae) => {
  const clave = `${ruta} ${largo} ${decae}`
  if (!leidas.has(clave)) leidas.set(clave, variantesDe(ruta, variantes).map((r) => recortar(leer(r), largo, decae)))
  return leidas.get(clave)
}
const unaParte = (nombre) => versionesDe(`${PARTES_EN}/${nombre}.mp3`, 1)[0]

// Los tiros de un tubo antes de `soltar` s: acelera de cero a `cadencia` en
// `arranca` s (así lleva la mitad de los tiros que llevaría parejo) y sigue
// parejo. Cada uno con su versión, su volumen y su corrimiento: los del
// arranque, al azar; los parejos, los mismos cada VUELTA s.
function tiros(cadencia, arranca, versiones, semilla, soltar) {
  const azar = azarCon(semilla)
  const sorteo = () => ({ version: Math.floor(azar() * versiones), volumen: 10 ** ((azar() * 2 - 1) / 20), corre: (azar() * 2 - 1) * 0.00015 })
  const enArranque = (cadencia * arranca) / 2
  const delArranque = Array.from({ length: Math.ceil(enArranque) }, sorteo)
  const parejos = Array.from({ length: cadencia * VUELTA }, sorteo)
  const lista = []
  for (let k = 0; ; k++) {
    const t = k < enArranque ? Math.sqrt((2 * arranca * k) / cadencia) : arranca / 2 + k / cadencia
    if (t >= soltar) return lista
    lista.push({ t, ...(k < enArranque ? delArranque[k] : parejos[(k - Math.ceil(enArranque)) % parejos.length]) })
  }
}

// Suma `x` en `y` desde `en` s, por `ganancia`.
const sumar = (y, x, en, ganancia = 1) => {
  const i0 = Math.round(en * MUESTRAS)
  for (let i = 0; i < x.length && i0 + i < y.length; i++) y[i0 + i] += x[i] * ganancia
}

// Lo que suena del cañón `canon` oído desde `lugar` en `largo` s, si dispara
// hasta `soltar` s: sus tiros y, después, sus colas. Cada tubo a su cadencia
// (el F-22 de Duky lleva uno por ala), y de frente, los chasquidos primero.
function fuego(canon, lugar, soltar, largo) {
  const { cadencia, arranca, tiro } = CANONES[canon]
  const { parte, corte, decae = {}, chasquidos } = LUGARES[lugar]
  const capas = [[versionesDe(`${PARTES_EN}/${tiro}-${parte}.mp3`, PARTES[`${tiro}-${parte}`].variantes, corte, decae[tiro]), 1, chasquidos ? RETRASO : 0]]
  if (chasquidos) capas.push([versionesDe(`${PUBLICO}/operacion-venganza/sonidos/roce.mp3`, 4, 0.05, 0.01), 0.8, 0])
  const y = new Float32Array(Math.ceil(largo * MUESTRAS))
  cadencia.forEach((porSegundo, tubo) => {
    for (const [versiones, ganancia, retraso] of capas)
      for (const t of tiros(porSegundo, arranca, versiones.length, SEMILLA + tubo, soltar))
        sumar(y, versiones[t.version], t.t + t.corre + tubo * DESFASE + retraso, t.volumen * ganancia)
  })
  return y
}

// Los tubos que frenan y la compuerta que se cierra, al soltar en `soltar` s,
// si se oyen desde `lugar`.
function alSoltar(y, canon, lugar, soltar) {
  if (!LUGARES[lugar].mecanica) return
  sumar(y, unaParte(CANONES[canon].frena), soltar, 0.8)
  if (CANONES[canon].compuerta) sumar(y, unaParte('compuerta-cierra'), soltar + CIERRA, 0.6)
}

function armar({ canon, lugar, forma }) {
  const soltar = forma === 'corta' ? CANONES[canon].arranca + CORTA : tramoDe(canon)[1]
  const y = fuego(canon, lugar, soltar, soltar + DESPUES)
  alSoltar(y, canon, lugar, soltar)
  if (!CANONES[canon].compuerta) return y
  // La compuerta abre antes del primer tiro: todo se corre, también de lejos,
  // para que las capas sigan calzando.
  const conCompuerta = new Float32Array(y.length + Math.round(ABRE * MUESTRAS))
  if (LUGARES[lugar].mecanica) sumar(conCompuerta, unaParte('compuerta-abre'), 0, 0.7)
  sumar(conCompuerta, y, ABRE)
  return conCompuerta
}

const rutaDe = ({ nombre, escena, lejana }) => {
  const ruta = escena ? rutaDeSonido(escena, nombre) : rutaDeSonidoDeCombate(nombre)
  return lejana ? lejanaDe(ruta) : ruta
}

if (import.meta.main) {
  await escribir(Object.entries(PARTES).map(([nombre, p]) => ({ nombre, ...p, ruta: `/${nombre}.mp3` })), PARTES_EN)
  for (const rafaga of RAFAGAS) {
    guardar(armar(rafaga), SALIDA + rutaDe(rafaga))
    console.log(rutaDe(rafaga))
  }
}
