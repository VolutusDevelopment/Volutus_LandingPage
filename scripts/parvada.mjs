// La parvada de /nosotros, mirada en pantalla: cada vez que sale, se ve cruzar.
//
//   node scripts/parvada.mjs        cada caso una vez
//   node scripts/parvada.mjs 5      cada caso cinco veces
//
// Necesita el sitio servido en http://127.0.0.1:8787 (otra dirección va en
// BASE_URL) y Chromium y WebKit de Playwright, como scripts/verificar.mjs.
//
// **Por qué en píxeles y no en el DOM.** La parvada puede tener `.vuela`, su
// animación corriendo y sus cajas avanzando, y aun así no verse: tapada, fuera
// del recorte de la lámina o sin pintar. Aquí no se mira ninguna clase para
// juzgar: se cuentan en capturas de la pantalla los píxeles del verde de la
// cabeza del pato (`v` en lib/pato.js), un verde que el atardecer no tiene. El
// DOM solo dice cuándo salió, para empezar a mirar.
//
// Desde que sale, durante `MIRAR` ms, cada captura tiene que mostrar patos, y
// cada una, más a la derecha que la anterior. Cada fallo deja sus capturas
// en una carpeta temporal, para verlo.

import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { chromium, webkit } from 'playwright'

import { COLORES } from '../src/lib/pato.js'

const BASE = process.env.BASE_URL ?? 'http://127.0.0.1:8787'
const VECES = Number(process.argv[2] ?? 1)

// Cuánto se mira desde que sale, cada cuánto se captura y desde cuándo tiene
// que verse: al salir, solo asoma la cabeza del primero en el borde izquierdo.
const MIRAR = 8000
const CADA = 500
const ENTRADA = 1000

// Los anchos de verificar.mjs: S es un iPhone; M y L, un iPad de pie y
// apaisado; XL, el escritorio. Los de iPhone y iPad, también en WebKit. Cada
// uno con la densidad de su pantalla: a 1 px por px CSS, el pato del teléfono
// mide 12 px y su cabeza se funde con el cielo.
const ANCHOS = [
  ['S', 390, 844, 3],
  ['M', 820, 1180, 2],
  ['L', 1180, 820, 2],
  ['XL', 1440, 900, 2],
]
const EN_WEBKIT = ['S', 'M', 'L']

const [R, G, B] = COLORES.v.match(/\w\w/g).map((h) => parseInt(h, 16))

const pausaArriba = (pagina) =>
  pagina.evaluate(() => document.querySelector('.atardecer-pausa').getBoundingClientRect().top + scrollY)
const irA = (pagina, top, behavior = 'instant') => pagina.evaluate(([top, behavior]) => scrollTo({ top, behavior }), [top, behavior])
const salio = (pagina) => pagina.waitForSelector('.parvada.vuela', { state: 'attached', timeout: 10000 }).then(() => true, () => false)

// Las dos maneras de ver salir la parvada: bajando desde el último socio hasta
// la pausa, con el encaje, y recargando en la pausa.
const CASOS = {
  async bajando(pagina) {
    await pagina.goto(BASE + '/nosotros', { waitUntil: 'load' })
    const pausa = await pausaArriba(pagina)
    await irA(pagina, pausa - (await pagina.evaluate(() => innerHeight)))
    await pagina.waitForTimeout(800)
    await irA(pagina, pausa, 'smooth')
  },
  async recargando(pagina) {
    await pagina.goto(BASE + '/nosotros', { waitUntil: 'load' })
    await irA(pagina, await pausaArriba(pagina))
    // Hasta que el navegador guarda el scroll, recargar vuelve arriba.
    await pagina.waitForTimeout(800)
    await pagina.reload()
  },
}

// Los píxeles verdes de una captura y dónde están el primero y el último.
const analista = await (await chromium.launch()).newPage()
const verdes = (png) =>
  analista.evaluate(
    async ([b64, [r, g, b]]) => {
      const imagen = await createImageBitmap(await (await fetch('data:image/png;base64,' + b64)).blob())
      const lienzo = new OffscreenCanvas(imagen.width, imagen.height)
      const contexto = lienzo.getContext('2d', { willReadFrequently: true })
      contexto.drawImage(imagen, 0, 0)
      const datos = contexto.getImageData(0, 0, imagen.width, imagen.height).data
      let cuantos = 0
      let izquierda = Infinity
      let derecha = -1
      for (let i = 0; i < datos.length; i += 4) {
        if (Math.abs(datos[i] - r) + Math.abs(datos[i + 1] - g) + Math.abs(datos[i + 2] - b) > 60) continue
        const x = (i / 4) % imagen.width
        cuantos++
        izquierda = Math.min(izquierda, x)
        derecha = Math.max(derecha, x)
      }
      return { cuantos, izquierda, derecha }
    },
    [png.toString('base64'), [R, G, B]],
  )

// Mira la parvada desde que sale. Devuelve lo que falló, o nada.
async function mirar(navegador, caso, opciones) {
  const contexto = await navegador.newContext(opciones)
  const pagina = await contexto.newPage()
  await CASOS[caso](pagina)
  if (!(await salio(pagina))) {
    await contexto.close()
    return 'la parvada no salió'
  }
  const fotos = []
  const inicio = Date.now()
  while (Date.now() - inicio < MIRAR) {
    const png = await pagina.screenshot()
    fotos.push({ ms: Date.now() - inicio, png, ...(await verdes(png)) })
    await pagina.waitForTimeout(CADA)
  }
  await contexto.close()

  const sinPatos = fotos.filter(({ ms, cuantos }) => ms >= ENTRADA && !cuantos)
  // El de más adelante cruza la pantalla en 24 s: de una captura a la otra,
  // a medio segundo o más, avanza al menos 8 px CSS.
  const conPatos = fotos.filter(({ cuantos }) => cuantos)
  const quietos = conPatos.filter((foto, i) => i && foto.derecha <= conPatos[i - 1].derecha)
  const segundos = (fotos) => fotos.map(({ ms }) => (ms / 1000).toFixed(1)).join(', ')
  const fallo = sinPatos.length
    ? `sin patos a la vista a los ${segundos(sinPatos)} s`
    : quietos.length && `los patos no avanzaron a los ${segundos(quietos)} s`
  if (!fallo) return

  const carpeta = mkdtempSync(join(tmpdir(), 'parvada-'))
  for (const { ms, png } of fotos) writeFileSync(join(carpeta, `${String(ms).padStart(5, '0')}ms.png`), png)
  return `${fallo} (capturas en ${carpeta})`
}

// Cada vuelta espera a la anterior: todas a la vez, las capturas se atrasan
// segundos y entre una y otra no hay cómo ver el vuelo.
const chrome = await chromium.launch({ channel: 'chromium' })
const safari = await webkit.launch()
let veces = 0
const fallos = []
for (let vez = 0; vez < VECES; vez++) {
  const pruebas = []
  for (const caso of Object.keys(CASOS)) {
    for (const [nombre, width, height, deviceScaleFactor] of ANCHOS) {
      const opciones = { viewport: { width, height }, deviceScaleFactor }
      pruebas.push([`${caso} ${nombre}`, mirar(chrome, caso, opciones)])
      if (EN_WEBKIT.includes(nombre))
        pruebas.push([`${caso} ${nombre} webkit`, mirar(safari, caso, { ...opciones, isMobile: true, hasTouch: true })])
    }
  }
  for (const [nombre, prueba] of pruebas) {
    const fallo = await prueba
    console.log(`${fallo ? '✗' : '✓'} ${nombre}${fallo ? `: ${fallo}` : ''}`)
    if (fallo) fallos.push(nombre)
  }
  veces += pruebas.length
}
await Promise.all([chrome.close(), safari.close(), analista.context().browser().close()])

if (fallos.length) {
  console.error(`\n${fallos.length} de ${veces} veces la parvada salió y no se vio cruzar`)
  process.exit(1)
}
console.log(`\nlas ${veces} veces la parvada se vio cruzar`)
