// Las tiras de las pantallas de carga (src/lib/operacion-venganza/cargas.js),
// menos la de duck-one, que pinta escena1/sprites.mjs. Cada personaje de tres
// cuartos, como en sus láminas (cargas.mjs), y cada marinero en su toma.
//
//   node scripts/operacion-venganza/cargas/sprites.mjs [mira|celebra]
//
// Con `mira`, solo las tiras de cuando quien camina se detiene y le habla de
// frente a quien juega, del mismo tamaño que su caminata: el almirante
// pregunta con su gesto, y los demás hablan. Con `celebra`, las de cuando
// responde, de `FESTEJO` cuadros que empiezan y terminan en reposo:
// el almirante asiente con las manos atrás, Duky gira sobre sí mismo y nada
// más, duck-one se cuadra y saluda de más, Duke se mira al espejo y Moby
// fuma.
//
// Se corre a mano y las imágenes se commitean en public/operacion-venganza.

import { el, marco, transformar } from '../pilotos/tres.mjs'
import { cerrarGpu } from '../pilotos/gpu.mjs'
import { DUCK_ONE, MOBY_H, MOBY_TORSO, RAMPAS as C, mobyCabeza } from '../pilotos/modelos.mjs'
import { PERSONAJES, dukyFigura, figura, pDuckOne, pMoby } from '../pilotos/cuerpos.mjs'
import { ALMIRANTE, MANOS_ATRAS, OFICIOS, almiranteCabeza, almiranteTronco, corre, curva, pAlmirante, suave } from '../escena1/personajes.mjs'
import { escribir, pixel3dGpu, png, rejilla } from '../tiras.mjs'
import { CARGAS, CUADROS, FESTEJO, LADO, rutaDe } from '../../../src/lib/operacion-venganza/cargas.js'

const TRES_CUARTOS = { giro: -40, altura: 8 }
const fases = (pose) => Array.from({ length: CUADROS }, (_, k) => pose(k / CUADROS))
const andando = (archivo) => fases(PERSONAJES.find((p) => p.archivo === archivo).andando)

const DE_FRENTE = { giro: 0, altura: 8 }
const encuadreDe = (figura) => ((m) => ({ c: m.c, radio: m.radio * 0.9 }))(marco(figura))

const tira = async (ruta, figuras, toma, encuadre = encuadreDe(figuras[0])) => {
  const celdas = []
  for (const figura of figuras) celdas.push(rejilla(await pixel3dGpu(figura, toma, LADO, encuadre), LADO))
  escribir(ruta, png(celdas))
}

// Duky sin las patas naranjas: la sombra sube a donde queda el cuerpo.
const sinPatas = (figura) => figura.filter((forma) => !(forma.pata && forma.rampa)).map((forma) => (forma.pata ? { ...forma, c: [forma.c[0], forma.c[1] + 0.3, forma.c[2]] } : forma))

const FIGURAS = {
  '/operacion-venganza/carga-duke': andando('duke'),
  '/operacion-venganza/carga-moby-duck': andando('moby-duck'),
  '/operacion-venganza/carga-duky': [sinPatas(dukyFigura({}))],
  '/operacion-venganza/carga-almirante': fases((u) => ALMIRANTE.andando(u * 2)),
}

const hablando = (archivo) => fases(PERSONAJES.find((p) => p.archivo === archivo).hablando)
const MIRAN = {
  '/operacion-venganza/carga-duck-one': [andando('duck-one')[0], hablando('duck-one')],
  '/operacion-venganza/carga-duke': [FIGURAS['/operacion-venganza/carga-duke'][0], hablando('duke')],
  '/operacion-venganza/carga-moby-duck': [FIGURAS['/operacion-venganza/carga-moby-duck'][0], hablando('moby-duck')],
  '/operacion-venganza/carga-duky': [FIGURAS['/operacion-venganza/carga-duky'][0], hablando('duky').map(sinPatas)],
  '/operacion-venganza/carga-almirante': [FIGURAS['/operacion-venganza/carga-almirante'][0], fases(ALMIRANTE.gestos.find((g) => g.nombre === 'pregunta').pose)],
}

// El festejo, de u = 0 a 1, los dos en reposo.
const festejo = (pose) => Array.from({ length: FESTEJO }, (_, k) => pose(k / (FESTEJO - 1)))
const vaiven = (u, veces) => Math.sin(u * Math.PI * 2 * veces)
const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)
const gesto = (archivo, nombre) => PERSONAJES.find((p) => p.archivo === archivo).gestos.find((g) => g.nombre === nombre).pose

// Dos cabeceos lentos, conforme, con los ojos entornados.
const asiente = (u) => {
  const cabeza = transformar([0, 0, -14 * curva(u) * Math.abs(vaiven(u, 1))], [0.1, 0.1, 0]).formas(almiranteCabeza({ abre: 0.25 }))
  return figura(pAlmirante, { tronco: almiranteTronco(cabeza), manos: MANOS_ATRAS, sinSombra: true })
}

// Un salto para juntar los talones, el pecho afuera y la mano en la frente,
// tiesa hasta temblar; la otra, pegada al costado.
const seCuadra = (u) => {
  const g = curva(u)
  const talonazo = u < 0.24 ? 0.22 * Math.sin((u / 0.24) * Math.PI) : 0
  return figura(pDuckOne, {
    tronco: DUCK_ONE,
    manos: { 1: lerp(pDuckOne.reposo(1), [0.6, 1.15 + 0.05 * vaiven(u, 7) * g, 0.6], g), [-1]: [0, -1.3, -1.02] },
    salto: talonazo,
    inclina: 8 * g,
  })
}

// Una vuelta entera en el lugar, sin cambiar la cara.
const gira = (u) => transformar([0, 360 * suave(u), 0], [-0.1, 0, 0]).formas(sinPatas(dukyFigura({})))

// El espejo sale y vuelve con la mano: en reposo, nada en ella.
const alEspejo = (u) => (u > 0 && u < 1 ? gesto('duke', 'al espejo')(u) : andando('duke')[0])

// Una calada larga (la brasa se aviva) y el humo, de a bocanadas grandes por
// el pico, hacia un lado, con la mano que sostiene el puro.
const BRASA = [1.6, -0.32, -0.89]
const PICO = [MOBY_H[0] + 1.3, MOBY_H[1] - 0.2, -0.3]
const fuma = (u) => {
  const g = curva(u)
  const calada = suave(u / 0.4) * (1 - suave((u - 0.45) / 0.1))
  const bocanadas = [0, 1, 2]
    .map((i) => (u - 0.48 - i * 0.12) / 0.3)
    .filter((k) => k > 0 && k < 1)
    .map((k) => el([PICO[0] + 0.2 * k, PICO[1] + 1.2 * k, PICO[2] - 0.6 * k], Array(3).fill(0.12 + 0.18 * k), C.humo))
  return figura(pMoby, {
    tronco: [...MOBY_TORSO, ...mobyCabeza({ t: u * 8, humea: false })],
    manos: { 1: pMoby.reposo(1), [-1]: lerp(pMoby.reposo(-1), [1.25, -0.35, -0.85], g) },
    extra: [...(calada > 0.1 ? [el(BRASA, Array(3).fill(0.08 + 0.08 * calada), C.naranja, { flat: '#ffb03a', brilla: true })] : []), ...bocanadas],
    inclina: 4 * calada,
  })
}

const CELEBRAN = {
  '/operacion-venganza/carga-duck-one': [andando('duck-one')[0], festejo(seCuadra)],
  '/operacion-venganza/carga-duke': [MIRAN['/operacion-venganza/carga-duke'][0], festejo(alEspejo)],
  '/operacion-venganza/carga-moby-duck': [MIRAN['/operacion-venganza/carga-moby-duck'][0], festejo(fuma)],
  '/operacion-venganza/carga-duky': [MIRAN['/operacion-venganza/carga-duky'][0], festejo(gira)],
  '/operacion-venganza/carga-almirante': [MIRAN['/operacion-venganza/carga-almirante'][0], festejo(asiente)],
}

const POSES = { mira: MIRAN, celebra: CELEBRAN }
const pose = process.argv[2]
if (POSES[pose]) {
  for (const [ruta, [camina, figuras]] of Object.entries(POSES[pose])) await tira(rutaDe(CARGAS[ruta].tira, pose), figuras, DE_FRENTE, encuadreDe(camina))
} else {
  for (const [ruta, figuras] of Object.entries(FIGURAS)) await tira(CARGAS[ruta].tira, figuras, TRES_CUARTOS)
  for (const { tira: ruta, oficio, giro, altura } of CARGAS['/operacion-venganza/carga-marineros'].corredores)
    await tira(ruta, fases((u) => corre(OFICIOS[oficio], u)), { giro, altura })
}

await cerrarGpu()
