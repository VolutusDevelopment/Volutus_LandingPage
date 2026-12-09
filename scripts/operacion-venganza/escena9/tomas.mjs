// Las tomas de la escena 9, en 3D: qué se ve en el instante u ∈ [0, 1) y desde
// dónde, como las de la escena 7 (escena7/tomas.mjs). El guion, con sus líneas,
// está en src/lib/operacion-venganza/escena9.js; quien juega, pintado encima de
// la cabina, en visor.mjs.
//
// Duky vuela a 300 m (escena8/tomas.mjs) y su pelea se ve en la pantalla de
// la sala de mando, como en una película: tres planos largos (los misiles,
// que empiezan en `vuela`, el railgun y el tonel de `esquiva`), con la cámara
// que sigue al caza y el horizonte casi a nivel. Duck-one, moby y duke
// lo miran de pie frente a la pantalla, que se parte en tres monitores: la
// cara de duky, la pelea y el radar.

import { MAR, PANTALLA, colocar } from '../escena1/lugares.mjs'
import { transformar } from '../pilotos/tres.mjs'
import * as M from '../pilotos/modelos.mjs'
import { PERSONAJES, dukyFigura, figura, manosAndando, pDuke, pMoby } from '../pilotos/cuerpos.mjs'
import { silaba, suave } from '../escena1/personajes.mjs'
import { duckOne } from '../escena2/patoon.mjs'
import { K, fase, girar, giroHacia, reunion } from '../escena2/reunion.mjs'
import { ALTURA, conDuky, nubes } from '../escena8/tomas.mjs'
import { CANONES, MISILES, PUNTAS, enCabina } from '../escena8/hangar.mjs'
import { ABRE, aSuDistancia, abrir, alargar, cuadroGpu, proyectar } from '../tiras.mjs'
import { bala, fogonazo, grueso, misilEnVuelo, railgun } from '../pilotos/proyectiles.mjs'
import { ALTO, ANCHO, cuadrosDe } from '../../../src/lib/operacion-venganza/escena1.js'
import { TOMAS } from '../../../src/lib/operacion-venganza/escena9.js'
import { enemigo } from './visor.mjs'

const sum = (a, b) => a.map((v, i) => v + b[i])
const res = (a, b) => a.map((v, i) => v - b[i])
const esc = (a, k) => a.map((v) => v * k)
const uni = (a) => esc(a, 1 / Math.hypot(...a))
const lerp = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)
const tramo = (u, a, b) => suave((u - a) / (b - a))
const fija = (ojo, mira, campo) => () => [ojo, mira, campo]
const vuelta = (u) => (u % 1) * Math.PI * 2

const [, MOBY, DUKE] = PERSONAJES

// Lo que dura la tira de una toma, en segundos.
const segundosDe = (id) => {
  const toma = TOMAS.find((t) => t.id === id)
  return (cuadrosDe(toma) * toma.ms) / 1000
}

// ── Duky, feliz ──────────────────────────────────────────────────────────

// Duky, feliz con su cara de siempre: rebota en el asiento `saltos` veces por
// tira (un número par, para que la tira cierre), se mece hacia el lado de cada
// salto, cabecea y aletea.
export const ASIENTO = [-0.2, -1.8, 0]
export const dukyFeliz = (u, saltos = 4) => {
  const s = Math.sin(Math.PI * saltos * u)
  const sube = Math.abs(s)
  return transformar([12 * s, 0, 0], ASIENTO).formas(dukyFigura({ salto: 0.15 * sube, aletea: 45 * sube, cabeza: -10 * sube }))
}

// El caza con su maniobra en el instante u: alabeo, rumbo y cabeceo en
// grados, a 300 m sobre el mar, y `en`, lo que se corre de ahí.
export const enManiobra = ({ alabeo = 0, rumbo = 0, cabeceo = 0, en = [0, 0, 0] }) => transformar([alabeo, rumbo, cabeceo], [0, 0, 0], sum(ALTURA, en))
// El caza, con duky feliz, sin los primeros `disparados` misiles y con las
// compuertas de los cañones abiertas `canones` (escena8/hangar.mjs).
const elCaza = (u, { disparados = 0, canones = 0 } = {}) => conDuky({ motor: true, tren: false, t: u, disparados, canones }, dukyFeliz(u))

// Su cara, desde el tablero, como en la emoción de la escena 8: la ve su
// monitor en la sala. La cámara va adentro, así que el caza va sin el vidrio
// de la cúpula.
const SU_VUELO = (u) => [MAR, ...nubes(u), ...enManiobra({}).formas(elCaza(u).filter((f) => !f.vidrio))]
const SU_CARA = fija(sum(enCabina([3.4, 0.55, 0]), ALTURA), sum(enCabina([0, 0.3, 0]), ALTURA), 80)

// ── La pelea ─────────────────────────────────────────────────────────────
// Como en una película de verdad: un plano por toma, con la cámara que se
// mueve con el caza, y las armas que salen de donde las lleva el modelo
// (escena8/hangar.mjs): los tiros, de las bocas en el techo de las tomas de
// aire; los misiles, de sus rieles bajo las alas; el railgun, del morro.

export const MORRO = [9.7, 0, 0]

// Quien juega va adelante, a 140 m, y se mueve sin parar.
const BLANCO = (u) => sum(ALTURA, [140, 30 + 6 * Math.sin(vuelta(u) * 2), 24 * Math.sin(vuelta(u))])

// Quien juega donde lo vea `camara` (con su campo abierto `abre` veces),
// tapado por lo que tenga delante, con el anillo de su `clic`; si `blanco` da
// null, ya pasó de largo.
export const marcar = (camara, blanco, abre = ABRE, clic = () => 0) => (celdas, u, modo, distancias) => {
  const [c, en] = [camara(u), blanco(u)]
  if (en) aSuDistancia(celdas, distancias, Math.hypot(...res(en, c[0])), (cs) => enemigo(cs, u, modo, proyectar(c, en, abre), clic(u)))
}

// Una cámara de persecución, como desde otro avión que lo sigue: `atras` m
// detrás del caza `T`, `arriba` m más alta y `lado` m a su derecha, mirando
// `adelante` m delante de él y `alto` m más arriba. Rola solo `rola` de lo
// que rola el caza: el horizonte queda casi a nivel.
const arribaDe = (T) => res(T.punto([0, 1, 0]), T.punto([0, 0, 0]))
export const persecucion = ({ atras = 24, arriba = 6, lado = 4, adelante = 60, alto = 0, campo = 55, rola = 0.2 } = {}) => (T) => {
  const p = T.punto([0, 0, 0])
  const frente = uni(res(T.punto([1, 0, 0]), p))
  const derecha = uni([-frente[2], 0, frente[0]])
  return [sum(sum(p, esc(frente, -atras)), sum([0, arriba, 0], esc(derecha, lado))), sum(sum(p, esc(frente, adelante)), [0, alto, 0]), campo, lerp([0, 1, 0], arribaDe(T), rola)]
}

// El vapor que dejan las puntas de las alas cuando tira fuerte (`fuerza`, de
// 0 a 1): por donde pasaron en los PASOS instantes de antes, cada uno CADA s
// atrás, corridos por el aire que lo deja atrás (`aire`, m/s), unidos por
// hilos blancos que se afinan. `maniobra(u)` da el caza en el instante u de
// una tira de `segundos`.
const VAPOR = { pasos: 5, cada: 0.025 }
export const vapor = (maniobra, u, segundos, aire, [ojo, , campo], fuerza) => {
  if (fuerza <= 0) return []
  return PUNTAS.flatMap((punta) => {
    const pts = Array.from({ length: VAPOR.pasos + 1 }, (_, j) => sum(maniobra(u - (j * VAPOR.cada) / segundos).punto(punta), [-aire * j * VAPOR.cada, 0, 0]))
    return pts.slice(1).map((q, j) => M.hueso(pts[j], q, grueso(q, ojo, campo) * 0.7 * fuerza * (1 - j / VAPOR.pasos), M.RAMPAS.humo, { flat: '#f2eef8' }))
  })
}

// Los dos cañones disparan de a uno por turno, `cada` s, `tiros` tiros desde
// los `t` s de su ráfaga, hacia `blanco(t)`, donde está quien juega cuando
// sale cada tiro: cada uno tarda VIAJE s en llegar y sigue de largo. Al
// salir, su fogonazo.
const VIAJE = 0.25
export const tiros = ({ t, tiros: n, cada, T, blanco, camara }) =>
  Array.from({ length: n }, (_, k) => {
    const s = (t - k * cada) / VIAJE
    if (s < 0 || s > 1.5) return []
    const boca = T.punto(CANONES[k % 2])
    const hacia = blanco(k * cada)
    return [...bala(lerp(boca, hacia, Math.min(1.5, s + 0.12)), lerp(boca, hacia, s), camara), ...(s < 0.1 ? fogonazo(boca, res(hacia, boca), camara) : [])]
  }).flat()

// Una toma de la pelea con más de un plano: cada uno hasta su `hasta` (en u
// de la tira). Cada plano abre su campo como lo pide: el montaje lo lleva ya
// puesto en su cámara.
const montaje = (planos) => {
  const en = (u) => (planos.find(([hasta]) => u < hasta) ?? planos.at(-1))[1]
  return {
    abre: 1,
    escena: (u, modo) => en(u).escena(u, modo),
    camara: (u) => {
      const { camara, abre = ABRE } = en(u)
      const [ojo, mira, campo, vertical] = camara(u)
      return [ojo, mira, abrir(campo, abre), vertical]
    },
    encima: (celdas, u, modo, distancias) => en(u).encima?.(celdas, u, modo, distancias),
    fuentes: Object.fromEntries(Object.keys(planos[0][1].fuentes).map((quien) => [quien, (u) => en(u).fuentes[quien](u)])),
  }
}
// Dónde suena el caza de la maniobra `T` (sonidos.mjs): su motor y sus armas.
const suena = (T) => ({ duky: (u) => T(u).punto([0, 0, 0]) })

// Ataca, en dos planos. Primero, a la izquierda y un poco por debajo del
// ala, el plano que empieza en `vuela`, con el caza que se mece (VAIVEN),
// viendo cruzar los misiles: el primer par de MISILES, los de abajo junto al fuselaje, caen de
// su riel SUELTA s y se encienden hacia donde está quien juega, el derecho a
// los SALEN[0] s y el izquierdo, el que se ve, a los SALEN[1]; quien juega se
// corre y pasan de largo. Después, el railgun, desde atrás y a la izquierda: se
// carga CARGA s, lo que suena `rayo-carga`, mientras la cámara se acerca;
// dispara a los DISPARA s del plano, el caza retrocede y la cámara tiembla. Apunta adonde iba a estar quien juega, que
// se corre a tiempo.
const VAIVEN = (u) => 12 * Math.sin(vuelta(u) * 2)
const ATACA = segundosDe('ataca')
export const CORTE = 0.45
export const SALEN = [0.5, 0.8]
export const SUELTA = 0.35
const conMisiles = (() => {
  const T = (u) => enManiobra({ alabeo: VAIVEN(u) })
  const camara = (u) => [T(u).punto([2, -3, -16]), T(u).punto([-2, -0.6, -2]), 55, arribaDe(T(u))]
  return {
    escena: (u) => {
      const t = u * ATACA
      const salidos = SALEN.filter((sale) => t >= sale)
      const misiles = salidos.flatMap((sale, i) => {
        const desde = T(sale / ATACA)
        return misilEnVuelo(desde.punto(MISILES[i].slice(0, 3)), BLANCO(sale / ATACA), t - sale, 600 / ATACA, { suelta: SUELTA, adelante: res(desde.punto([1, 0, 0]), desde.punto([0, 0, 0])), camara: camara(u) })
      })
      return [MAR, ...nubes(u), ...T(u).formas(elCaza(u, { disparados: salidos.length })), ...misiles]
    },
    camara,
    encima: marcar(camara, BLANCO),
    fuentes: suena(T),
  }
})()
export const CARGA = 1
export const DISPARA = 1.9
const conRailgun = (() => {
  const t = (u) => (u - CORTE) * ATACA
  const tras = (u) => t(u) - DISPARA
  const retrocede = (u) => (tras(u) < 0 ? 0 : Math.min(1, tras(u) / 0.04) * Math.exp(-tras(u) / 0.3))
  const T = (u) => enManiobra({ en: [-0.8 * retrocede(u), 0, 0] })
  const disparo = BLANCO(CORTE + DISPARA / ATACA)
  const blanco = (u) => sum(BLANCO(u), [0, 0, 7 * tramo(t(u), DISPARA - 0.2, DISPARA + 0.05)])
  const camara = (u) => {
    const tiembla = tras(u) < 0 ? 0 : 0.3 * Math.exp(-tras(u) / 0.15)
    const ojo = sum(ALTURA, [-16 + 3 * tramo(t(u), DISPARA - CARGA, DISPARA), 2.2 + tiembla * Math.sin(t(u) * 90), -10 + tiembla * Math.cos(t(u) * 70)])
    return [ojo, sum(ALTURA, [25, 3, 2]), 50]
  }
  return {
    escena: (u) => [MAR, ...nubes(u), ...T(u).formas(elCaza(u, { disparados: 2 })), ...railgun(T(u).punto(MORRO), disparo, tras(u), camara(u), { carga: CARGA, dura: 0.3 })],
    camara,
    encima: marcar(camara, blanco),
    fuentes: suena(T),
  }
})()

// Esquiva: quien juega se le viene encima y hace clic; duky da un tonel
// volado alrededor del clic, del TONEL[0] al TONEL[1] de la tira (rola una
// vuelta entera mientras su centro da una vuelta de RADIO m), dejando el
// vapor de las puntas, y quien juega pasa de largo junto a la cámara, que lo
// sigue por su trayectoria, no por el tonel.
const ESQUIVA = segundosDe('esquiva')
export const TONEL = [0.3, 0.75]
const RADIO = 6
const CERCA = sum(ALTURA, [30, 6, 0])
const seLanza = (u) => (u < 0.3 ? lerp(BLANCO(0), CERCA, tramo(u, 0, 0.3)) : u < 0.6 ? lerp(CERCA, sum(ALTURA, [-30, 6, -4]), tramo(u, 0.3, 0.6)) : null)
const enTonel = (u) => {
  const a = vuelta(tramo(u, ...TONEL))
  return enManiobra({ alabeo: (a * 180) / Math.PI, en: [0, RADIO * (1 - Math.cos(a)) * 0.6, -RADIO * Math.sin(a)] })
}
const esquiva = (() => {
  const camara = () => persecucion({ atras: 28, arriba: 4, lado: -10, adelante: 25, campo: 58, rola: 0 })(enManiobra({}))
  return {
    escena: (u) => [MAR, ...nubes(u), ...enTonel(u).formas(elCaza(u, { disparados: 2 })), ...vapor(enTonel, u, ESQUIVA, 600 / ESQUIVA, camara(u), Math.sin(Math.PI * tramo(u, ...TONEL)))],
    camara,
    encima: marcar(camara, seLanza, ABRE, (u) => (u - 0.25) / 0.2),
    fuentes: suena(enTonel),
  }
})()

// En los monitores de la sala, la pelea en un plano que da la vuelta sin
// corte: el caza zigzaguea detrás de quien juega y, en medio de cada vuelta,
// abre las compuertas y suelta una ráfaga corta. Una vuelta dura lo que una
// tira de la sala.
const EN_LA_SALA = segundosDe('monitores')
const RAFAGA = [0.35, 0.6]
const zigzag = (u) => enManiobra({ alabeo: 25 * Math.sin(vuelta(u)) })
const compuertas = (u) => tramo(u, RAFAGA[0] - 0.05, RAFAGA[0]) - tramo(u, RAFAGA[1] + 0.05, RAFAGA[1] + 0.15)
const EN_PANTALLA = (() => {
  const camara = (u) => persecucion({ atras: 22, arriba: 5, lado: 5 })(zigzag(u))
  return {
    escena: (u) => {
      const T = zigzag(u)
      const t = (u - RAFAGA[0]) * EN_LA_SALA
      const rafaga = tiros({ t, tiros: 10, cada: 0.045, T, blanco: (s) => BLANCO(RAFAGA[0] + s / EN_LA_SALA), camara: camara(u) })
      return [MAR, ...nubes(u), ...T.formas(elCaza(u, { canones: compuertas(u) })), ...rafaga]
    },
    camara,
    encima: marcar(camara, BLANCO),
  }
})()

// Las tomas de la pelea, con los cuadros de escena9.js. Vuela es el comienzo
// del plano de los misiles, al mismo ritmo, antes de que caigan del riel: el
// último cuadro de vuela sigue sin salto al primero de ataca.
const VUELA = segundosDe('vuela')
const PELEA = {
  vuela: alargar(conMisiles, -VUELA / ATACA, 0),
  ataca: montaje([
    [CORTE, conMisiles],
    [1, conRailgun],
  ]),
  esquiva,
}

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

// Prendida: la cara de duky, la pelea y el radar. La cara abre el campo hasta
// cubrir de alto lo que cubría el cuadro cuadrado de antes; la pelea, la
// franja de 4:3 del medio.
const prendida = async (t, modo) => {
  const cara = await grabar({ escena: SU_VUELO, camara: SU_CARA, abre: ANCHO / ALTO }, t, modo)
  const vista = await grabar(EN_PANTALLA, t, modo)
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

// La sala con los tres y la pantalla prendida.
const ante = (cambios = () => ({})) => async (u, modo) => reunion({ u, pantalla: await prendida(u, modo), figuras: figuras(u, cambios(u)) })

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
  const pantalla = await (u < apaga ? prendida(u, modo) : apagada(colocar(moby.filter((f) => !f.pata), { k: K, ...AL_VIDRIO }), camara, u))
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
  return reunion({ u, pantalla: await prendida(u, modo), figuras: figuras(u, { moby: [moby, donde] }) })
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
  monitores: { escena: ante(), camara: fija([-1.6, 2.5, 0], [PANTALLA.x, 1.8, 0], 58) },
  ...PELEA,

  pasando: { escena: ante((u) => ({ moby: mobyQuieto(u, silaba(u)) })), camara: A_MOBY },
  metodologia: { escena: ante((u) => ({ duckOne: duckOne.atras(null, silaba(u)) })), camara: DE_FRENTE(DONDE.duckOne.en[2]) },
  futuro: { escena: ante((u) => ({ moby: MOBY.hablando(u, SIN_HUMO) })), camara: A_MOBY },
  antes: { escena: ante((u) => ({ duke: DUKE.hablando(u) })), camara: DE_FRENTE(DONDE.duke.en[2]) },

  // Desde arriba, por sobre su hombro derecho: moby mira el monitor de la cara
  // de duky, y duke, a su lado, queda entero.
  mira: { escena: ante((u) => ({ moby: [mobyQuieto(u), HACIA_DUKY] })), camara: fija([1.45, 2.4, 0.85], [PANTALLA.x, 1.3, -1.0], 62) },
  reflejo: alargar({ escena: seAcercaYSeRefleja, camara: fija(...ANTE_EL_REFLEJO) }, ACERCA[0], 1),
  nomegusta: { escena: seRefleja(DE_CERCA, { abre: silaba, llanto: () => 1 }), camara: fija(...DE_CERCA) },
}

