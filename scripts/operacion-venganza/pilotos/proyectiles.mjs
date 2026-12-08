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
import { BANDA, BOMBA, ESQUIRLA, LLAMA, RAILGUN, TRAZADORA, TRAZADORA_DE_DUKY } from '../../../src/lib/operacion-venganza/armas.js'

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
// cola, que se afina. Las de duky, lila y violeta.
export const trazadora = (punta, cola, g, { deDuky = false } = {}) => {
  const colores = deDuky ? TRAZADORA_DE_DUKY : TRAZADORA
  const [a, b] = [lerp(punta, cola, 0.2), lerp(punta, cola, 0.55)]
  return [M.hueso(punta, a, g * 1.1, C.blanco, brilla(colores.punta)), M.hueso(a, b, g, C.boca, brilla(colores.cuerpo)), M.hueso(b, cola, g * 0.7, C.boca, brilla(colores.cola))]
}

// El fogonazo en la boca de un cañón.
export const fogonazo = (boca, deDuky = false) => el(boca, [0.5, 0.35, 0.35], C.blanco, brilla(deDuky ? TRAZADORA_DE_DUKY.punta : TRAZADORA.punta))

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
// corren las nubes) se lleva hacia atrás. Con `guiado`, lleva la banda.
export const misilEnVuelo = (desde, destino, t, aire, { guiado = true } = {}) => {
  const dir = uni(res(destino, desde))
  const donde = (s) => sum(desde, esc(dir, 20 * s + 300 * s * s))
  const humo = [1, 2, 3, 4, 5, 6].map((j) => j * 0.04).filter((a) => a <= t)
  return [
    ...orientado([...cuerpo(1.2, 0.09, C.blanco, guiado ? [ROJO, AZUL] : []), el([-1.45, 0, 0], [0.3, 0.1, 0.1], C.naranja, brilla(LLAMA[0]))], donde(t), dir),
    ...humo.map((a) => el(sum(donde(t - a), [-aire * a, 0, 0]), esc([1, 1, 1], 0.15 + 1.2 * a), C.humo)),
  ]
}

// Una bomba verde que sale de `desde` hacia `destino`, frena y a los
// `revienta` s revienta en `n` esquirlas al rojo, con un destello y humo
// oscuro. Con `deDuky`, las esquirlas son sus trazadoras violeta.
export const bombaQueRevienta = (desde, destino, t, [ojo, , campo], { revienta = 0.45, n = 12, deDuky = false } = {}) => {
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
    return deDuky ? trazadora(p, sum(p, esc(sale, -3)), g, { deDuky }) : [M.hueso(p, sum(p, esc(sale, -2)), g, C.boca, brilla(ESQUIRLA.cuerpo))]
  }).flat()
  const g = grueso(centro, ojo, campo)
  const destello = a < 0.12 ? [el(centro, esc([1, 1, 1], 6 * g), C.blanco, brilla(ESQUIRLA.punta))] : []
  const humo = a < 0.9 ? [0, 1, 2].map((i) => el(sum(centro, [i - 1, 0.4 * i, 0]), esc([1, 1, 1], 1.5 + 5 * a), HUMO_OSCURO)) : []
  return [...esquirlas, ...destello, ...humo]
}

// El railgun de duky desde `boca` hacia `destino`: mientras se carga (`t` < 0),
// un brillo violeta que crece en la boca; al disparar, el haz de núcleo blanco y
// bordes violeta, con una onda en la boca, que se apaga en `dura` s.
export const railgun = (boca, destino, t, [ojo, , campo], { carga = 0.6, dura = 0.3 } = {}) => {
  const g = grueso(boca, ojo, campo)
  if (t < 0) return [el(boca, esc([1, 1, 1], g * (1 + 3 * Math.min(1, (t + carga) / carga))), C.blanco, brilla(RAILGUN.borde))]
  if (t > dura) return []
  const lejos = sum(boca, esc(uni(res(destino, boca)), 600))
  const se = 1 - t / dura
  return [M.hueso(boca, lejos, g * 3 * se + g, C.blanco, brilla(RAILGUN.borde)), M.hueso(boca, lejos, g * se + g * 0.5, C.blanco, brilla(RAILGUN.nucleo)), ...(t < 0.1 ? [el(boca, esc([1, 1, 1], g * 8), C.blanco, brilla(RAILGUN.nucleo))] : [])]
}
