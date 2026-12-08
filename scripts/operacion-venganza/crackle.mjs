// El crackle del F-22: el sonido a papel rasgado de un caza a toda potencia,
// que ElevenLabs no hace (en sus F-22, la asimetría de la derivada da 0). Se
// sintetiza como lo describen Gee y colaboradores (BYU): choques, saltos de
// presión bruscos que llegan al azar, muy dispares, y bajan despacio; sobre 3
// de asimetría se oye como crackle continuo. Va bajo el rugido, siguiendo su
// volumen, y en una pasada, más fuerte después del pico: el chorro ruge
// hacia atrás.

import { MUESTRAS, azarCon, guardar, leer } from './pcm.mjs'

// Choques por segundo, y lo que dura su bajada (s, de menos a más).
const CHOQUES = 800
const BAJADA = [0.0003, 0.0012]
const LARGO = 200
// Antes del pico de una pasada, el crackle va a esta parte.
const ANTES_DEL_PICO = 0.35

// Los choques en `n` muestras: cada uno sube de golpe y baja en su `bajada`,
// con un rebote leve que lo deja sin graves.
function choques(n, azar) {
  const y = new Float32Array(n)
  const normal = () => Math.sqrt(-2 * Math.log(1 - azar())) * Math.cos(2 * Math.PI * azar())
  for (let t = 0; ; ) {
    t += -Math.log(1 - azar()) / CHOQUES
    const i = Math.floor(t * MUESTRAS)
    if (i >= n - LARGO) return y
    const fuerza = Math.exp(0.7 * normal())
    const bajada = (BAJADA[0] + azar() * (BAJADA[1] - BAJADA[0])) * MUESTRAS
    for (let k = 0; k < LARGO; k++) y[i + k] += fuerza * (Math.exp(-k / bajada) - 0.15 * Math.exp(-k / (4 * bajada)))
  }
}

// El volumen de `x` en 50 ms alrededor de cada muestra, de 0 a 1.
function envolvente(x) {
  const medio = Math.round(0.025 * MUESTRAS)
  const suma = new Float64Array(x.length + 1)
  for (let i = 0; i < x.length; i++) suma[i + 1] = suma[i] + x[i] * x[i]
  const env = Float32Array.from(x, (_, i) => Math.sqrt((suma[Math.min(x.length, i + medio)] - suma[Math.max(0, i - medio)]) / (2 * medio)))
  const pico = env.reduce((a, b) => Math.max(a, b), 0)
  return env.map((v) => v / pico)
}

const rms = (x) => Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length)

// `x` con su crackle, `cuanto` de su volumen (0,35: suave).
export function conCrackle(x, cuanto, { pasada = false, semilla = 3 } = {}) {
  const env = envolvente(x)
  const pico = pasada ? env.indexOf(1) : -1
  const crudo = choques(x.length, azarCon(semilla))
  // Sin graves: lo que suba de 700 Hz (resta su promedio de 0,23 ms).
  const suave = Math.round(MUESTRAS / 700 / 2 / Math.PI)
  let promedio = 0
  const crackle = crudo.map((v, i) => {
    promedio += (v - promedio) / suave
    return (v - promedio) * env[i] * (i < pico ? ANTES_DEL_PICO : 1)
  })
  const escala = (rms(x) / rms(crackle)) * cuanto
  return x.map((v, i) => v + crackle[i] * escala)
}

// Le pone su crackle al archivo `archivo`, ahí mismo.
export const agregarCrackle = (archivo, cuanto, opciones) => guardar(conCrackle(leer(archivo), cuanto, opciones), archivo)
