// Los proyectiles en 3D, como los del combate
// (src/comportamiento/operacion-venganza/combate.js) y con sus colores
// (src/lib/operacion-venganza/armas.js): trazadoras de punta blanca, misiles
// grises (los guiados, con su banda roja y azul), bombas verde bosque con forma
// de misil que revientan en el aire y el railgun de duky. Los usan las
// pantallas de la sala de mando (escena9/tomas.mjs) y el último ataque
// (escena10/tomas.mjs). Lo que brilla va `brilla`, a color plano; lo demás,
// con sus sombras.

import { el, transformar } from './tres.mjs'
import * as M from './modelos.mjs'
import { RAMPAS as C } from './modelos.mjs'
import { BANDA, BOMBA, ESQUIRLA, LLAMA, RAILGUN, TRAZADORA } from '../../../src/lib/operacion-venganza/armas.js'

const sum = (a, b) => a.map((v, i) => v + b[i])
const res = (a, b) => a.map((v, i) => v - b[i])
const esc = (a, k) => a.map((v) => v * k)
const uni = (a) => esc(a, 1 / Math.hypot(...a))
const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)
const aGrados = (r) => (r * 180) / Math.PI

// Las rampas, de lo más claro a lo más oscuro.
const VERDE = [BOMBA.luz, BOMBA.cuerpo, BOMBA.sombra, BOMBA.aletas]
const ROJO = ['#ff5a5e', BANDA[0], '#9c1519', '#5e0a0c']
const AZUL = ['#4f7fe6', BANDA[1], '#163a8c', '#0d2456']
const HUMO_OSCURO = ['#8a8086', '#6a6066', '#4e464a', '#332d30']
const brilla = (color) => ({ flat: color, brilla: true })

// El grosor de un par de pixeles en `p`, desde `ojo` y con `campo`.
export const grueso = (p, ojo, campo) => (0.02 + 0.02 * Math.hypot(...res(p, ojo))) * (Math.tan((campo * Math.PI) / 360) / Math.tan(Math.PI / 4.5))

// Una trazadora de `punta` a `cola`: la punta al blanco vivo, el cuerpo y la
// cola, que se afina.
export const trazadora = (punta, cola, g) => {
  const [a, b] = [lerp(punta, cola, 0.2), lerp(punta, cola, 0.55)]
  return [M.hueso(punta, a, g * 1.1, C.blanco, brilla(TRAZADORA.punta)), M.hueso(a, b, g, C.boca, brilla(TRAZADORA.cuerpo)), M.hueso(b, cola, g * 0.7, C.boca, brilla(TRAZADORA.cola))]
}

// Lo que brilla a menos de CERCA m de la cámara no se pinta: pegado al lente,
// un tiro de un par de pixeles llenaría el cuadro.
const CERCA = 6
const aCuanto = (p, [a, b]) => {
  const ab = res(b, a)
  const k = Math.max(0, Math.min(1, ab.reduce((s, v, i) => s + v * (p[i] - a[i]), 0) / ab.reduce((s, v) => s + v * v, 0)))
  return Math.hypot(...res(p, lerp(a, b, k)))
}

// Un tiro visto desde `camara`: su trazadora de un par de pixeles de grueso.
export const bala = (punta, cola, [ojo, , campo]) => (aCuanto(ojo, [cola, punta]) < CERCA ? [] : trazadora(punta, cola, grueso(punta, ojo, campo)))

// El fogonazo en la boca de un cañón que dispara hacia `dir`: una llama
// chica, de un cuarto de metro, con el centro al blanco vivo, que se asoma
// por delante de su halo naranja.
export const fogonazo = (boca, dir, [ojo]) =>
  Math.hypot(...res(boca, ojo)) < CERCA
    ? []
    : orientado([el([0.08, 0, 0], [0.1, 0.07, 0.07], C.naranja, brilla(TRAZADORA.cuerpo)), el([0.14, 0, 0], [0.13, 0.035, 0.035], C.blanco, brilla(TRAZADORA.punta))], boca, uni(dir))

// Un cuerpo con forma de misil de `largo` m a cada lado de su centro, de
// `radio` m, en su rampa, con la ojiva, cuatro aletas y, si las lleva, `bandas`
// alrededor del medio; mirando hacia +x.
const cuerpo = (largo, radio, rampa, bandas = []) => [
  M.hueso([-largo, 0, 0], [largo, 0, 0], radio, rampa),
  el([largo, 0, 0], [radio * 2.2, radio, radio], rampa === VERDE ? VERDE : C.gris),
  ...[[0, 1], [0, -1], [1, 0], [-1, 0]].map(([dy, dz]) => M.hueso([-largo + 0.15, 0, 0], [-largo - 0.05, dy * radio * 2.4, dz * radio * 2.4], radio * 0.3, rampa === VERDE ? VERDE : C.gris)),
  ...bandas.map((rampaDeBanda, i) => el([0.12 - i * 0.24, 0, 0], [0.11, radio * 1.08, radio * 1.08], rampaDeBanda)),
]

// En `p`, mirando hacia `dir`.
const orientado = (formas, p, dir) => transformar([0, aGrados(Math.atan2(-dir[2], dir[0])), aGrados(Math.asin(dir[1]))], [0, 0, 0], p).formas(formas)

// Un misil que dejó `desde` hace `t` s hacia `destino`, y sigue de largo:
// acelera con la llama encendida y suelta humo, que el `aire` (m/s, lo que
// corren las nubes) se lleva hacia atrás. Con `guiado`, lleva la banda. Con
// `suelta`, cae esos segundos de su riel, apagado y con la punta hacia
// `adelante` (hacia donde iba el caza), y recién ahí se enciende. Su humo no
// se pinta a menos de CERCA m de la `camara`.
export const misilEnVuelo = (desde, destino, t, aire, { guiado = true, suelta = 0, adelante = [1, 0, 0], camara: [ojo] = [] } = {}) => {
  const cae = (s) => sum(desde, [0, -1.2 * s - 4.9 * s * s, 0])
  const misil = (llama) => cuerpo(1.2, 0.09, C.blanco, guiado ? [ROJO, AZUL] : []).concat(llama ? [el([-1.45, 0, 0], [0.3, 0.1, 0.1], C.naranja, brilla(LLAMA[0]))] : [])
  if (t < suelta) return orientado(misil(false), cae(t), uni(adelante))
  const sale = cae(suelta)
  const vuela = t - suelta
  const dir = uni(res(destino, sale))
  const donde = (s) => sum(sale, esc(dir, 20 * s + 300 * s * s))
  // El humo: por donde pasó la llama en los instantes de antes, que el aire
  // se lleva hacia atrás, unido en una estela que se ensancha.
  const humo = [0, 1, 2, 3, 4, 5, 6].map((j) => j * 0.025).filter((a) => a <= vuela).map((a) => [sum(donde(vuela - a), sum(esc(dir, -1.45), [-aire * a, 0, 0])), 0.05 + 0.5 * a])
  return [...orientado(misil(true), donde(vuela), dir), ...humo.slice(1).flatMap(([p, r], j) => (ojo && aCuanto(ojo, [humo[j][0], p]) < CERCA ? [] : [M.hueso(humo[j][0], p, r, C.humo, { flat: '#eceaf2' })]))]
}

// Una bomba verde que sale de `desde` hacia `destino`, frena y a los
// `revienta` s revienta en `n` esquirlas al rojo, con un destello y humo
// oscuro.
export const bombaQueRevienta = (desde, destino, t, [ojo, , campo], { revienta = 0.45, n = 12 } = {}) => {
  const dir = uni(res(destino, desde))
  const centro = sum(desde, esc(dir, 90 * (1 - (1 - Math.min(1, t / revienta)) ** 2)))
  if (t < revienta) return orientado(cuerpo(0.9, 0.16, VERDE), centro, dir)
  const a = t - revienta
  const lado = uni([-dir[2], 0, dir[0]])
  const alto = [dir[1] * lado[2], dir[2] * lado[0] - dir[0] * lado[2], -dir[1] * lado[0]]
  const esquirlas = Array.from({ length: n }, (_, i) => {
    const ang = (i / n) * Math.PI * 2
    const sale = sum(esc(lado, Math.cos(ang)), esc(alto, Math.sin(ang)))
    const p = sum(centro, sum(esc(sale, 4 + 45 * a), esc(dir, 15 * a)))
    const g = grueso(p, ojo, campo)
    return [M.hueso(p, sum(p, esc(sale, -2)), g, C.boca, brilla(ESQUIRLA.cuerpo))]
  }).flat()
  const g = grueso(centro, ojo, campo)
  const destello = a < 0.12 ? [el(centro, esc([1, 1, 1], 6 * g), C.blanco, brilla(ESQUIRLA.punta))] : []
  const humo = a < 0.9 ? [0, 1, 2].map((i) => el(sum(centro, [i - 1, 0.4 * i, 0]), esc([1, 1, 1], 1.5 + 5 * a), HUMO_OSCURO)) : []
  return [...esquirlas, ...destello, ...humo]
}

// El railgun de duky desde `boca` hacia `destino`: mientras se carga (`t` < 0),
// un brillo violeta que crece en la boca; al disparar, el haz de núcleo blanco y
// bordes violeta, con un destello en la boca, que se apaga en `dura` s, y una
// onda: un anillo de chispas que se abre alrededor del haz y se apaga en
// `ONDA` s.
const ONDA = 0.5
const CHISPAS = 16
export const railgun = (boca, destino, t, [ojo, , campo], { carga = 0.6, dura = 0.3 } = {}) => {
  const g = grueso(boca, ojo, campo)
  if (t < 0) return [el(boca, esc([1, 1, 1], g * (1 + 3 * Math.min(1, (t + carga) / carga))), C.blanco, brilla(RAILGUN.borde))]
  const dir = uni(res(destino, boca))
  const lado = uni([-dir[2], 0, dir[0]])
  const alto = [dir[1] * lado[2], dir[2] * lado[0] - dir[0] * lado[2], -dir[1] * lado[0]]
  const onda =
    t < ONDA
      ? Array.from({ length: CHISPAS }, (_, i) => {
          const a = (i / CHISPAS) * Math.PI * 2
          const p = sum(boca, sum(esc(sum(esc(lado, Math.cos(a)), esc(alto, Math.sin(a))), 0.6 + 10 * t), esc(dir, 3 * t)))
          return el(p, esc([1, 1, 1], grueso(p, ojo, campo) * 1.5 * (1 - t / ONDA)), C.blanco, brilla(RAILGUN.aviso[0]))
        })
      : []
  if (t > dura) return onda
  const lejos = sum(boca, esc(dir, 600))
  const se = 1 - t / dura
  return [
    M.hueso(boca, lejos, g * 3 * se + g, C.blanco, brilla(RAILGUN.borde)),
    M.hueso(boca, lejos, g * se + g * 0.5, C.blanco, brilla(RAILGUN.nucleo)),
    ...(t < 0.1 ? [el(boca, esc([1, 1, 1], g * 5), C.blanco, brilla(RAILGUN.nucleo))] : []),
    ...onda,
  ]
}
