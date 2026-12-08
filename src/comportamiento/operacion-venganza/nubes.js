/**
 * Las nubes del combate (src/comportamiento/operacion-venganza/combate.js),
 * como las del cielo de verdad. Cada una es un montón de bocanadas: esferas
 * en el mundo que se pintan, de atrás hacia adelante, como manchas suaves con
 * grano. Así tienen volumen desde cualquier vista del guion: de lado, desde
 * abajo, de cara al sol o con la cámara dada vuelta.
 *
 * Cada nube sale al azar de uno de sus géneros, con sus propias torres y
 * bocanadas: no hay dos iguales. El sol del atardecer no se mueve y las nubes
 * no giran, así que la luz de cada bocanada se calcula una sola vez, al
 * nacer: cuánta nube atraviesa el sol hasta ella, que es su sombra propia, y
 * cuánto cielo le llega, más mientras más arriba. Es la técnica de Niniane
 * Wang («Realistic and Fast Cloud Rendering», 2004).
 */

// El azar con que se forma cada nube: Math.random, o el que reciba
// formarNube (las tiras, con semilla, para que salgan iguales en cada render).
let aleatorio = Math.random
const azar = (a, b) => a + aleatorio() * (b - a)
const entero = (a, b) => Math.floor(azar(a, b + 1))
const limitar = (v) => Math.min(1, Math.max(0, v))

// Uno de `lista`, con la probabilidad de su `peso`.
function alPeso(lista) {
  let r = aleatorio() * lista.reduce((suma, e) => suma + e.peso, 0)
  return lista.find((e) => (r -= e.peso) < 0) ?? lista.at(-1)
}

// Cada género con sus rangos: el ancho en m; el alto y el fondo, por el
// ancho; cuántas torres y cuántas bocanadas, y qué tan opaca es cada una.
const GENEROS = [
  // El cúmulo: un domo de base plana.
  { peso: 4, ancho: [80, 200], alto: [0.4, 0.75], fondo: [0.55, 0.9], torres: [1, 3], bocanadas: [30, 50], opacidad: [0.85, 1] },
  // El cúmulo de torres: alto y en coliflor.
  { peso: 1.5, ancho: [120, 240], alto: [0.8, 1.25], fondo: [0.6, 0.9], torres: [2, 4], bocanadas: [55, 80], opacidad: [0.9, 1] },
  // El estratocúmulo: ancho, bajo y ondulado.
  { peso: 2, ancho: [160, 300], alto: [0.15, 0.28], fondo: [0.45, 0.8], torres: [4, 7], bocanadas: [40, 65], opacidad: [0.7, 0.95] },
  // El cúmulo chico, de buen tiempo.
  { peso: 2.5, ancho: [40, 100], alto: [0.3, 0.5], fondo: [0.5, 0.8], torres: [1, 2], bocanadas: [12, 20], opacidad: [0.8, 1] },
]
// Los m de nube que dejan pasar 1/e del sol.
const ESPESOR = 35

const distancia = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

// Una nube nueva al azar, con el sol en la dirección `sol` (unitaria). Sus
// bocanadas van alrededor de su centro (`p`, en m), con su radio (`r`), su
// opacidad, su `variante` de textura, cuánto sol les llega (`sol`, de 0 a 1)
// y su `luz` (de 0, la sombra, a 1, el sol de lleno). `radio` es lo que mide
// desde el centro.
export function formarNube(sol, fuente = Math.random) {
  aleatorio = fuente
  const genero = alPeso(GENEROS)
  const ancho = azar(...genero.ancho)
  const alto = ancho * azar(...genero.alto)
  const fondo = azar(...genero.fondo)
  const n = entero(...genero.torres)
  // Las torres, a lo largo de la nube, repartidas a lo ancho y más altas al
  // medio.
  const torres = Array.from({ length: n }, (_, i) => {
    const r = (ancho / (n + 1)) * azar(0.85, 1.25)
    const q = n > 1 ? i / (n - 1) : 0.5
    const h = alto * azar(0.55, 1) * (1 - Math.abs(q - 0.5))
    return { x: (q - 0.5) * (ancho - 2 * r) + azar(-0.2, 0.2) * r, z: n > 1 ? azar(-0.3, 0.3) * ancho * fondo : 0, r, h, peso: r * r * h }
  })
  const rumbo = aleatorio() * 2 * Math.PI
  const cos = Math.cos(rumbo), sen = Math.sin(rumbo)
  const bocanadas = Array.from({ length: entero(...genero.bocanadas) }, () => {
    const torre = alPeso(torres)
    let u
    do u = [azar(-1, 1), aleatorio(), azar(-1, 1)]
    while (u[0] * u[0] + u[1] * u[1] + u[2] * u[2] > 1)
    // Más grandes adentro y más chicas en la superficie: la coliflor. Ninguna
    // baja de la base, que queda plana.
    const r = Math.min(torre.r, torre.h + 10) * azar(0.35, 0.55) * (1.3 - 0.6 * Math.hypot(...u))
    const x = torre.x + u[0] * torre.r * 0.8, z = torre.z + u[2] * torre.r * fondo * 0.8
    return { p: [x * cos - z * sen, Math.max(u[1] * torre.h * 0.85, r), x * sen + z * cos], r, opacidad: azar(...genero.opacidad), variante: entero(0, VARIANTES - 1) }
  })
  // El sol y la luz se reparten entre vecinas, como la luz que rebota dentro
  // de la nube: así cambian de a poco y no de una bocanada a otra.
  const techo = Math.max(...bocanadas.map((b) => b.p[1] + b.r))
  const soles = repartir(bocanadas, bocanadas.map((b) => Math.exp(-hondura(b, bocanadas, sol) / ESPESOR)))
  bocanadas.forEach((b, i) => {
    b.sol = soles[i]
    b.luz = 0.3 + 0.2 * (b.p[1] / techo) + 0.6 * b.sol
  })
  for (const b of bocanadas) b.p[1] -= techo / 2
  return { bocanadas, radio: Math.max(...bocanadas.map((b) => Math.hypot(...b.p) + b.r)) }
}

// Cuántos m de nube atraviesa el sol hasta la superficie de `b`: hasta
// donde sale de la última bocanada que cruza, contando desde su centro.
function hondura(b, bocanadas, sol) {
  let salida = b.r
  for (const o of bocanadas) {
    const d = [o.p[0] - b.p[0], o.p[1] - b.p[1], o.p[2] - b.p[2]]
    const t = d[0] * sol[0] + d[1] * sol[1] + d[2] * sol[2]
    const aparte = d[0] * d[0] + d[1] * d[1] + d[2] * d[2] - t * t
    if (aparte < o.r * o.r) salida = Math.max(salida, t + Math.sqrt(o.r * o.r - aparte))
  }
  return salida - b.r
}

// Cada valor, promediado con el de las bocanadas que se tocan con la suya.
const repartir = (bocanadas, valores) =>
  bocanadas.map((b) => {
    let suma = 0, peso = 0
    bocanadas.forEach((o, j) => {
      const q = Math.max(0, 1 - distancia(b.p, o.p) / (b.r + o.r)) ** 2
      suma += q * valores[j]
      peso += q
    })
    return suma / peso
  })

// ── La textura ─────────────────────────────────────────────────────────────
// Un solo lienzo con cada variante de bocanada en cada tono, de la sombra al
// sol, con los colores del atardecer del cielo y del mar; y en cada una, sus
// reducciones (`REDUCCIONES`: lado y dónde empieza en la fila), para que las
// chicas no se vean granuladas. Se arma la primera vez que se pinta una nube.
const VARIANTES = 4
const LADO = 64
export const TONOS = 16
const CLAVES = ['#5d5896', '#6f6aa6', '#827cb5', '#9690c3', '#aca4cf', '#c4b8da', '#dcc4d6', '#f0d0cc', '#fde0c8', '#fff4e4']
const REDUCCIONES = [[64, 0], [32, 64], [16, 96], [8, 112]]
const FILA = 120
// Cuántos radios de la bocanada mide su cuadro en la textura.
const CUADRO = 2.7
let atlas

// El color de `q` (de 0 a 1) entre las claves, en [r, g, b].
export function tono(q) {
  const x = q * (CLAVES.length - 1)
  const i = Math.min(CLAVES.length - 2, Math.floor(x))
  const [a, b] = [CLAVES[i], CLAVES[i + 1]].map((hex) => [1, 3, 5].map((j) => parseInt(hex.slice(j, j + 2), 16)))
  return a.map((c, j) => c + (b[j] - c) * (x - i))
}

// Ruido suave sobre una rejilla de `n` × `n` valores al azar, que se repite
// en el borde. Se lee en [0, 1) × [0, 1).
function ruido(n) {
  const rejilla = Array.from({ length: n * n }, () => Math.random())
  const en = (i, j) => rejilla[(j % n) * n + (i % n)]
  const suave = (q) => q * q * (3 - 2 * q)
  return (x, y) => {
    const i = Math.floor(x * n), j = Math.floor(y * n)
    const a = suave(x * n - i), b = suave(y * n - j)
    const arriba = en(i, j) + (en(i + 1, j) - en(i, j)) * a
    const abajo = en(i, j + 1) + (en(i + 1, j + 1) - en(i, j + 1)) * a
    return arriba + (abajo - arriba) * b
  }
}

// Cada variante es una mancha con el borde mordido por el ruido, que se
// esfuma hacia afuera, y un grano fino por dentro.
function armarAtlas() {
  const lienzo = document.createElement('canvas')
  lienzo.width = FILA * VARIANTES
  lienzo.height = LADO * TONOS
  const pincel = lienzo.getContext('2d')
  const colores = Array.from({ length: TONOS }, (_, t) => tono(t / (TONOS - 1)))
  const imagen = pincel.createImageData(LADO, LADO)
  for (let v = 0; v < VARIANTES; v++) {
    const [grueso, medio, fino] = [ruido(4), ruido(8), ruido(16)]
    const alfa = new Float32Array(LADO * LADO), grano = new Float32Array(LADO * LADO)
    for (let y = 0, p = 0; y < LADO; y++) {
      for (let x = 0; x < LADO; x++, p++) {
        const u = (x + 0.5) / LADO, w = (y + 0.5) / LADO
        const f = 0.65 * grueso(u, w) + 0.35 * medio(u, w)
        const borde = 0.84 + (f - 0.5) * 0.3
        alfa[p] = limitar((borde - Math.hypot(u - 0.5, w - 0.5) * 2) / 0.09) * (0.92 + 0.08 * f)
        grano[p] = 0.95 + 0.05 * fino(u, w)
      }
    }
    colores.forEach((color, t) => {
      for (let p = 0; p < alfa.length; p++) {
        imagen.data[p * 4] = color[0] * grano[p]
        imagen.data[p * 4 + 1] = color[1] * grano[p]
        imagen.data[p * 4 + 2] = color[2] * grano[p]
        imagen.data[p * 4 + 3] = alfa[p] * 255
      }
      pincel.putImageData(imagen, v * FILA, t * LADO)
    })
  }
  // Cada reducción, de la anterior.
  for (let m = 1; m < REDUCCIONES.length; m++) {
    const [antes, desde] = REDUCCIONES[m - 1], [lado, hasta] = REDUCCIONES[m]
    for (let v = 0; v < VARIANTES; v++)
      for (let t = 0; t < TONOS; t++) pincel.drawImage(lienzo, v * FILA + desde, t * LADO, antes, antes, v * FILA + hasta, t * LADO, lado, lado)
  }
  return lienzo
}

// Una bocanada en (`x`, `y`) de `ctx`, de `radio` px, con su `luz` (de 0 a 1)
// y su `variante`, en la reducción más chica que no se agranda.
export function pintarBocanada(ctx, luz, variante, x, y, radio) {
  atlas ??= armarAtlas()
  const d = radio * CUADRO
  let m = 0
  while (m < REDUCCIONES.length - 1 && REDUCCIONES[m + 1][0] >= d) m++
  const [lado, desde] = REDUCCIONES[m]
  ctx.drawImage(atlas, variante * FILA + desde, Math.round(limitar(luz) * (TONOS - 1)) * LADO, lado, lado, x - d / 2, y - d / 2, d, d)
}
