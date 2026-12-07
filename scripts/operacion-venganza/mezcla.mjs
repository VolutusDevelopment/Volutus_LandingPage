// La mezcla: lo que el navegador necesita para que suene todo, sin los textos
// con que se pidió cada sonido. Escribe dos manifiestos, que lee
// src/lib/audio.js:
//
// - public/operacion-venganza/sonidos.json: las escenas (cada toma, con sus
//   sonidos y su música), los sonidos por su nombre (el combate y la carga) y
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
import { COMUNES, NIVELES, rutaDeSonido, rutaDeSonidoDeCombate, sonidosDe, variantesDe } from './sonidos.mjs'
import { SONIDOS as DEL_COMBATE } from './combate/sonidos.mjs'
import { SONIDOS as DE_NOSOTROS, rutaDeSonidoDeNosotros } from './nosotros/sonidos.mjs'
import { MUSICA, rutaDeMusica } from './musica.mjs'
import { NIVELES as GUIONES_DE_NIVEL } from '../../src/lib/operacion-venganza/juego.js'
import { MODOS } from '../../src/lib/operacion-venganza/escena1.js'
import { CARGAS, PREGUNTA } from '../../src/lib/operacion-venganza/cargas.js'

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
const gananciaDe = (ruta, nivel) => {
  if (!existsSync(PUBLICO + ruta)) {
    errores.push(`Falta ${ruta}`)
    return 1
  }
  if (!medido.has(ruta)) medido.set(ruta, medir(ruta))
  return Math.round(Math.min(8, 10 ** ((NIVELES[nivel] - medido.get(ruta)) / 20)) * 1000) / 1000
}

// Cada sonido, por la ruta de su primera versión: sus versiones con su
// ganancia, y cómo se repite.
const crearSonidos = () => {
  const sonidos = {}
  const agregar = (ruta, { variantes, nivel = 'medio', tramo }) => {
    const rutas = variantesDe(ruta, variantes)
    sonidos[ruta] ??= { r: rutas, g: rutas.map((r) => gananciaDe(r, nivel)), ...(tramo && { t: tramo }) }
    return ruta
  }
  return [sonidos, agregar]
}

// Solo lo que no es lo de siempre, para que el manifiesto pese poco.
const sinVacios = (objeto) => Object.fromEntries(Object.entries(objeto).filter(([, valor]) => valor !== undefined && valor !== false && valor !== 0))

const [sonidos, agregar] = crearSonidos()
const musica = (nombre) => agregar(rutaDeMusica(nombre), MUSICA[nombre])

const escenas = {}
for (const numero of ESCENAS) {
  const guion = await import(`../../src/lib/operacion-venganza/escena${numero}.js`)
  const { SONIDOS } = await import(`./escena${numero}/sonidos.mjs`)
  const tomas = guion.TODAS ?? guion.TOMAS
  const lista = sonidosDe(tomas, SONIDOS)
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
  Object.entries(DEL_COMBATE).map(([nombre, sonido]) => [nombre, sinVacios({ s: agregar(sonido.ruta ?? rutaDeSonidoDeCombate(nombre), sonido), b: sonido.bucle, f: sonido.fondo })]),
)
for (const nombre of ['carga', 'combate-1', 'combate-2', 'combate-3']) nombres[nombre] = { s: musica(nombre), b: true }
// Lo de quienes caminan en la carga: son sonidos de las escenas (el chirrido
// de Duky, de la 11), y al voltearse, la ropa.
const deLaCarga = Object.values(CARGAS).flatMap(({ pasos, adorno, gira, corredores = [] }) => [pasos, adorno?.[0], gira, ...corredores.map((c) => c.pasos)])
for (const nombre of new Set([...deLaCarga, 'ropa'].filter(Boolean)))
  nombres[nombre] = sinVacios({ s: agregar(rutaDeSonido(11, nombre), COMUNES[nombre] ?? {}), b: COMUNES[nombre]?.bucle })

// Las voces: una por línea con quien la diga, en la carpeta de su escena o
// nivel; las que dependen de cómo se juega, una por modo. Suenan las que ya
// estén grabadas.
const lineas = []
const conVoz = (clave, quien, texto) => {
  for (const [sufijo, dicho] of typeof texto === 'string' ? [['', texto]] : MODOS.map((modo) => [`-${modo}`, texto[modo]])) lineas.push({ clave: clave + sufijo, quien, texto: dicho })
}
for (const [ruta, { quien }] of Object.entries(CARGAS)) if (quien) conVoz(`carga/${ruta.split('/carga-')[1]}`, quien, PREGUNTA)
for (const numero of ESCENAS) {
  const guion = await import(`../../src/lib/operacion-venganza/escena${numero}.js`)
  for (const toma of guion.TODAS ?? guion.TOMAS) toma.lineas.forEach((l, i) => l.quien && conVoz(`escena${numero}/${toma.id}-${i + 1}`, l.quien, l.texto))
}
for (const [nivel, { VISTAS, FINAL }] of Object.entries(GUIONES_DE_NIVEL)) {
  VISTAS.forEach(({ lineas: dichas }, v) => dichas.forEach((l, i) => l.quien && conVoz(`nivel${nivel}/vista${v + 1}-${i + 1}`, l.quien, l.texto)))
  FINAL.forEach((l, i) => l.quien && conVoz(`nivel${nivel}/final-${i + 1}`, l.quien, l.texto))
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
