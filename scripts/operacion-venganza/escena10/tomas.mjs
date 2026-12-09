// Las tomas de la escena 10, en 3D: qué se ve en el instante u ∈ [0, 1) y desde
// dónde, como las de la escena 9 (escena9/tomas.mjs), de donde salen las
// cámaras de la pelea y la pantalla de la sala. El guion, con sus líneas,
// está en src/lib/operacion-venganza/escena10.js; el indicador de munición y
// la marca de quien juega, en visor.mjs.
//
// Duky tira todo lo que tiene y no le da a quien juega: cada ráfaga va a donde
// estaba, y quien juega ya no está. Gasta además los misiles que le quedan,
// de a pares, y una bomba que revienta, como en el juego, todo con las armas
// de verdad (pilotos/proyectiles.mjs), que salen de donde las lleva el caza.
// Cada toma es un plano: desde la cabina, como en las láminas v15
// (pilotos/cabinas.mjs), con el indicador de munición, o desde afuera, detrás
// del caza. Sin balas, duky chilla como el pato de hule que es, vuelve al
// portaaviones en una S partida y se calma: primero exhala y después inhala.
// En la sala, la cámara de duky se corta, moby llora y la cámara sigue a cada
// uno a lo suyo hasta una esquina.

import { MAR, portaaviones, poner } from '../escena1/lugares.mjs'
import * as M from '../pilotos/modelos.mjs'
import { PERSONAJES, dukeAbierto, dukyFigura, espejoDeMano, figura, manosAndando, pDuckOne, pDuke, pMoby } from '../pilotos/cuerpos.mjs'
import { recoge } from '../pilotos/recoge.mjs'
import { silaba, suave } from '../escena1/personajes.mjs'
import { duckOne, sentar } from '../escena2/patoon.mjs'
import { ASIENTOS, fase, giroHacia, girar, recorrido, reunion } from '../escena2/reunion.mjs'
import { ALTURA, caraQueJadea, conDuky, nubes } from '../escena8/tomas.mjs'
import { CANONES, MISILES, enCabina } from '../escena8/hangar.mjs'
import { ASIENTO, BISEL, DE_FRENTE, DONDE, FILA, MONITORES, MORRO, dentro, dukyFeliz, enManiobra, marcar, persecucion, radar } from '../escena9/tomas.mjs'
import { bala, bombaQueRevienta, fogonazo, misilEnVuelo } from '../pilotos/proyectiles.mjs'
import { EN_CABINA, aSuDistancia, alargar, proyectar } from '../tiras.mjs'
import { aLoLejos, municion } from './visor.mjs'
import { TOMAS } from '../../../src/lib/operacion-venganza/escena10.js'
import { cuadrosDe } from '../../../src/lib/operacion-venganza/escena1.js'

const sum = (a, b) => a.map((v, i) => v + b[i])
const res = (a, b) => a.map((v, i) => v - b[i])
const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)
const entre = (a, b, k) => a + (b - a) * k
const tramo = (u, a, b) => suave((u - a) / (b - a))
const fija = (ojo, mira, campo) => () => [ojo, mira, campo]
const vuelta = (u) => (u % 1) * Math.PI * 2
const ciclo = (u) => ((u % 1) + 1) % 1
const lejos = ([ojo], punto) => Math.hypot(...res(punto, ojo))
const juntos = (...quienes) => (u) => Object.assign({}, ...quienes.map((q) => q(u)))

const [DUCK_ONE, , DUKE] = PERSONAJES

// Lo que dura la tira de una toma, en segundos.
const segundosDe = (id) => {
  const toma = TOMAS.find((t) => t.id === id)
  return (cuadrosDe(toma) * toma.ms) / 1000
}

// ── Duky, de hule ────────────────────────────────────────────────────────

// Aplasta sus formas `escala` ([x, y, z]) desde `pivote`: el hule cede.
// Aproximado: cada elipsoide conserva su giro y estira sus radios.
const aplastar = (formas, escala, pivote) => {
  const ida = (p) => sum(pivote, res(p, pivote).map((v, i) => v * escala[i]))
  const vuelve = (p) => sum(pivote, res(p, pivote).map((v, i) => v / escala[i]))
  return formas.map((f) => {
    const g =
      f.k === 'e'
        ? { ...f, c: ida(f.c), r: f.r.map((r, i) => r * Math.hypot(...[0, 1, 2].map((j) => f.M[j][i] * escala[j]))) }
        : { ...f, centro: ida(f.centro), tris: f.tris.map((t) => ({ ...t, a: ida(t.a), b: ida(t.b), c: ida(t.c) })) }
    if (f.pinta) g.pinta = (p, n) => f.pinta(vuelve(p), n)
    return g
  })
}
// Desinflado en `k` (0, como siempre; 1, la mitad de alto y más ancho),
// sentado.
const desinflado = (formas, k) => aplastar(formas, [1 + 0.3 * k, 1 - 0.5 * k, 1 + 0.3 * k], ASIENTO)

// Sin `armas` después del ataque: las gastó todas contra quien juega. Antes,
// sin los misiles ya `disparados` y con las compuertas de los cañones
// abiertas `canones`.
const enElCaza = (piloto, { armas = true, disparados = 0, canones = 0, t = 0 } = {}) => conDuky({ motor: true, tren: false, armas, disparados, canones, t }, piloto).filter((f) => !f.vidrio)
// Mientras tiene balas, va feliz como en la escena 9.
const feliz = (u) => dukyFeliz(u, 6)
const DE_HULE = conDuky({ motor: true, tren: false, armas: false }, dukyFigura({}))

// ── Las maniobras ────────────────────────────────────────────────────────

// Una maniobra da, en el instante u, el alabeo, el rumbo y el cabeceo del caza
// en grados (enManiobra, escena9/tomas.mjs).
const NIVELADO = () => ({})
// Alabea `grados` de un lado al otro y tira del morro `tirones` veces.
const virajes = (grados, tirones = 1) => (u) => ({ alabeo: grados * Math.sin(vuelta(u)), cabeceo: 12 * Math.sin(vuelta(u) * tirones * 2) })

// Una cámara amarrada a la cabina, en sus unidades (pilotos/interiores.mjs)
// como las de las láminas v15: vira con el caza.
const aBordo = (maniobra, [ojo, mira, campo]) => (u) => {
  const T = enManiobra(maniobra(u))
  return [T.punto(enCabina(ojo)), T.punto(enCabina(mira)), campo, res(T.punto([0, 1, 0]), T.punto([0, 0, 0]))]
}
const CAMARAS = {
  // Sobre la nuca de duky: su cabeza y, delante, quien juega.
  detras: [[-0.9, 1.6, 0], [6, 0.6, 0], 80],
  tablero: [[3.4, 1.0, 0], [0, 0.1, 0], 85],
  tresCuartos: [[2.8, 0.8, -1.2], [0, 0.1, 0.1], 80],
  // Por encima de su cabeza: el tablero, la cúpula y, delante, quien juega,
  // con la cabeza de duky chica, abajo.
  encima: [[-1.6, 2.3, 0], [8, 2.4, 0], 70],
}

// ── Los tiros ────────────────────────────────────────────────────────────

// Quien juega, a 140 m, en una curva que se cierra más con cada `nervio`.
const blanco = (nervio) => (u) => sum(ALTURA, [140, 30 + (8 + 4 * nervio) * Math.sin(vuelta(u) * (nervio + 1)), (24 + 6 * nervio) * Math.sin(vuelta(u) * nervio + 1)])
const QUIETO = blanco(1)
const NERVIOSO = blanco(2)
const SIN_DESCANSO = blanco(4)

// Una ráfaga: `tiros` por vuelta, que se turnan los `canones` (los del techo
// de las tomas de aire, escena8/hangar.mjs), y `desvio(k, t)`, lo que el tiro
// k, disparado en el instante t, se aparta de quien juega, en metros (y, z).
// Cada tiro va hacia donde apuntó y sigue de largo: quien juega ya se movió.
// Tarda VIAJE (en u) en llegar; al salir, su fogonazo. Solo los que salen
// antes de `hasta` en cada vuelta, y los disparados desde `desde`.
const VIAJE = 0.25
const rafaga = ({ tiros, objetivo, desvio, hasta = 1, desde = -Infinity, canones = CANONES }) => (u, T, camara) =>
  Array.from({ length: tiros }, (_, k) => {
    const sale = k / tiros
    if (sale >= hasta) return []
    const vuela = ciclo(u - sale)
    const s = vuela / VIAJE
    if (s > 1.6 || u - vuela < desde) return []
    const boca = T.punto(canones[k % canones.length])
    const destino = sum(objetivo(sale), [0, ...desvio(k, u - vuela)])
    return [...bala(lerp(boca, destino, (s + 0.18) ** 2), lerp(boca, destino, s ** 2), camara), ...(s < 0.15 ? fogonazo(boca, res(destino, boca), camara) : [])]
  }).flat()

// Abanicos que giran: cada tiro, en un rayo de una estrella de `puntas`.
const ORO = Math.PI * (3 - Math.sqrt(5))
const estrella = (puntas, radio) => (k) => {
  const a = (k % puntas) * ((Math.PI * 2) / puntas) + Math.floor(k / puntas) * ORO
  return [radio * Math.sin(a), radio * Math.cos(a)]
}
// Una espiral que se abre.
const espiral = (k) => [(6 + (k % 9) * 2.5) * Math.sin(k * ORO), (6 + (k % 9) * 2.5) * Math.cos(k * ORO)]

// ── El derroche ──────────────────────────────────────────────────────────

// Los misiles que le quedan salen de a pares, de adentro hacia afuera
// (MISILES): el primero lo gastó en la escena 9. Cada toma que dispara dice
// su `maniobra`, su `objetivo`, cuándo sale cada par (`salvas`, en segundos),
// los pares que salieron `antes` y cuándo sale cada bomba que revienta
// (`racimos`). Cada misil cae de su riel SUELTA s y se enciende.
export const SUELTA = 0.3
const DE_LA_ESCENA_9 = 1
export const LLUVIA = { maniobra: virajes(40, 2), objetivo: NERVIOSO, segundos: segundosDe('lluvia'), salvas: [0.4, 1.3, 2.2], antes: DE_LA_ESCENA_9, racimos: [1.7] }
export const COLA = { maniobra: virajes(35, 2), objetivo: SIN_DESCANSO, segundos: segundosDe('cola'), salvas: [0.5, 1.6], antes: DE_LA_ESCENA_9 + 3, racimos: [] }
const TODOS = () => MISILES.length
const disparados = ({ segundos, salvas, antes }) => (u) => 2 * (antes + salvas.filter((sale) => sale <= u * segundos).length)
const misiles = ({ maniobra, objetivo, segundos, salvas, antes }) => (u, camara) =>
  salvas.flatMap((sale, i) => {
    const t = u * segundos - sale
    if (t < 0 || t > SUELTA + 0.9) return []
    const T = enManiobra(maniobra(sale / segundos))
    const adelante = res(T.punto([1, 0, 0]), T.punto([0, 0, 0]))
    return [0, 1].flatMap((lado) => misilEnVuelo(T.punto(MISILES[2 * (antes + i) + lado].slice(0, 3)), objetivo(sale / segundos), t, 600 / segundos, { suelta: SUELTA, adelante, camara }))
  })

// El arma prototipo: una bomba verde que sale del morro hacia donde estaba
// quien juega, frena y a los `REVIENTA` s revienta en un anillo de `PUNTAS`
// esquirlas al rojo, como en el juego (combate.js).
export const REVIENTA = 0.45
const PUNTAS = 12
const racimos = ({ maniobra, objetivo, segundos, racimos: cuando }) => (u, T, camara) =>
  cuando.flatMap((sale) => {
    const t = u * segundos - sale
    return t < 0 || t > REVIENTA + 0.6 ? [] : bombaQueRevienta(enManiobra(maniobra(sale / segundos)).punto(MORRO), objetivo(sale / segundos), t, camara, { revienta: REVIENTA, n: PUNTAS })
  })
const derrocha = (derroche, balas) => (u, T, camara) => [...balas(u, T, camara), ...misiles(derroche)(u, camara), ...racimos(derroche)(u, T, camara)]

// ── El ataque ────────────────────────────────────────────────────────────

// Desde la cabina: la maniobra, la ráfaga, quien juega, las balas que
// quedan, de `municiones[0]` (en u = `empieza`) a `municiones[1]` (en u = 1),
// el `piloto` en el instante u, los misiles que ya `disparo` y las compuertas
// abiertas `canones(u)`.
const cabina = ({ maniobra = NIVELADO, camara = 'encima', objetivo = QUIETO, dispara, municiones: [desde, hasta], empieza = 0, piloto = feliz, disparo = TODOS, canones = () => 1 }) => {
  const cam = aBordo(maniobra, CAMARAS[camara])
  return {
    abre: EN_CABINA,
    escena: (u) => {
      const T = enManiobra(maniobra(u))
      return [MAR, ...nubes(u), ...T.formas(enElCaza(piloto(u), { disparados: disparo(u), canones: canones(u), t: u })), ...(dispara ? dispara(u, T, cam(u)) : [])]
    },
    camara: cam,
    encima: (celdas, u, modo, distancias) => {
      marcar(cam, objetivo, EN_CABINA)(celdas, u, modo, distancias)
      municion(celdas, u, desde + (hasta - desde) * Math.min(1, Math.max(0, (u - empieza) / (1 - empieza))))
    },
  }
}

// Desde afuera, detrás del caza, con las compuertas abiertas: el caza entero
// y quien juega delante.
const afuera = ({ maniobra, objetivo, dispara, camara, disparo }) => {
  const cam = (u) => camara(enManiobra(maniobra(u)))
  return {
    escena: (u) => {
      const T = enManiobra(maniobra(u))
      return [MAR, ...nubes(u), ...T.formas(conDuky({ motor: true, tren: false, disparados: disparo(u), canones: 1 }, feliz(u))), ...dispara(u, T, cam(u))]
    },
    camara: cam,
    encima: marcar(cam, objetivo),
    // Dónde suenan su motor y sus armas (sonidos.mjs).
    fuentes: { duky: (u) => enManiobra(maniobra(u)).punto([0, 0, 0]) },
  }
}

// Los patrones son más largos que su vuelta y siguen al mismo ritmo antes de
// u = 0 (alargar): empiezan con estrellas de tres puntas y se complican.
const PATRONES = rafaga({ tiros: 24, objetivo: QUIETO, desvio: (k, t) => estrella(t < 0 ? 3 : 6, 14)(k) })
const SECUENCIA = rafaga({ tiros: 36, objetivo: SIN_DESCANSO, desvio: () => [0, 0], canones: [CANONES[1]] })
// En cero, el último tiro sale en u = ULTIMO, y la compuerta se cierra
// CIERRA s después, como suena (rafagas.mjs).
export const ULTIMO = 0.3
const CIERRA = 0.35 / segundosDe('cero')
const ATAQUE = {
  // Desde la cabina: las estrellas, alrededor de quien juega.
  patrones: alargar(cabina({ maniobra: virajes(30), objetivo: QUIETO, dispara: PATRONES, municiones: [999, 720], empieza: -5 / 32, disparo: () => 2 * DE_LA_ESCENA_9 }), -5 / 32, 1),
  // Detrás y arriba, el derroche: las balas en espiral, tres pares de
  // misiles y una bomba.
  lluvia: afuera({ ...LLUVIA, dispara: derrocha(LLUVIA, rafaga({ tiros: 20, objetivo: NERVIOSO, desvio: espiral })), camara: persecucion({ atras: 30, arriba: 8, lado: 6, adelante: 50 }), disparo: disparados(LLUVIA) }),
  // De tres cuartos, la cara de duky mientras suelta una ráfaga precisa con
  // el cañón de babor: el de estribor queda detrás de él.
  secuencia: cabina({ maniobra: virajes(30), camara: 'tresCuartos', objetivo: SIN_DESCANSO, dispara: SECUENCIA, municiones: [400, 60], disparo: () => 2 * (COLA.antes) }),
  // Detrás y arriba, con teleobjetivo: la ráfaga va detrás de quien juega,
  // que no para, y salen los dos últimos pares.
  cola: afuera({ ...COLA, dispara: derrocha(COLA, SECUENCIA), camara: persecucion({ atras: 45, arriba: 2, lado: 0, adelante: 140, alto: 16, campo: 40 }), disparo: disparados(COLA) }),
  // Las últimas balas, y la compuerta se cierra.
  cero: cabina({ maniobra: virajes(20), dispara: rafaga({ tiros: 24, objetivo: QUIETO, desvio: estrella(3, 10), hasta: ULTIMO }), municiones: [60, -140], canones: (u) => 1 - tramo(u, ULTIMO + CIERRA - 0.06, ULTIMO + CIERRA) }),
  // Sin balas, se queda quieto, en el mismo plano.
  silencio: cabina({ municiones: [0, 0], piloto: () => dukyFigura({}), canones: () => 0 }),
}

// ── El chillido, la vuelta y el respiro ──────────────────────────────────

// Sin balas se descontrola y chilla como chillan los patos de hule: lo que
// se aprieta es su aire, y suena con él (`hule`, hule.mjs). Mientras dura la
// primera línea, apretones de rabia cada vez más seguidos, que se aprietan
// rápido y se inflan más lento: [empieza, lo que tarda en apretarse, lo que
// tarda en volver a inflarse (en s), cuánto se aprieta]. Con la segunda, su
// grito de guerra: un apretón fuerte hasta la mitad y, sin soltar, el resto
// despacio y a tirones, hasta el fondo; se queda sin aire un instante y se
// vuelve a inflar despacio. Nada dura menos que un cuadro, ni tiembla más
// rápido de lo que la tira puede mostrar: lo que suena se ve.
const CHILLIDO = segundosDe('chillido')
const APRETONES = [
  [0.25, 0.15, 0.4, 0.45],
  [0.9, 0.13, 0.35, 0.55],
  [1.45, 0.12, 0.3, 0.5],
  [1.9, 0.12, 0.28, 0.6],
  [2.32, 0.1, 0.26, 0.55],
  [2.72, 0.1, 0.24, 0.65],
  [3.1, 0.1, 0.22, 0.6],
  [3.45, 0.1, 0.2, 0.7],
]
const GRITO = { empieza: 4.2, golpe: 0.25, aprieta: 0.8, vacio: 0.35, infla: 1.1, tirones: 4 }
const apreton = (t, [empieza, aprieta, infla, cuanto]) => cuanto * (tramo(t, empieza, empieza + aprieta) - tramo(t, empieza + aprieta, empieza + aprieta + infla))
const grito = (t) => {
  const { empieza, golpe, aprieta, vacio, infla, tirones } = GRITO
  const [sigue, suelta] = [empieza + golpe, empieza + golpe + aprieta + vacio]
  const aTirones = t + 0.03 * Math.sin((t - sigue) * Math.PI * 2 * tirones)
  return 0.5 * tramo(t, empieza, sigue) + 0.5 * tramo(aTirones, sigue, sigue + aprieta) - tramo(t, suelta, suelta + infla)
}
const apretado = (u) => Math.max(grito(u * CHILLIDO), ...APRETONES.map((a) => apreton(u * CHILLIDO, a)))
// El caza se sacude mientras se aprieta.
const TEMBLOR = (u) => ({ alabeo: 8 * apretado(u) * Math.sin(Math.floor(u * CHILLIDO * 10) * 2.3) })
const chilla = (u) => {
  const k = apretado(u)
  const piloto = desinflado(dukyFigura({ cara: caraQueJadea(k), inclina: 6 * k * Math.sin(Math.floor(u * CHILLIDO * 10) * 1.7) }), k)
  return [MAR, ...nubes(u), ...enManiobra(TEMBLOR(u)).formas(enElCaza(piloto, { armas: false, t: u }))]
}

// Una S partida: se pone de espaldas, tira del morro hasta quedar al revés de
// como venía y se va hacia el portaaviones, que espera en el horizonte.
const PORTAAVIONES = poner(portaaviones(), 30, [-1800, 0, 300])
const S_PARTIDA = (u) => {
  const g = tramo(u, 0.25, 0.6)
  const arco = [25 * Math.sin(Math.PI * g), -25 * (1 - Math.cos(Math.PI * g)), 0]
  return { alabeo: 180 * tramo(u, 0.05, 0.25), cabeceo: -180 * g, en: sum(arco, [-420 * tramo(u, 0.6, 1) ** 1.6, -20 * tramo(u, 0.6, 1), 0]) }
}

// Ya de vuelta, desde el tablero: exhala primero, desinflándose, y después
// inhala hasta quedar como estaba.
const exhalado = (u) => tramo(u, 0.1, 0.45) - tramo(u, 0.6, 0.9)
const respira = (u) => [MAR, ...nubes(u * 0.5), ...enManiobra({}).formas(enElCaza(desinflado(dukyFigura({}), exhalado(u)), { armas: false, t: u }))]

// ── La sala ──────────────────────────────────────────────────────────────

// La cámara de duky se cortó: nieve en la cara y en la cabina; el radar sigue.
const nieve = (t, u, v) => {
  const h = Math.sin(Math.floor(u * 90) * 12.99 + Math.floor(v * 30) * 78.23 + Math.floor(t * 12) * 37.7) * 43758.5
  return ['#1c2028', '#3a3f48', '#6a707a', '#a8adb4'][Math.floor((h - Math.floor(h)) * 4)]
}
const sinSenal = (t) => (u, v) => {
  const monitor = Object.entries(MONITORES).find(([, m]) => dentro(u, m))
  if (!monitor) return BISEL
  const [quien, [a, b]] = monitor
  const cv = (v - 0.03) / 0.94
  return quien === 'radar' ? radar(t, (u - a) / (b - a), cv) : nieve(t, u, v)
}

// Los tres, de pie en la fila de la escena 9.
const reposo = (p) => ({ 1: p.reposo(1), [-1]: p.reposo(-1) })

// moby se deshace: llora con el pico abierto, se agarra la cabeza y los
// sollozos lo sacuden. En la fila, las lágrimas le caen por la cara (`llanto`
// 1, modelos.mjs); al sentarse se rompe en lágrimas y le saltan (2).
const sollozo = (u) => Math.abs(Math.sin(vuelta(u) * 5))
const llorando = (u, llanto) => [...M.MOBY_TORSO, ...M.mobyCabeza({ t: u * 8, humea: false, pena: 1, llanto, abre: 0.45 + 0.45 * sollozo(u) })]
const CODOS_AFUERA = { ...pMoby, dobla: (s) => [-0.2, -0.6, s] }
const agarrandoseLaCabeza = (u) => Object.fromEntries([1, -1].map((s) => [s, [0.55, 0.75 + 0.08 * Math.sin(vuelta(u) * 5 + s), s * 1.0]]))
const mobyDeshecho = (u, llanto = 1) => figura(CODOS_AFUERA, { tronco: llorando(u, llanto), manos: agarrandoseLaCabeza(u), salto: 0.08 * sollozo(u), inclina: 6 + 4 * Math.sin(vuelta(u) * 5) })
// Sentado se hunde 0,2, como moby.sentado (escena2/patoon.mjs).
const mobySentado = (u) => sentar(pMoby, mobyDeshecho(u, 2), 0.2)

const enFila = (u) => ({
  duckOne: [duckOne.atras(), DONDE.duckOne],
  moby: [mobyDeshecho(u), DONDE.moby],
  duke: [DUKE.sentado(u, reposo(pDuke)), DONDE.duke],
})
// Quien habla, en su lugar de la fila.
const habla = (quien, cuerpo) => (u) => ({ [quien]: [cuerpo(u), DONDE[quien]] })

// La sala sin señal con los tres en fila; `cambios(u)` mueve a quien diga y
// `giros(u)`, los sillones.
const sala = (cambios = () => ({}), giros = () => ({})) => (u) => reunion({ u, pantalla: sinSenal(u), giros: giros(u), figuras: Object.values({ ...enFila(u), ...cambios(u) }) })

// Por el ventanal, a lo lejos, sigue quien juega: en el cielo del tercer
// panel, tapado por lo que tenga delante.
const POR_EL_VENTANAL = [1.7, 2.15, 4.94]
const enLaSala = (escena, camara) => ({
  escena,
  camara,
  encima: (celdas, u, modo, distancias) => {
    const c = camara(u)
    const en = proyectar(c, POR_EL_VENTANAL)
    if (en) aSuDistancia(celdas, distancias, lejos(c, POR_EL_VENTANAL), (cs) => aLoLejos(cs, modo, en))
  },
})

// ── Cada uno a lo suyo ───────────────────────────────────────────────────

// duck-one sale de la fila hacia el ventanal por el lado de los sillones. A
// medio camino se le cae el gorro, lo recoge y se lo pone (lámina v16, sin el
// saludo) y el rizo salta como un resorte. La toma empieza ya fuera de la fila.
const AL_VENTANAL = recorrido([[FILA, 1.7], [1.6, 2.6], [0.2, 2.9], [-0.6, 4.2]])
const DESDE = Math.hypot(1.1, 0.9)
const PARA = AL_VENTANAL.largo - Math.hypot(0.8, 1.3)
const SIN_GORRO = M.DUCK_ONE_SIN_GORRO
const RECOGE = { desde: 0.3, hasta: 0.75 }
const duckOneVaAlVentanal = (u) => {
  const recogiendo = u >= RECOGE.desde && u < RECOGE.hasta
  const s = u < RECOGE.desde ? entre(DESDE, PARA, tramo(u, 0, RECOGE.desde)) : recogiendo ? PARA : entre(PARA, AL_VENTANAL.largo, tramo(u, RECOGE.hasta, 0.95))
  const donde = AL_VENTANAL.donde(s)
  if (recogiendo) return [recoge(tramo(u, RECOGE.desde, RECOGE.hasta), { tronco: SIN_GORRO, saluda: false }), donde]
  const cuerpo = s < AL_VENTANAL.largo ? DUCK_ONE.andando(fase(s)) : figura(pDuckOne, { tronco: M.DUCK_ONE, manos: reposo(pDuckOne) })
  return [cuerpo, donde]
}
const EN_EL_VENTANAL = () => ({ duckOne: duckOneVaAlVentanal(1) })

// Duke da vueltas con el espejo de mano delante de la cara, una por tira,
// entre la mesa de control y la pantalla, desde donde estaba.
const ESPEJO = [1.05, 0.25, 0.76]
const CIRCULO = { c: [FILA, -2.4], r: 0.7 }
const dukeDaVueltas = (u) => {
  const a = vuelta(u)
  const [x, z] = [CIRCULO.c[0] + CIRCULO.r * Math.sin(a), CIRCULO.c[1] + CIRCULO.r * Math.cos(a)]
  const pasos = fase(CIRCULO.r * a)
  const cuerpo = figura(pDuke, { tronco: dukeAbierto, manos: { 1: ESPEJO, [-1]: manosAndando(pDuke, pasos)[-1] }, extra: espejoDeMano(ESPEJO), fase: pasos })
  return { duke: [cuerpo, { en: [x, 0, z], giro: giroHacia([x, z], [x + Math.cos(a), z - Math.sin(a)]) }] }
}

// moby rodea la mesa de control hasta su sillón, que gira hacia él, se da
// vuelta, se deja caer y se deshace. La toma lo toma ya llegando, con lo
// demás a su espalda: así nadie queda detrás de él.
const AL_SILLON = recorrido([[FILA, 0], [2.2, 1.45], [0.5, 1.45]])
const LLEGANDO = AL_SILLON.largo - 0.5
const SILLON = { ...ASIENTOS.moby, giro: 0 }
const SE_SIENTA = { camina: 0.15, gira: 0.3, cae: 0.4 }
const mobySeSienta = (u) => {
  if (u < SE_SIENTA.camina) {
    const s = entre(LLEGANDO, AL_SILLON.largo, tramo(u, 0, SE_SIENTA.camina))
    return { moby: [figura(pMoby, { tronco: llorando(u, 1), manos: manosAndando(pMoby, fase(s)), fase: fase(s) }), { ...AL_SILLON.donde(s), suelo: pMoby.suelo }] }
  }
  if (u < SE_SIENTA.cae) {
    const giro = girar(AL_SILLON.donde(AL_SILLON.largo).giro, SILLON.giro, tramo(u, SE_SIENTA.camina, SE_SIENTA.gira))
    const cae = tramo(u, SE_SIENTA.gira, SE_SIENTA.cae)
    return { moby: [mobyDeshecho(u, 1 + cae), { en: lerp([0.5, 0, 1.45], SILLON.en, cae), giro, suelo: pMoby.suelo }] }
  }
  return SENTADO(u)
}
const SENTADO = (u) => ({ moby: [mobySentado(u), SILLON] })
const giraElSillon = (u) => ({ moby: girar(ASIENTOS.moby.giro, SILLON.giro, tramo(u, 0, SE_SIENTA.camina)) })
const SILLON_GIRADO = () => ({ moby: SILLON.giro })

export const TOMAS_3D = {
  ...ATAQUE,
  chillido: { abre: EN_CABINA, escena: chilla, camara: aBordo(TEMBLOR, CAMARAS.tablero), encima: (celdas, u) => municion(celdas, u, 0), hule: (u) => -apretado(u) },
  // Desde atrás y por babor: lo sigue hasta que se pierde hacia el
  // portaaviones.
  retirada: {
    escena: (u) => [MAR, ...nubes(0.4 + 0.2 * u), ...PORTAAVIONES, ...enManiobra(S_PARTIDA(u)).formas(DE_HULE)],
    camara: (u) => [sum(ALTURA, [40, 4, -40]), lerp(sum(ALTURA, S_PARTIDA(u).en), sum(ALTURA, [-400, -40, 60]), tramo(u, 0.65, 1)), 50],
    fuentes: { duky: (u) => sum(ALTURA, S_PARTIDA(u).en) },
  },
  respira: { abre: EN_CABINA, escena: respira, camara: aBordo(NIVELADO, CAMARAS.tablero), hule: (u) => -exhalado(u) },
  // Donde estaba duky, solo quien juega y las nubes, quietas.
  vacio: { abre: EN_CABINA, escena: () => [MAR, ...nubes(0.4)], camara: aBordo(NIVELADO, CAMARAS.detras), encima: marcar(aBordo(NIVELADO, CAMARAS.detras), QUIETO, EN_CABINA) },

  // Desde atrás, por sobre la mesa de control, los tres ante la pantalla sin
  // señal.
  torre: enLaSala(sala(), fija([-0.6, 2.85, 0], [3.9, 1.3, 0], 62)),
  llora: enLaSala(sala(), DE_FRENTE(0)),
  sabe: enLaSala(sala(habla('duke', DUKE.hablando)), DE_FRENTE(DONDE.duke.en[2])),
  naturalmente: enLaSala(sala(habla('duckOne', (u) => duckOne.atras(null, silaba(u)))), DE_FRENTE(DONDE.duckOne.en[2])),
  pausa: enLaSala(sala(), fija([-0.4, 2.8, 0], [FILA, 0.7, 0], 80)),
  moral: enLaSala(sala(habla('duckOne', (u) => duckOne.atras(null, silaba(u)))), DE_FRENTE(DONDE.duckOne.en[2])),

  // De tres cuartos, desde el lado de los sillones: recoge el gorro.
  gorro: enLaSala(sala((u) => ({ duckOne: duckOneVaAlVentanal(u) })), (u) => [[-1.8, 1.9, 1.6], sum(duckOneVaAlVentanal(u)[1].en, [0, 0.75, 0]), 76]),
  circulos: enLaSala(sala(juntos(EN_EL_VENTANAL, dukeDaVueltas)), fija([-0.6, 1.7, -2.4], [FILA, 0.9, -2.4], 54)),
  lagrimas: enLaSala(sala(juntos(EN_EL_VENTANAL, dukeDaVueltas, mobySeSienta), giraElSillon), (u) => [[1.5, 2.2, 2.7], sum(mobySeSienta(u).moby[1].en, [0, 0.6, 0]), 72]),
  // Desde la esquina de arriba, entre la puerta y las consolas: los tres,
  // cada uno a lo suyo, y quien juega por el ventanal.
  sala: enLaSala(sala(juntos(EN_EL_VENTANAL, dukeDaVueltas, SENTADO), SILLON_GIRADO), fija([-3.7, 2.85, -4.4], [1.0, 0.4, 1.0], 72)),
}
