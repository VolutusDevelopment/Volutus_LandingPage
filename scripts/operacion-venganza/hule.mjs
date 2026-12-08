// Duky es un pato de hule: chilla cuando le sale el aire y silba cuando le
// vuelve a entrar. Aquí su sonido se arma con la misma curva que mueve su
// modelo, el `hule(u)` de cada toma (el aire que tiene en el instante u de la
// tira, como el `aire` de dukyFigura: bajo 0, desinflado), así que suena
// exactamente como se mueve: si se aprieta rápido, chilla fuerte y agudo; si
// se infla despacio, silba despacio y suave, y quieto no suena.
//
// ElevenLabs hace las partes (PARTES: un chillido parejo y el aire que entra,
// que viven en hule/), y aquí se leen a la velocidad del aire: cada parte da
// vueltas sin corte, más fuerte y un poco más aguda mientras más rápido pasa
// el aire. Escribe una pista por toma, de lo que dura su tira, en la carpeta
// de sonidos de su escena (`hule-<toma>`), y la escena la pone desde su
// comienzo (escenaN/sonidos.mjs).
//
//   node --env-file=.env.local scripts/operacion-venganza/hule.mjs

import { fileURLToPath } from 'node:url'
import { MUESTRAS, guardar, leer, picoDe } from './pcm.mjs'
import { escribir, rutaDeSonido } from './sonidos.mjs'
import { cuadrosDe } from '../../src/lib/operacion-venganza/escena1.js'

const PUBLICO = fileURLToPath(new URL('../../public', import.meta.url))
const PARTES_EN = fileURLToPath(new URL('./hule', import.meta.url))

const parte = (texto) => ({ segundos: 3, texto: `Starting right away: ${texto}, the same pitch and loudness from start to end, close-up, real recording` })
export const PARTES = {
  'chillido-sostenido': parte('a rubber duck toy squeezed slowly and steadily by a hand, one long continuous squeaky squeal of air rushing out through its little whistle'),
  'aire-que-entra': parte('a squeezed rubber duck toy slowly filling back up with air after it is released, one long soft airy whistle with a faint rubbery squeak as the air is sucked back in through its little hole'),
}

// Las escenas donde duky cambia de aire.
const ESCENAS = [2, 7, 8, 10]

// Lo parejo de una parte, sin el arranque ni el final: desde la primera hasta
// la última vigésima de segundo que suena a menos de 6 dB de la más fuerte,
// cerrada en una vuelta con un fundido de FUNDE s, con su pico en 1.
const VIGESIMA = MUESTRAS / 20
const FUNDE = 0.03
const enVuelta = (x) => {
  const ventanas = Array.from({ length: Math.floor(x.length / VIGESIMA) }, (_, k) => Math.hypot(...x.subarray(k * VIGESIMA, (k + 1) * VIGESIMA)))
  const fuerte = Math.max(...ventanas)
  const parejas = ventanas.flatMap((v, k) => (v >= fuerte / 2 ? [k] : []))
  const y = x.slice(parejas[0] * VIGESIMA, (parejas.at(-1) + 1) * VIGESIMA)
  const funde = Math.round(FUNDE * MUESTRAS)
  const vuelta = y.slice(funde)
  for (let k = 0; k < funde; k++) {
    const i = vuelta.length - funde + k
    vuelta[i] = vuelta[i] * (1 - k / funde) + y[k] * (k / funde)
  }
  const pico = picoDe(vuelta)
  return vuelta.map((v) => v / pico)
}
// La parte que da vueltas, en el punto `p` (en muestras, con fracción).
const en = (vuelta, p) => {
  const i = Math.floor(p) % vuelta.length
  const f = p - Math.floor(p)
  return vuelta[i] * (1 - f) + vuelta[(i + 1) % vuelta.length] * f
}

// El aire que pasa en cada milésima de segundo de una toma de `segundos`:
// cuánto sale por segundo (lo que entra, negativo).
const MILESIMAS = 1000
const caudalDe = (hule, segundos) => {
  const aire = Array.from({ length: Math.ceil(segundos * MILESIMAS) + 1 }, (_, i) => hule(i / MILESIMAS / segundos))
  return aire.slice(1).map((v, i) => (aire[i] - v) * MILESIMAS)
}

// Cuánto suena con un caudal `c`: nada bajo UMBRAL, todo desde FUERTE (aire
// por segundo), con una curva que deja oír los soplos suaves. La parte que
// entra suena más suave que la que sale. Al apretarse más rápido sube su tono
// (AGUDO, lo que más acelera la parte).
const UMBRAL = 0.15
const FUERTE = 3.5
const AGUDO = 0.3
const ENTRA = 0.6
const cuanto = (c) => Math.min(1, Math.max(0, (Math.abs(c) - UMBRAL) / (FUERTE - UMBRAL))) ** 0.45
// Lo que tarda en cambiar su volumen, en s: sin chasquidos.
const SIGUE = 0.005

// El sonido de una toma de `segundos` con su `hule`.
export function armar(hule, segundos, { sale, entra }) {
  const caudal = caudalDe(hule, segundos)
  const y = new Float32Array(Math.round(segundos * MUESTRAS))
  const sigue = 1 - Math.exp(-1 / (SIGUE * MUESTRAS))
  let [pSale, pEntra, gSale, gEntra] = [0, 0, 0, 0]
  for (let i = 0; i < y.length; i++) {
    const m = (i / MUESTRAS) * MILESIMAS
    const j = Math.min(caudal.length - 1, Math.floor(m))
    const c = caudal[j] + (caudal[Math.min(caudal.length - 1, j + 1)] - caudal[j]) * (m - j)
    const k = cuanto(c)
    gSale += ((c > 0 ? k : 0) - gSale) * sigue
    gEntra += ((c < 0 ? ENTRA * k : 0) - gEntra) * sigue
    pSale += 1 - AGUDO / 2 + AGUDO * k
    pEntra += 1 - AGUDO / 4 + (AGUDO / 2) * k
    y[i] = gSale * en(sale, pSale) + gEntra * en(entra, pEntra)
  }
  return y
}

if (import.meta.main) {
  await escribir(
    Object.entries(PARTES).map(([nombre, p]) => ({ nombre, ...p, ruta: `/${nombre}.mp3` })),
    PARTES_EN,
  )
  const partes = { sale: enVuelta(leer(`${PARTES_EN}/chillido-sostenido.mp3`)), entra: enVuelta(leer(`${PARTES_EN}/aire-que-entra.mp3`)) }
  for (const numero of ESCENAS) {
    const { TOMAS } = await import(`../../src/lib/operacion-venganza/escena${numero}.js`)
    const { TOMAS_3D } = await import(`./escena${numero}/tomas.mjs`)
    for (const toma of TOMAS.filter(({ id }) => TOMAS_3D[id]?.hule)) {
      const ruta = rutaDeSonido(numero, `hule-${toma.id}`)
      guardar(armar(TOMAS_3D[toma.id].hule, (cuadrosDe(toma) * toma.ms) / 1000, partes), PUBLICO + ruta)
      console.log(ruta)
    }
  }
}
