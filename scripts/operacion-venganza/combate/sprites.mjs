// Las hojas de los cazas del combate (src/lib/operacion-venganza/cazas.js):
// cada caza desde todos sus giros y alturas, con las llamas de los motores
// atrás. El F-14 de duck-one vuela con las alas barridas, como sale de la
// escena 3. Y la del portaaviones que navega en el mar, el de las escenas.
//
//   node scripts/operacion-venganza/combate/sprites.mjs
//
// Se corre a mano cuando cambia un caza, y las imágenes se commitean en
// public/operacion-venganza: pintarlas tarda y no entra al build.

import { marco } from '../pilotos/tres.mjs'
import { cerrarGpu } from '../pilotos/gpu.mjs'
import { ALAS_TOMCAT, CAZA_DUCK_ONE, CAZA_DUKE, CAZA_DUKY, CAZA_MOBY, barrerAlas } from '../pilotos/modelos.mjs'
import { portaaviones } from '../escena1/lugares.mjs'
import { escribir, pixel3dGpu, png, rejilla } from '../tiras.mjs'
import { ALTURAS, GIROS, LADO, LLENADO, PORTAAVIONES, RADIO, rutaDeCaza } from '../../../src/lib/operacion-venganza/cazas.js'

const CAZAS = { 'duck-one': barrerAlas(CAZA_DUCK_ONE, ALAS_TOMCAT.barridas), moby: CAZA_MOBY, duke: CAZA_DUKE, duky: CAZA_DUKY }

// `formas` desde cada giro y cada una de sus `alturas`, una fila por altura.
async function hoja(ruta, formas, encuadre, lado, alturas) {
  const celdas = Array.from({ length: lado * alturas.length }, () => Array(lado * GIROS).fill(null))
  for (const [fila, altura] of alturas.entries()) {
    for (let giro = 0; giro < GIROS; giro++) {
      const cuadro = rejilla(await pixel3dGpu(formas, { giro: giro * (360 / GIROS), altura }, lado, encuadre, LLENADO), lado)
      cuadro.forEach((linea, y) => linea.forEach((color, x) => (celdas[fila * lado + y][giro * lado + x] = color)))
    }
  }
  escribir(ruta, png([celdas]))
}

for (const [nombre, caza] of Object.entries(CAZAS)) await hoja(rutaDeCaza(nombre), caza, { c: marco(caza, true).c, radio: RADIO }, LADO, ALTURAS)

const { ruta, lado, alturas, centro, radio } = PORTAAVIONES
await hoja(ruta, portaaviones(), { c: [centro[0], centro[1], 0], radio }, lado, alturas)

await cerrarGpu()
