// Las tomas de la escena 9, en 3D: qué se ve en el instante u ∈ [0, 1) y desde
// dónde, como las de la escena 7 (escena7/tomas.mjs). El guion, con sus líneas,
// está en src/lib/operacion-venganza/escena9.js; quien juega, pintado encima de
// la cabina, en visor.mjs.
//
// Duky vuela a 300 m (escena8/tomas.mjs) y su pelea se ve en la pantalla de
// la sala de mando, como en una película de naves: cortes entre su cabina y
// cámaras de afuera, cada una con su horizonte, y quien juega delante.
// Duck-one, moby y duke lo miran de pie frente a la pantalla, que se parte en
// tres monitores: la cara de duky, la pelea y el radar.

import { MAR, PANTALLA, SOL, colocar } from '../escena1/lugares.mjs'
import { transformar } from '../pilotos/tres.mjs'
import * as M from '../pilotos/modelos.mjs'
import { PERSONAJES, dukyFigura, figura, manosAndando, pDuke, pMoby } from '../pilotos/cuerpos.mjs'
import { silaba, suave } from '../escena1/personajes.mjs'
import { duckOne } from '../escena2/patoon.mjs'
import { K, fase, girar, giroHacia, reunion } from '../escena2/reunion.mjs'
import { ALTURA, conDuky, nubes } from '../escena8/tomas.mjs'
import { enCabina } from '../escena8/hangar.mjs'
import { ABRE, EN_CABINA, aSuDistancia, abrir, alargar, cuadroGpu, proyectar } from '../tiras.mjs'
import { bombaQueRevienta, fogonazo, grueso, misilEnVuelo, railgun, trazadora } from '../pilotos/proyectiles.mjs'
import { ALTO, ANCHO } from '../../../src/lib/operacion-venganza/escena1.js'
import { enemigo } from './visor.mjs'

const sum = (a, b) => a.map((v, i) => v + b[i])
const res = (a, b) => a.map((v, i) => v - b[i])
const esc = (a, k) => a.map((v) => v * k)
const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)
const tramo = (u, a, b) => suave((u - a) / (b - a))
const fija = (ojo, mira, campo) => () => [ojo, mira, campo]
const vuelta = (u) => (u % 1) * Math.PI * 2

const [, MOBY, DUKE] = PERSONAJES

// ── La cabina de duky ────────────────────────────────────────────────────

// Duky, feliz con su cara de siempre: rebota en el asiento `saltos` veces por
// tira (un número par, para que la tira cierre), se mece hacia el lado de cada
// salto, cabecea y aletea.
export const ASIENTO = [-0.2, -1.8, 0]
export const dukyFeliz = (u, saltos = 4) => {
  const s = Math.sin(Math.PI * saltos * u)
  const sube = Math.abs(s)
  return transformar([12 * s, 0, 0], ASIENTO).formas(dukyFigura({ salto: 0.15 * sube, aletea: 45 * sube, cabeza: -10 * sube }))
}

// El caza, alabeado `alabeo` grados y `bajo` metros más abajo, con duky feliz
// y sin el vidrio de la cúpula: la cámara va adentro y vira con él.
const caza = (u) => conDuky({ motor: true, tren: false, t: u }, dukyFeliz(u)).filter((f) => !f.vidrio)
export const enVuelo = (alabeo, bajo = 0) => transformar([alabeo, 0, 0], [0, 0, 0], sum(ALTURA, [0, -bajo, 0]))
const desdeElCaza = (alabeo, ojo, mira, campo) => (u) => {
  const T = enVuelo(alabeo(u))
  return [T.punto(ojo), T.punto(mira), campo, res(T.punto([0, 1, 0]), T.punto([0, 0, 0]))]
}
const NIVELADO = () => 0
// Sobre la nuca de duky, un poco hacia abajo: su cabeza y el horizonte.
export const detras = (alabeo) => desdeElCaza(alabeo, enCabina([-1.0, 1.2, 0]), enCabina([29, -0.8, 0]), 80)
// Su cara, desde el tablero, como en la emoción de la escena 8.
export const SU_CARA = fija(sum(enCabina([3.4, 0.55, 0]), ALTURA), sum(enCabina([0, 0.3, 0]), ALTURA), 80)

// Quien juega va adelante, a 140 m, y se mueve sin parar; `bajo` metros más
// abajo si el caza baja.
const BLANCO = (u, bajo = 0) => sum(ALTURA, [140, 30 - bajo + 6 * Math.sin(vuelta(u) * 2), 24 * Math.sin(vuelta(u))])

// Los cañones van donde el F-22 lleva el suyo, sobre las tomas de aire, en
// la raíz de cada ala (pilotos/modelos.mjs), y el railgun y las bombas salen
// del morro.
export const CANONES = [[1.85, 0.22, 1.45], [1.85, 0.22, -1.45]]
export const MORRO = [9.7, 0, 0]

// Una toma de la cabina, nivelada: la cara de duky en su monitor.
const cabina = ({ alabeo = NIVELADO, blanco = BLANCO, clic = () => 0 }) => {
  const camara = detras(alabeo)
  return {
    abre: EN_CABINA,
    escena: (u) => [MAR, ...nubes(u), ...enVuelo(alabeo(u)).formas(caza(u))],
    camara,
    // Quien juega, tapado por lo que tenga delante: la cabeza de duky, el caza.
    encima: (celdas, u, modo, distancias) => {
      const [c, en] = [camara(u), blanco(u)]
      if (en) aSuDistancia(celdas, distancias, Math.hypot(...res(en, c[0])), (cs) => enemigo(cs, u, modo, proyectar(c, en, EN_CABINA), clic(u)))
    },
  }
}

// ── La pelea en la pantalla ──────────────────────────────────────────────
// Lo que graba la pelea de duky se ve caótico, como su nivel en el juego:
// cortes entre cámaras de dentro y de fuera del caza, cada una con su
// horizonte (de canto, de espaldas, a ras del mar, contra el sol, desde quien
// juega), y las armas de verdad (pilotos/proyectiles.mjs).

// Un montaje: tomas que se turnan en la misma tira, cada una hasta su `hasta`
// (en u de la tira), como los cortes de una película. Cada toma abre su campo
// como lo pide: el montaje lo lleva ya puesto en su cámara. Lo usa también el
// último ataque (escena10/tomas.mjs).
export const montaje = (tomas) => {
  const en = (u) => (tomas.find(([hasta]) => u < hasta) ?? tomas.at(-1))[1]
  return {
    abre: 1,
    escena: (u, modo) => en(u).escena(u, modo),
    camara: (u) => {
      const { camara, abre = ABRE } = en(u)
      const [ojo, mira, campo, vertical] = camara(u)
      return [ojo, mira, abrir(campo, abre), vertical]
    },
    encima: (celdas, u, modo, distancias) => en(u).encima?.(celdas, u, modo, distancias),
  }
}

// Cuánto lleva una toma que va de `desde` a `hasta` (en u de la tira) en el
// instante u, en segundos, en una tira de `segundos`.
const lleva = (u, desde, segundos) => (u - desde) * segundos

// El caza en el instante u: alabeado `alabeo(u)` grados y `bajo` metros más
// abajo.
const elCaza = (alabeo, bajo) => (u) => enVuelo(alabeo(u), bajo)
const arriba = (T) => res(T.punto([0, 1, 0]), T.punto([0, 0, 0]))
// Las cámaras de la pelea, dado el caza `T` y quien juega en `blanco`:
// [ojo, mira, campo, vertical] y cuánto abren su campo.
const CAMARAS = {
  cabina: { abre: EN_CABINA, camara: (T) => [T.punto(enCabina([-1.0, 1.2, 0])), T.punto(enCabina([29, -0.8, 0])), 80, arriba(T)] },
  persecucion: { camara: (T) => [T.punto([-24, 7, 5]), T.punto([60, 0, 0]), 55, arriba(T)] },
  // De costado y sin girar con él: se lo ve dar el tonel.
  costado: {
    camara: (T) => {
      const p = T.punto([0, 0, 0])
      return [sum(p, [6, 2, -32]), sum(p, [6, 1, 0]), 50]
    },
  },
  contraluz: {
    camara: (T) => {
      const p = T.punto([0, 0, 0])
      return [sum(p, sum(esc(SOL, -45), [0, -5, 0])), sum(p, esc(SOL, 30)), 50]
    },
  },
  desdeElBlanco: { camara: (T, blanco) => [blanco, T.punto([0, 0, 0]), 30] },
}

// Las armas de duky en una toma de `segundos` que empezó hace `t` s, desde el
// caza `T` hacia quien juega en `blanco` (en el instante u, con la `camara`
// de la toma).
const ARMAS = {
  // Tiros de los dos cañones, uno por ala y por turno, cada 0,15 s, que
  // tardan 0,25 s en llegar adonde va a estar quien juega.
  canon: (t, T, blanco, camara) =>
    Array.from({ length: 6 }, (_, k) => {
      const s = (t - k * 0.15) / 0.25
      if (s < 0 || s > 1.2) return []
      const boca = T.punto(CANONES[k % 2])
      const [cola, punta] = [lerp(boca, blanco, s ** 2), lerp(boca, blanco, Math.min(1.2, s + 0.2) ** 2)]
      return [...trazadora(punta, cola, grueso(punta, camara[0], camara[2]), { deDuky: true }), ...(s < 0.15 ? [fogonazo(boca, true)] : [])]
    }).flat(),
  // Dos misiles guiados que dejan sus rieles bajo las alas.
  misiles: (t, T, blanco) => [1, -1].flatMap((lado) => misilEnVuelo(T.punto([2, -0.6, 3 * lado]), blanco, Math.max(0, t - 0.1), 400)),
  // Una bomba verde que sale del morro y revienta delante.
  bomba: (t, T, blanco, camara) => bombaQueRevienta(T.punto(MORRO), blanco, t, camara, { deDuky: true }),
  // El railgun: se carga 0,4 s y dispara.
  railgun: (t, T, blanco, camara) => railgun(T.punto(MORRO), blanco, t - 0.4, camara),
}

// Una toma de la pelea: el caza con su `alabeo`, `bajo` metros más abajo, desde
// la cámara `desde`, con lo que `dispara`, y quien juega donde se lo vea (si
// `blanco` da null, ya pasó de largo). Empieza en el u `inicio` de una tira de
// `segundos`.
const deLaPelea = ({ desde: cam = 'cabina', alabeo = NIVELADO, bajo = 0, dispara, clic = () => 0, blanco = (u) => BLANCO(u, bajo) }, inicio, segundos) => {
  const vuela = elCaza(alabeo, bajo)
  const { camara: deCamara, abre } = CAMARAS[cam]
  const camara = (u) => deCamara(vuela(u), blanco(u))
  return {
    abre,
    escena: (u) => {
      const T = vuela(u)
      return [MAR, ...nubes(u), ...T.formas(caza(u)), ...(dispara ? ARMAS[dispara](lleva(u, inicio, segundos), T, blanco(u), camara(u)) : [])]
    },
    camara,
    encima:
      cam === 'desdeElBlanco'
        ? undefined
        : (celdas, u, modo, distancias) => {
            const [c, en] = [camara(u), blanco(u)]
            if (!en) return
            aSuDistancia(celdas, distancias, Math.hypot(...res(en, c[0])), (cs) => enemigo(cs, u, modo, proyectar(c, en, abre), clic(u)))
          },
  }
}
// Un montaje de tomas de la pelea, cada una hasta su `hasta`, en una tira de
// `segundos`.
const pelea = (segundos, tomas) => montaje(tomas.map((t, i) => [t.hasta, deLaPelea(t, i ? tomas[i - 1].hasta : 0, segundos)]))

// Esquiva: quien juega se le viene encima y hace clic, y duky gira en redondo.
const CERCA = sum(ALTURA, [30, 6, 0])
const seLanza = (u) => (u < 0.3 ? lerp(BLANCO(0), CERCA, tramo(u, 0, 0.3)) : u < 0.6 ? lerp(CERCA, sum(ALTURA, [-30, 6, 0]), tramo(u, 0.3, 0.6)) : null)
const GIRO = (u) => 360 * tramo(u, 0.3, 0.8)
const VAIVEN = (u) => 25 * Math.sin(vuelta(u) * 2)

// Las tomas de la pelea, con los cuadros de escena9.js: vuela (24 cuadros de
// 0,15 s), ataca (36) y esquiva (24, una vez).
const CABINAS = {
  vuela: pelea(3.6, [
    { hasta: 0.25, desde: 'cabina', alabeo: VAIVEN },
    { hasta: 0.5, desde: 'persecucion', alabeo: () => 90 },
    { hasta: 0.75, desde: 'cabina', alabeo: () => 180 },
    { hasta: 1, desde: 'persecucion', bajo: 276, alabeo: VAIVEN },
  ]),
  ataca: pelea(5.4, [
    { hasta: 1 / 6, desde: 'cabina', alabeo: VAIVEN, dispara: 'canon' },
    { hasta: 2 / 6, desde: 'desdeElBlanco', dispara: 'canon' },
    { hasta: 3 / 6, desde: 'persecucion', alabeo: () => 35, dispara: 'misiles' },
    { hasta: 4 / 6, desde: 'cabina', alabeo: () => 180, dispara: 'bomba' },
    { hasta: 5 / 6, desde: 'contraluz', dispara: 'railgun' },
    { hasta: 1, desde: 'persecucion', bajo: 276, alabeo: VAIVEN, dispara: 'canon' },
  ]),
  esquiva: pelea(3.6, [
    { hasta: 0.3, desde: 'cabina', blanco: seLanza, clic: (u) => (u - 0.25) / 0.2 },
    { hasta: 0.65, desde: 'costado', alabeo: GIRO, blanco: seLanza },
    { hasta: 1, desde: 'cabina', alabeo: GIRO, blanco: seLanza },
  ]),
}
// La cara de duky, en su monitor, desde la cabina nivelada.
const SU_VUELO = cabina({})

// ── Los monitores de la sala ─────────────────────────────────────────────

// Un cuadro de una toma, con lo que lleva encima.
const grabar = async ({ escena, camara, encima, abre }, u, modo) => {
  const distancias = []
  const celdas = await cuadroGpu(escena(u), camara(u), distancias, abre)
  encima?.(celdas, u, modo, distancias)
  return celdas
}

// La pantalla, en tres monitores: (desde, hasta) en `u` de la pantalla.
export const MONITORES = { cara: [0.015, 0.27], cabina: [0.29, 0.71], radar: [0.73, 0.985] }
export const BISEL = '#16191e'
const VACIO = '#0e1a2a'
export const dentro = (u, [a, b]) => u >= a && u <= b
const celda = (celdas, x, y) => celdas[Math.min(ALTO - 1, Math.floor(y))]?.[Math.min(ANCHO - 1, Math.floor(x))] ?? VACIO

// El radar: barrido verde, duky al centro y quien juega, que parpadea.
export const radar = (t, cu, cv) => {
  const [x, y] = [(cu - 0.5) * 1.3, (cv - 0.55) * 1.65]
  const r = Math.hypot(x, y) / 0.55
  if (r > 1) return VACIO
  if (Math.hypot(x, y - 0.32) < 0.035 && Math.floor(t * 12) % 3 !== 2) return '#ff3a2a'
  if (Math.abs(x) < 0.03 && Math.abs(y) < 0.04) return '#f8cc1c'
  const atras = (((vuelta(t * 2) - Math.atan2(y, x)) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)
  if (r > 0.94 || atras < 0.12) return '#7dffa0'
  return atras < 0.6 ? '#1f5a36' : '#123a24'
}

// La pantalla, monitor por monitor: `pinta(quien, cu, cv)` da el color de
// cada uno, con (cu, cv) de 0 a 1 dentro de él; entre ellos, el bisel.
const porMonitor = (pinta) => (u, v) => {
  const monitor = Object.entries(MONITORES).find(([, m]) => dentro(u, m))
  if (!monitor) return BISEL
  const [quien, [a, b]] = monitor
  return pinta(quien, (u - a) / (b - a), (v - 0.03) / 0.94)
}

// Prendida: la cara de duky, la cabina de `toma` y el radar. La cara abre el
// campo hasta cubrir de alto lo que cubría el cuadro cuadrado de antes; la
// cabina, la franja de 4:3 del medio.
export const prendida = async (toma, t, modo) => {
  const cara = await grabar({ escena: SU_VUELO.escena, camara: SU_CARA, abre: ANCHO / ALTO }, t, modo)
  const vista = await grabar(CABINAS[toma], t, modo)
  return porMonitor((quien, cu, cv) => {
    if (quien === 'cara') return celda(cara, ANCHO / 2 + (cu - 0.5) * 0.78 * ALTO, (1 - cv) * ALTO)
    if (quien === 'cabina') return celda(vista, ANCHO / 2 + (cu - 0.5) * (4 / 3) * ALTO, (1 - cv) * ALTO)
    return radar(t, cu, cv)
  })
}

// Apagada: los monitores de duky, negros, con lo que se refleja en ellos visto
// desde `camara`; el radar, que miran los demás, sigue prendido. El reflejo
// es lo que se ve desde la cámara espejada al otro lado del vidrio, por el
// mismo punto de la pantalla, sin el cielo de detrás.
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
const mezcla = (a, b, k) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * k).toString(16).padStart(2, '0')).join('')
const NEGRO = '#06080a'
const espejo = ([x, y, z]) => [2 * PANTALLA.x - x, y, z]
const apagada = async (formas, [ojo, mira, campo], t) => {
  const camara = [espejo(ojo), espejo(mira), campo]
  const distancias = []
  const reflejo = await cuadroGpu(formas, camara, distancias)
  const { y0, y1, z0, z1 } = PANTALLA
  const reflejado = (u, v) => {
    const en = proyectar(camara, [PANTALLA.x, y0 + v * (y1 - y0), z0 + u * (z1 - z0)])
    const [x, y] = en ? en.map(Math.floor) : []
    return en && distancias[y]?.[x] < Infinity ? mezcla(NEGRO, reflejo[y][x], 0.45) : NEGRO
  }
  return (u, v) => porMonitor((quien, cu, cv) => (quien === 'radar' ? radar(t, cu, cv) : reflejado(u, v)))(u, v)
}

// ── Quién está y dónde ───────────────────────────────────────────────────

// Los tres de pie frente a la pantalla, mirándola, sin humo que tape a nadie:
// entre la mesa de control (x de 1,3 a 1,75, escena1/lugares.mjs) y ella.
export const FILA = 2.7
export const DONDE = { duke: { en: [FILA, 0, -1.7], giro: 0 }, moby: { en: [FILA, 0, 0], giro: 0, suelo: pMoby.suelo }, duckOne: { en: [FILA, 0, 1.7], giro: 0 } }
const reposo = (p) => ({ 1: p.reposo(1), [-1]: p.reposo(-1) })
export const mobyQuieto = (u, abre = 0, llanto = 0) => figura(pMoby, { tronco: [...M.MOBY_TORSO, ...M.mobyCabeza({ t: u * 8, humea: false, abre, llanto })], manos: reposo(pMoby) })
export const SIN_HUMO = { humea: false }

const quietos = (u) => ({ duckOne: duckOne.atras(), moby: mobyQuieto(u), duke: DUKE.sentado(u, reposo(pDuke)) })
export const figuras = (u, cambios) =>
  Object.entries({ ...quietos(u), ...cambios })
    .filter(([, v]) => v)
    .map(([quien, v]) => (Array.isArray(v[0]) ? v : [v, DONDE[quien]]))

// La sala con los tres y la pantalla prendida en la cabina de `toma`.
export const ante = (toma, cambios = () => ({})) => async (u, modo) => reunion({ u, pantalla: await prendida(toma, u, modo), figuras: figuras(u, cambios(u)) })

// moby se vuelve hacia el monitor de la cara de duky.
const HACIA_DUKY = { ...DONDE.moby, giro: giroHacia([FILA, 0], [PANTALLA.x, -1.85]) }

// Para mirarse, moby se acerca a la pantalla; la cámara, por sobre su hombro
// izquierdo, lo ve a él y a su reflejo. `abre`, su pico, y `llanto`, sus
// lágrimas (modelos.mjs): no le gusta lo que ve. Hasta `apaga`, la pantalla
// sigue prendida.
const AL_VIDRIO = { ...DONDE.moby, en: [3.1, 0, 0] }
const ANTE_EL_REFLEJO = [[1.8, 1.55, -1.1], [PANTALLA.x, 1.3, 0.3], 56]
const DE_CERCA = [[1.8, 1.45, -1.15], [PANTALLA.x, 1.25, 0.3], 44]
const seRefleja = (camara, { abre = () => 0, llanto, apaga = 0 }) => async (u, modo) => {
  const moby = mobyQuieto(u, abre(u), llanto(u))
  const pantalla = await (u < apaga ? prendida('vuela', u, modo) : apagada(colocar(moby.filter((f) => !f.pata), { k: K, ...AL_VIDRIO }), camara, u))
  return reunion({ u, pantalla, figuras: figuras(u, { moby: [moby, AL_VIDRIO] }) })
}
// Antes de u = 0, con la pantalla aún prendida, da el paso desde donde miraba
// a duky hasta el vidrio y se vuelve hacia él; poco después, se apaga.
const ACERCA = [-0.375, -0.06]
const seAcercaYSeRefleja = async (u, modo) => {
  if (u >= ACERCA[1]) return seRefleja(ANTE_EL_REFLEJO, { llanto: (v) => tramo(v, 0.45, 0.85), apaga: 0.1 })(u, modo)
  const k = tramo(u, ...ACERCA)
  const paso = fase(0.4 * k)
  const moby = figura(pMoby, { tronco: [...M.MOBY_TORSO, ...M.mobyCabeza({ t: u * 8, humea: false })], manos: manosAndando(pMoby, paso), fase: paso })
  const donde = { ...AL_VIDRIO, en: lerp(HACIA_DUKY.en, AL_VIDRIO.en, k), giro: girar(HACIA_DUKY.giro, AL_VIDRIO.giro, k) }
  return reunion({ u, pantalla: await prendida('vuela', u, modo), figuras: figuras(u, { moby: [moby, donde] }) })
}

// ── Las cámaras de la sala ───────────────────────────────────────────────

// Desde la pantalla, de frente a quien está en `z`: muy cerca, con el campo
// abierto.
export const DE_FRENTE = (z) => fija([3.88, 1.3, z], [FILA, 1.35, z], 86)
// Moby, más alto, desde más abajo: a la altura de los otros, el pico le tapa la
// cara.
export const A_MOBY = fija([3.88, 1.0, DONDE.moby.en[2]], [FILA, 1.2, DONDE.moby.en[2]], 86)

export const TOMAS_3D = {
  // Desde atrás, los tres ante la pantalla.
  monitores: { escena: ante('vuela'), camara: fija([-1.6, 2.5, 0], [PANTALLA.x, 1.8, 0], 58) },
  ...CABINAS,

  pasando: { escena: ante('ataca', (u) => ({ moby: mobyQuieto(u, silaba(u)) })), camara: A_MOBY },
  metodologia: { escena: ante('ataca', (u) => ({ duckOne: duckOne.atras(null, silaba(u)) })), camara: DE_FRENTE(DONDE.duckOne.en[2]) },
  futuro: { escena: ante('ataca', (u) => ({ moby: MOBY.hablando(u, SIN_HUMO) })), camara: A_MOBY },
  antes: { escena: ante('ataca', (u) => ({ duke: DUKE.hablando(u) })), camara: DE_FRENTE(DONDE.duke.en[2]) },

  // Desde arriba, por sobre su hombro derecho: moby mira el monitor de la cara
  // de duky, y duke, a su lado, queda entero.
  mira: { escena: ante('vuela', (u) => ({ moby: [mobyQuieto(u), HACIA_DUKY] })), camara: fija([1.45, 2.4, 0.85], [PANTALLA.x, 1.3, -1.0], 62) },
  reflejo: alargar({ escena: seAcercaYSeRefleja, camara: fija(...ANTE_EL_REFLEJO) }, ACERCA[0], 1),
  nomegusta: { escena: seRefleja(DE_CERCA, { abre: silaba, llanto: () => 1 }), camara: fija(...DE_CERCA) },
}

