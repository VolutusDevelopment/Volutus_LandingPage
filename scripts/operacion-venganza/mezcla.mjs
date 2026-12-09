// La mezcla: lo que el navegador necesita para que suene todo, sin los textos
// con que se pidió cada sonido. Escribe dos manifiestos, que lee
// src/lib/audio.js:
//
// - public/operacion-venganza/sonidos.json: las escenas (cada toma, con sus
//   sonidos y su música), los sonidos por su nombre (el combate) y
//   las voces que ya se grabaron.
// - public/sonidos/nosotros/sonidos.json: el atardecer de /nosotros.
//
// Cada archivo se mide con ffmpeg (EBU R128) y lleva su `ganancia`: la que lo
// pone en el `nivel` de su sonido (NIVELES, en LUFS), porque ElevenLabs los
// entrega a cualquier volumen. Las voces se graban aparte: mezcla.mjs escribe
// también voces.csv, el guion de grabación, con el archivo de cada línea.
//
// Falla si falta un archivo o si una toma no tiene sus capas: ruido de fondo,
// ambiente y algo que se mueva.
//
//   node scripts/operacion-venganza/mezcla.mjs

import { spawnSync } from 'node:child_process'
import { existsSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { MUESTRAS, leer } from './pcm.mjs'
import { NIVELES, lejanaDe, rutaDeSonido, rutaDeSonidoDeCombate, sonidosDe, variantesDe } from './sonidos.mjs'
import { SONIDOS as DEL_COMBATE } from './combate/sonidos.mjs'
import { SONIDOS as DE_NOSOTROS, rutaDeSonidoDeNosotros } from './nosotros/sonidos.mjs'
import { MUSICA, rutaDeMusica } from './musica.mjs'
import { panDesde } from './tiras.mjs'
import { NIVELES as GUIONES_DE_NIVEL } from '../../src/lib/operacion-venganza/juego.js'
import { MODOS, cuadrosDe } from '../../src/lib/operacion-venganza/escena1.js'

const PUBLICO = fileURLToPath(new URL('../../public', import.meta.url))
const ESCENAS = Array.from({ length: 12 }, (_, i) => i + 1)
const errores = []

// Lo fuerte que suena, en LUFS; si es tan corto que no alcanza a medirse, su
// volumen medio, que en un golpe corto da casi lo mismo. ffmpeg lo escribe en
// stderr.
const ffmpeg = (ruta, filtro) => spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', PUBLICO + ruta, '-af', filtro, '-f', 'null', '-'], { encoding: 'utf8' }).stderr
const medir = (ruta) => {
  const integrada = Number(/I:\s+(-?[\d.]+) LUFS/.exec(ffmpeg(ruta, 'ebur128=framelog=quiet'))?.[1])
  return integrada > -70 ? integrada : Number(/mean_volume: (-?[\d.]+) dB/.exec(ffmpeg(ruta, 'volumedetect'))[1])
}
const medido = new Map()
// A cuántos LUFS queda un sonido: los de su `nivel`, más sus `dB` (el F-22,
// que suena más fuerte que los otros cazas).
const lufsDe = ({ nivel = 'medio', dB = 0 }) => NIVELES[nivel] + dB
const redondear = (x) => Math.round(x * 1000) / 1000
const gananciaDe = (ruta, lufs) => {
  if (!existsSync(PUBLICO + ruta)) {
    errores.push(`Falta ${ruta}`)
    return 1
  }
  if (!medido.has(ruta)) medido.set(ruta, medir(ruta))
  return redondear(Math.min(8, 10 ** ((lufs - medido.get(ruta)) / 20)))
}

// El sonido de un archivo, en valores absolutos, a MUESTRAS por segundo.
const muestras = (ruta) => leer(PUBLICO + ruta).map(Math.abs)
const enSegundos = (i) => Math.max(0, Math.round((i / MUESTRAS) * 1000) / 1000)
// Dónde golpea un efecto corto (un paso, un roce) o uno largo con `golpe`, en
// segundos: ElevenLabs los entrega con un poco de silencio antes, y el golpe
// tiene que caer en su cuadro. Es lo primero que llega a un tercio del pico,
// menos 10 ms para no comerse el ataque.
const ataqueDe = (ruta) => {
  if (!existsSync(PUBLICO + ruta)) return 0
  const x = muestras(ruta)
  const pico = x.reduce((a, b) => Math.max(a, b), 0)
  return enSegundos(x.findIndex((v) => v > pico / 3) - 0.01 * MUESTRAS)
}
const CORTO = 1
// Dónde suena más fuerte, en segundos: el centro de la décima de segundo más
// fuerte. En una pasada, cuando el caza pasa junto a la cámara.
const VENTANA = MUESTRAS / 10
const picoDe = (ruta) => {
  if (!existsSync(PUBLICO + ruta)) return 0
  const x = muestras(ruta)
  let suma = 0, mejor = 0, donde = 0
  for (let i = 0; i < x.length; i++) {
    suma += x[i] * x[i] - (i >= VENTANA ? x[i - VENTANA] ** 2 : 0)
    if (suma > mejor) [mejor, donde] = [suma, i - VENTANA / 2]
  }
  return enSegundos(donde)
}

// Cada sonido, por la ruta de su primera versión: sus versiones con su
// ganancia, su capa lejana si la tiene (`lejano`), dónde golpean si son cortos
// o lo pide su `golpe`, dónde suenan más fuerte si lo pide su `pico`, y cómo
// se repite. Queda al nivel con que se agregó primero; `escalaDe` dice cuánto
// subir o bajar uno que lo pide a otro (un motor de las escenas en el
// combate).
const crearSonidos = () => {
  const sonidos = {}
  const objetivo = {}
  const agregar = (ruta, sonido) => {
    const { variantes, tramo, segundos, bucle, fondo, pico, golpe, lejano } = sonido
    const rutas = variantesDe(ruta, variantes)
    const golpes = (golpe || segundos <= CORTO) && !bucle && !fondo ? rutas.map(ataqueDe) : []
    objetivo[ruta] ??= lufsDe(sonido)
    sonidos[ruta] ??= {
      r: rutas,
      g: rutas.map((r) => gananciaDe(r, objetivo[ruta])),
      ...(lejano && { l: lejanaDe(ruta), gl: gananciaDe(lejanaDe(ruta), objetivo[ruta]) }),
      ...(golpes.some(Boolean) && { o: golpes }),
      ...(pico && { p: rutas.map(picoDe) }),
      ...(tramo && { t: tramo }),
    }
    return ruta
  }
  const escalaDe = (ruta, sonido) => redondear(10 ** ((lufsDe(sonido) - objetivo[ruta]) / 20))
  return [sonidos, agregar, escalaDe]
}

// De qué lado de la cámara suena `donde` (u → [x, y, z], en metros) en la
// toma, cuadro a cuadro: una curva, [[cuadro, pan], …], sin los cuadros que
// caen a menos de RECTA de la línea entre los que quedan a sus lados.
const RECTA = 0.03
const panEnLaToma = (toma, { camara }, donde) => {
  const n = cuadrosDe(toma)
  const puntos = Array.from({ length: n + 1 }, (_, k) => [k, panDesde(camara(k / n), donde(k / n))])
  const quedan = [puntos[0]]
  for (let i = 1; i < n; i++) {
    const [x0, y0] = quedan.at(-1)
    const [x1, y1] = puntos[i + 1]
    const sobra = puntos.slice(x0 + 1, i + 1).every(([x, y]) => Math.abs(y0 + ((y1 - y0) * (x - x0)) / (x1 - x0) - y) <= RECTA)
    if (!sobra) quedan.push(puntos[i])
  }
  return [...quedan, puntos[n]]
}

// Solo lo que no es lo de siempre, para que el manifiesto pese poco.
const sinVacios = (objeto) => Object.fromEntries(Object.entries(objeto).filter(([, valor]) => valor !== undefined && valor !== false && valor !== 0))

const [sonidos, agregar, escalaDe] = crearSonidos()
const musica = (nombre) => agregar(rutaDeMusica(nombre), MUSICA[nombre])

const escenas = {}
for (const numero of ESCENAS) {
  const guion = await import(`../../src/lib/operacion-venganza/escena${numero}.js`)
  const { SONIDOS } = await import(`./escena${numero}/sonidos.mjs`)
  const { TOMAS_3D } = await import(`./escena${numero}/tomas.mjs`)
  const tomas = guion.TODAS ?? guion.TOMAS
  const lista = sonidosDe(tomas, SONIDOS)
  // El lado en que suena: el de sus pasos, o el de su `fuente` en la toma 3D.
  const panDe = (s, toma) => {
    if (s.pan || !s.fuente) return s.pan
    const donde = TOMAS_3D[toma.id]?.fuentes?.[s.fuente]
    if (donde) return panEnLaToma(toma, TOMAS_3D[toma.id], donde)
    errores.push(`La toma ${numero}/${toma.id} no dice dónde está ${s.fuente} (fuentes, en tomas.mjs)`)
  }
  escenas[numero] = Object.fromEntries(
    tomas.map((toma) => {
      const de = lista.filter((s) => s.toma === toma.id)
      const fondos = de.filter((s) => s.fondo)
      if (!fondos.some((s) => s.nombre.startsWith('ruido-'))) errores.push(`La toma ${numero}/${toma.id} no tiene ruido de fondo`)
      if (!fondos.some((s) => !s.nombre.startsWith('ruido-'))) errores.push(`La toma ${numero}/${toma.id} no tiene ambiente`)
      if (!de.some((s) => !s.fondo && !s.azar)) errores.push(`La toma ${numero}/${toma.id} no tiene movimiento`)
      const cancion = SONIDOS.find((s) => s.musica && (s.tomas ?? [s.toma]).includes(toma.id))?.musica
      const senales = de.map((s) =>
        sinVacios({
          s: agregar(rutaDeSonido(numero, s.nombre), s),
          c: s.cuadro,
          cs: s.cuadros,
          cada: s.cada,
          hasta: s.hasta,
          adentro: s.adentro,
          entra: s.entra,
          lejos: s.lejos,
          tono: s.tono,
          pan: panDe(s, toma),
          a: s.azar,
          b: s.bucle,
          f: s.fondo,
        }),
      )
      return [toma.id, sinVacios({ s: senales, m: cancion && musica(cancion) })]
    }),
  )
}

const nombres = Object.fromEntries(
  Object.entries(DEL_COMBATE).map(([nombre, sonido]) => {
    const ruta = agregar(sonido.ruta ?? rutaDeSonidoDeCombate(nombre), sonido)
    const escala = escalaDe(ruta, sonido)
    return [nombre, sinVacios({ s: ruta, b: sonido.bucle, f: sonido.fondo, n: escala !== 1 && escala })]
  }),
)
for (const nombre of ['combate-1', 'combate-2', 'combate-3']) nombres[nombre] = { s: musica(nombre), b: true }

// Las voces: una por línea con quien la diga, en la carpeta de su escena o
// nivel; las que dependen de cómo se juega, una por modo. Suenan las que ya
// estén grabadas.
const lineas = []
const conVoz = (clave, quien, texto) => {
  for (const [sufijo, dicho] of typeof texto === 'string' ? [['', texto]] : MODOS.map((modo) => [`-${modo}`, texto[modo]])) lineas.push({ clave: clave + sufijo, quien, texto: dicho })
}
for (const numero of ESCENAS) {
  const guion = await import(`../../src/lib/operacion-venganza/escena${numero}.js`)
  for (const toma of guion.TODAS ?? guion.TOMAS) toma.lineas.forEach((l, i) => l.quien && conVoz(`escena${numero}/${toma.id}-${i + 1}`, l.quien, l.texto))
}
for (const [nivel, { VISTAS, FINAL, GRITOS = {} }] of Object.entries(GUIONES_DE_NIVEL)) {
  VISTAS.forEach(({ lineas: dichas }, v) => dichas.forEach((l, i) => l.quien && conVoz(`nivel${nivel}/vista${v + 1}-${i + 1}`, l.quien, l.texto)))
  FINAL.forEach((l, i) => l.quien && conVoz(`nivel${nivel}/final-${i + 1}`, l.quien, l.texto))
  for (const [nombre, l] of Object.entries(GRITOS)) conVoz(`nivel${nivel}/${nombre}-1`, l.quien, l.texto)
}
const rutaDeVoz = (clave) => `/operacion-venganza/voces/${clave}.mp3`
const voces = Object.fromEntries(lineas.filter(({ clave }) => existsSync(PUBLICO + rutaDeVoz(clave))).map(({ clave }) => [clave, agregar(rutaDeVoz(clave), { nivel: 'alto' })]))
const celda = (texto) => `"${String(texto).replaceAll('"', '""')}"`
writeFileSync(
  new URL('./voces.csv', import.meta.url),
  ['archivo,quien,texto', ...lineas.map(({ clave, quien, texto }) => [`public${rutaDeVoz(clave)}`, quien, texto].map(celda).join(','))].join('\n') + '\n',
)

const [deNosotros, agregarDeNosotros] = crearSonidos()
const deLaFlota = Object.fromEntries(Object.entries(DE_NOSOTROS).map(([nombre, sonido]) => [nombre, { s: agregarDeNosotros(rutaDeSonidoDeNosotros(nombre), sonido), b: Boolean(sonido.bucle) }]))
deLaFlota.llegada = { s: agregarDeNosotros(rutaDeMusica('llegada'), MUSICA.llegada) }

if (errores.length) {
  console.error(errores.join('\n'))
  process.exit(1)
}
writeFileSync(`${PUBLICO}/operacion-venganza/sonidos.json`, JSON.stringify({ sonidos, escenas, nombres, voces }))
writeFileSync(`${PUBLICO}/sonidos/nosotros/sonidos.json`, JSON.stringify({ sonidos: deNosotros, nombres: deLaFlota }))
console.log(`${Object.keys(sonidos).length + Object.keys(deNosotros).length} sonidos, ${Object.keys(voces).length} de ${lineas.length} voces grabadas`)
