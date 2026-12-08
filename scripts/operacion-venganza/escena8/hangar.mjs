// El F-22 de duky (pilotos/interiores.mjs), el caza experimental de la
// escena 8, con su tren de aterrizaje, sus armas y la cúpula que se abre.
// El hangar donde espera es el del Sitting Ducks (escena1/lugares.mjs).
//
// El caza va en sus metros (morro hacia +x, ruedas en `SUELO`) y duky, en
// unidades de pato a la escala `K` de la cabina.

import { el, placa } from '../pilotos/tres.mjs'
import { BOCA, FURTIVO, RAMPAS as C, ambos, hueso } from '../pilotos/modelos.mjs'
import { CABINAS, aCaza, avion, cabinaCon, conCupula } from '../pilotos/interiores.mjs'

const CFG = { ...CABINAS.duky }
CFG.avion = avion(CFG)
export const K = CFG.k
export const enCabina = (p) => aCaza(CFG, p)

// Bajo las ruedas, en metros del caza: con ellas, mide 5,08 m hasta la punta de las derivas.
export const SUELO = -1.9

// El cinturón del asiento: una correa a cada lado, del respaldo a la hebilla,
// en unidades de la cabina. Con `tira`, de 0 a 1, alguien acerca las puntas
// por delante; sueltas (0), cuelgan a los lados del asiento. No le dan la
// vuelta a duky, que es medio gordito: a él nunca le cierra.
const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)
const HOMBRO = (s) => [-1.25, 0.65, s * 0.6]
const COSTADO = (s) => [0.5, -0.45, s * 1.05]
const SUELTA = (s) => [-0.2, -1.3, s * 1.1]
const CASI = (s) => [1.45, -0.85, s * 0.42]
export const puntaDelCinturon = (s, tira) => enCabina(lerp(SUELTA(s), CASI(s), tira))
const cinturon = (tira) =>
  [1, -1].flatMap((s) => {
    const [hombro, costado, punta] = [enCabina(HOMBRO(s)), enCabina(COSTADO(s)), puntaDelCinturon(s, tira)]
    return [hueso(hombro, costado, 0.06 * K, C.grisOscuro), hueso(costado, punta, 0.06 * K, C.grisOscuro), el(punta, [0.03, 0.035, 0.035], C.gris)]
  })

// Rueda de proa bajo la cabina y las dos principales bajo las tomas de aire.
const TREN = [
  hueso([5.25, -0.6, 0], [5.25, SUELO + 0.3, 0], 0.07, C.grisOscuro),
  el([5.25, SUELO + 0.3, 0], [0.3, 0.3, 0.12], C.negro),
  ...ambos((s) => [hueso([-1.75, -0.8, s * 1.35], [-1.75, SUELO + 0.42, s * 1.6], 0.09, C.grisOscuro), el([-1.75, SUELO + 0.42, s * 1.7], [0.42, 0.42, 0.16], C.negro)]).flat(),
]

// Bajo las alas, cargado hasta el último soporte: bombas, misiles de a tres
// y uno en cada punta. Cada uno cuelga de su soporte, a 40 % de la cuerda
// del ala en diamante, que cae hacia la punta.
const bajoElAla = (z) => -0.08 - ((Math.abs(z) - 1.2) * 0.32) / 5.58
const ALA = (z) => {
  const ataque = 2.0 - 0.964 * (z - 1.2)
  const fuga = -6.85 + 0.455 * (z - 1.2)
  return ataque - (ataque - fuga) * 0.4
}
const soporte = (x, z, alto) => hueso([x, bajoElAla(z), z], [x, bajoElAla(z) - alto, z], 0.05, C.grisOscuro)
// Un misil con la punta hacia +x, en [x, y, z]; escena10/tomas.mjs lo dispara.
export const misil = ([x, y, z, largo]) => [
  hueso([x - largo, y, z], [x + largo, y, z], 0.08, C.blanco),
  el([x + largo, y, z], [0.18, 0.08, 0.08], C.boca),
  ...[[0, 1], [0, -1], [1, 0], [-1, 0]].map(([dy, dz]) => hueso([x - largo + 0.15, y, z], [x - largo + 0.05, y + dy * 0.18, z + dz * 0.18], 0.025, C.gris)),
]
const bomba = (x, y, z) => [
  el([x, y, z], [1.0, 0.24, 0.24], C.oliva),
  el([x + 0.75, y, z], [0.12, 0.17, 0.17], C.oro),
  ...[[0, 1], [0, -1], [1, 0], [-1, 0]].map(([dy, dz]) => hueso([x - 0.85, y, z], [x - 1.15, y + dy * 0.28, z + dz * 0.28], 0.03, C.oliva)),
]
const LADOS = ambos((s) => {
  const estacion = (z, alto) => [ALA(z), z * s, alto, bajoElAla(z)]
  const [b1, m3, b2, m2] = [estacion(2.6, 0.25), estacion(3.6, 0.15), estacion(4.6, 0.25), estacion(5.5, 0.15)]
  return {
    fijo: [...[b1, m3, b2, m2].map(([x, z, alto]) => soporte(x, z, alto)), ...bomba(b1[0], b1[3] - 0.5, b1[1]), ...bomba(b2[0], b2[3] - 0.5, b2[1])],
    // Cada misil [x, y, z, largo], de afuera hacia adentro: el de la punta,
    // los de a dos y los de a tres (uno abajo y dos a los lados, en su riel).
    misiles: [
      [ALA(6.7) - 0.2, bajoElAla(6.7) - 0.1, 6.85 * s, 1.0],
      ...[[0.14, -0.3], [-0.14, -0.3]].map(([dz, y]) => [m2[0], m2[3] + y, m2[1] + dz, 1.1]),
      ...[[0, -0.42], [0.2, -0.24], [-0.2, -0.24]].map(([dz, y]) => [m3[0], m3[3] + y, m3[1] + dz, 1.3]),
    ],
  }
})
const SOPORTES_Y_BOMBAS = LADOS.flatMap(({ fijo }) => fijo)
// Los doce misiles de a pares, uno de cada ala, en el orden en que los
// dispara: de adentro hacia afuera, primero los de abajo, junto al fuselaje.
export const MISILES = LADOS[0].misiles.flatMap((m, i) => [m, LADOS[1].misiles[i]]).reverse()

// Los dos cañones van en el techo de las tomas de aire, uno de cada lado,
// delante del borde de ataque del ala (en 2 m de x): sus tiros salen hacia
// adelante y nunca por encima del ala. El techo baja de la cabina (z 0,74)
// al borde (z 1,98). Al disparar se abre la compuerta, una tapa al ras de la
// piel que sube por su borde de adentro; cerrada no se ve, como en un caza
// furtivo. CANONES es la boca de cada uno, donde nacen el tiro y el fogonazo.
const techoDeLaToma = (z) => 0.34 - (0.34 * (Math.abs(z) - 0.74)) / 1.24
const PUERTA = { atras: 3.15, adelante: 3.85, adentro: 1.02, afuera: 1.36 }
const ABRE_GRADOS = 65
const enElTecho = (x, z, s, sobre = 0) => [x, techoDeLaToma(z) + sobre, s * z]
export const CANONES = ambos((s) => enElTecho(PUERTA.adelante + 0.04, 1.19, s, 0.05))
const compuerta = (s, abre) => {
  const { atras, adelante, adentro, afuera } = PUERTA
  const ancho = afuera - adentro
  const inclinada = Math.atan2(techoDeLaToma(afuera) - techoDeLaToma(adentro), ancho)
  const giro = inclinada + (ABRE_GRADOS * Math.PI * abre) / 180
  const borde = (x) => [x, techoDeLaToma(adentro) + ancho * Math.sin(giro), s * (adentro + ancho * Math.cos(giro))]
  const hueco = [[atras, adentro], [adelante, adentro], [adelante, afuera], [atras, afuera]].map(([x, z]) => enElTecho(x, z, s, 0.012))
  return [
    placa(hueco, 0.01, C.negro, { flat: BOCA }),
    hueso(enElTecho(atras + 0.1, 1.19, s, -0.01), CANONES[s > 0 ? 0 : 1], 0.05, C.grisOscuro),
    placa([enElTecho(atras, adentro, s, 0.02), enElTecho(adelante, adentro, s, 0.02), borde(adelante), borde(atras)], 0.03, FURTIVO),
  ]
}
// Las puntas de las alas, donde lleva sus luces rojas (pilotos/modelos.mjs):
// de ahí sale el vapor cuando tira fuerte.
export const PUNTAS = ambos((s) => [-3.85, -0.32, s * 6.8])

// El caza en sus metros, sin duky, que va aparte con sus patas: la cúpula
// abierta `cupula` grados, el cinturón tirado `cinturon` (suelto, si no),
// sin `motor`, con la tobera apagada (las estelas son las formas con luz
// propia), sin los primeros `disparados` misiles, sin `armas` cuando ya las
// gastó contra quien juega, las compuertas de los cañones abiertas
// `canones` (de 0 a 1) y con el tablero en el instante `t` de la toma.
export const caza = ({ cupula = 0, cinturon: tira = 0, motor = false, tren = true, armas = true, disparados = 0, canones = 0, t = 0 } = {}) => [
  ...cabinaCon({ ...conCupula(CFG, cupula), t }, []).filter((f) => motor || !f.luz),
  ...cinturon(tira),
  ...(armas ? [...SOPORTES_Y_BOMBAS, ...MISILES.slice(disparados).flatMap(misil)] : []),
  ...(canones > 0 ? [1, -1].flatMap((s) => compuerta(s, canones)) : []),
  ...(tren ? TREN : []),
]
