/**
 * Operación Venganza, nivel 2: «La rabia y la belleza», después de la escena 5.
 * Moby-Duck sale solo, furioso, y tras tres vistas llega Duke SkyDucker. Tiene
 * la forma de lib/operacion-venganza/nivel1.js. Moby grita en mayúsculas y
 * dispara como un A-10 de verdad: el cañón de siete tubos como una manguera,
 * a veces sin soltar el gatillo, cohetes sin guía, que salen derechos, y
 * bombas de racimo. Duke posa y suelta bengalas, que no hacen nada. Como
 * hablan los dos, cada uno lo hace desde su esquina (`LADOS`).
 */

import { SE_SEPARAN, ametralla, embestida, enCirculo, enFormacion, juntos } from './maniobras.js'

const MOBY = 'Moby-Duck'
const DUKE = 'Duke SkyDucker'

export const CAZAS = { moby: { hoja: 'moby' }, duke: { hoja: 'duke', destellos: true } }
export const LADOS = { [MOBY]: 'izquierda', [DUKE]: 'derecha' }

export const FICHAS = [
  {
    quien: MOBY,
    papel: 'La fuerza bruta',
    caza: 'A-10 Thunderbolt II',
    personalidad: 'Puro humeando y pañuelo rojo al viento. Habla a los gritos y, si llora, es el humo.',
  },
  {
    quien: DUKE,
    papel: 'El rostro del escuadrón',
    caza: 'F/A-18C Hornet',
    personalidad: 'Copete rubio y uniforme blanco de gala. Se peina entre destellos: vuela para la foto.',
  },
]
export const INTRO = 'Moby deja que su agresividad le gane, no acertando todas las veces. Duke está de apoyo moral.'
export const TRIUNFO = '¡JAJAJAJAJA! ¡ESO ES UN VERDADERO MONSTRUO!'

// El cañón de Moby: ráfagas de `dura` s cada `ciclo` s, un chorro de balas
// gruesas, en dos líneas apenas abiertas, que gira hacia quien juega a lo más
// `sigue` rad/s. Hay que
// adelantarse al chorro, o pasarle por detrás entre ráfaga y ráfaga.
function chorro(c, t, s, j, { ciclo = 2.2, dura = 1.2, cadencia = 0.09, sigue = 1.1, rapidez = 85 } = {}) {
  const dt = t - (s.chorro ?? t)
  s.chorro = t
  const hacia = Math.atan2(j.jugador.y - c.sy, j.jugador.x - c.sx)
  s.mira ??= hacia
  const d = Math.atan2(Math.sin(hacia - s.mira), Math.cos(hacia - s.mira))
  s.mira += Math.max(-sigue * dt, Math.min(sigue * dt, d))
  if (t % ciclo < dura && j.cada(s, 'bala', cadencia, t)) c.abanico(2, 0.12, rapidez, s.mira, { forma: 'gruesa' })
}

// Un cohete sin guía: sale hacia donde está quien juega, apenas abierto, y no dobla.
const cohete = (c) => c.misil({ guia: 0, abre: 0.16, rapidez: 125 })

// Una rueda alrededor del blanco, como la de un A-10 antes de cada pasada: a
// 170 m de la cámara de «Cañón», delante y arriba, ladeado hacia dentro.
const rueda = (ang) => [120 + 80 * Math.cos(ang), 80 + 10 * Math.sin(2 * ang), -85 + 80 * Math.sin(ang)]

// Fuego que camina: 7 tiros que caen en fila, uno tras otro, desde un costado
// de quien juega hasta pasarlo. Se esquiva saliéndose de la fila.
function caminata(c, j) {
  const { x, y } = j.jugador
  const ang = Math.random() * Math.PI * 2
  const [ox, oy] = [x + Math.cos(ang) * 70, y + Math.sin(ang) * 70]
  for (let i = 0; i < 7; i++) c.hondo(ox + (x - ox) * (i / 4), oy + (y - oy) * (i / 4), 1 + i * 0.12)
}

// Una bomba de racimo de Moby, que revienta en un anillo de balas gruesas.
const racimo = (c, n = 14) => c.racimo({ n, esquirlas: 30, forma: 'gruesa' })

export const VISTAS = [
  {
    nombre: 'Embestida',
    camara: { yaw: 0, pitch: 2, roll: 0 },
    cazas: ['moby'],
    dur: 15,
    lineas: [
      { texto: { cursor: 'Moby se lanza de frente contra el cursor, sin frenar.', huella: 'Moby se lanza de frente contra el dedo, sin frenar.' } },
      { quien: MOBY, texto: '¡TU MAMÁ NO TE VA A RECONOCER! ¡VOY A REDUCIR TU PANTALLA A CENIZAS! ¡VOY A…!' },
    ],
    presenta: (j) => j.cazas.moby.ir(j.w * 0.5, j.h * 0.36, 260, 2),
    // Cada embestida sale de otra forma: por encima o rompiendo a un lado.
    mover(t, s, j) {
      s.u = embestida(j.cazas.moby, t, s, j, { variada: true })
    },
    disparar(t, s, j) {
      const c = j.cazas.moby
      if (s.u < 0.2 || s.u > 0.7 || !c.enPantalla()) return
      if (j.cada(s, 'caminata', 1.5, t)) caminata(c, j)
      if (s.u > 0.5 && j.cada(s, 'tiro', 0.9, t)) c.abanico(3, 0.4, 60, undefined, { forma: 'gruesa' })
    },
  },
  {
    nombre: 'Metralla',
    camara: { yaw: -90, pitch: 4, roll: 0 },
    cazas: ['moby'],
    avance: 0,
    fondo: 0,
    dur: 16,
    lineas: [
      { texto: 'Moby da una calada al puro y llora. Tose mientras intenta mantener el avión estable.' },
      { quien: MOBY, texto: 'Estoy perfecto.' },
      { quien: DUKE, texto: '¿Estás llorando? Patéticooo.' },
      { quien: MOBY, texto: '¡ES EL HUMO TÁCTICO!' },
    ],
    presenta: (j) => j.cazas.moby.ir(j.w * 0.72, j.h * 0.3, 110, 2.5),
    mover(t, s, j) {
      s.n = ametralla(j.cazas.moby, t, s, j, { periodo: 3.6, desde: 0.68, arriba: j.h * 0.22, cuanto: [0.7, 1], a: 100 })
    },
    // Cerca, ráfagas de cañón; lejos, salvas de cuatro cohetes.
    disparar(t, s, j) {
      const c = j.cazas.moby
      if (!c.enPantalla(j.w * 0.05)) return
      if (s.n % 2 === 0) chorro(c, t, s, j, { cadencia: 0.04, dura: 1.6, rapidez: 95 })
      else if (t % 1.5 < 0.6 && j.cada(s, 'cohete', 0.12, t)) cohete(c)
    },
  },
  {
    nombre: 'Cañón',
    camara: { yaw: -35, pitch: 28, roll: 6 },
    cazas: ['moby'],
    avance: 0,
    fondo: 0,
    dur: 16,
    lineas: [
      { texto: 'Moby da vueltas en rueda, aprieta el gatillo del cañón y no lo suelta.' },
      { quien: MOBY, texto: '¡SIETE CAÑONES! ¡TREINTA MILÍMETROS! ¡QUÉDATE QUIETO!' },
      { quien: DUKE, texto: 'Qué ruido más vulgar.' },
    ],
    presenta: (j) => j.cazas.moby.ir(j.w * 0.6, j.h * 0.3, 170, 2),
    mover(t, s, j) {
      j.cazas.moby.enMundo(rueda(0.55 * t), 5)
    },
    // Fuego continuo 4 s, que sigue a quien juega sin alcanzarlo si no se
    // detiene: hay que darle la vuelta. Mientras el cañón se enfría, una bomba
    // de racimo y cohetes.
    disparar(t, s, j) {
      const c = j.cazas.moby
      const fase = (t + 1) % 5.5
      if (fase < 4) {
        chorro(c, t, s, j, { ciclo: 5.5, dura: 5.5, cadencia: 0.03, sigue: 1.2, rapidez: 125 })
        j.sacudir(0.25)
      } else {
        if (j.cada(s, 'racimo', 5.5, t, 4)) racimo(c, 18)
        if (fase > 4.4 && j.cada(s, 'cohete', 0.09, t)) cohete(c)
      }
    },
  },
  {
    nombre: 'La belleza',
    camara: { yaw: -55, pitch: 8, roll: -6 },
    avance: 0,
    fondo: 0,
    dur: 18,
    lineas: [
      { texto: 'Duke entra a la batalla: su avión hace un giro elegante y entra en una formación simétrica.' },
      { quien: DUKE, texto: 'Observa, Moby. Precisión, control y elegancia.' },
      { quien: MOBY, texto: '¡YA CÁLLATE!' },
    ],
    // Mientras hablan, Duke toma su puesto al ala de Moby, en el horizonte.
    presenta(j) {
      juntos([j.cazas.moby, j.cazas.duke], j.w / 2, j.h * 0.42, 1000, 2)
    },
    // Cargan juntos hacia quien juega y se separan antes de llegar, cada vez
    // de otra forma (`enFormacion`).
    mover(t, s, j) {
      s.u = enFormacion([j.cazas.moby, j.cazas.duke], t, s, j)
    },
    // Mientras vienen juntos, Moby pega con el cañón y bombas de racimo; al
    // separarse suelta una más, y Duke posa con sus bengalas, que no hacen
    // nada.
    disparar(t, s, j) {
      const { moby, duke } = j.cazas
      if (j.cada(s, 'soplo', 5, t, 3)) {
        s.soplos = (s.soplos ?? 0) + 1
        j.soplar(s.soplos % 2 ? 1 : -1, 0.8, 2.4)
      }
      const separados = s.u >= SE_SEPARAN
      if (separados && !s.separados) {
        duke.bengalas(6)
        racimo(moby, 18)
      }
      s.separados = separados
      if (separados || !moby.enPantalla(j.w * 0.05)) return
      chorro(moby, t, s, j, { cadencia: 0.045, ciclo: 2.4, dura: 1.9 })
      if (j.cada(s, 'racimo', 1.1, t, 1)) racimo(moby, 16)
    },
  },
  {
    nombre: 'Desde abajo',
    camara: { yaw: -20, pitch: 62, roll: 0 },
    vaiven: (t) => 0.4 * Math.sin(t * 0.45),
    avance: 0,
    fondo: 0,
    dur: 18,
    lineas: [
      {
        texto: {
          cursor: 'Moby y Duke vuelan en círculos sobre el cursor, cada uno para su lado.',
          huella: 'Moby y Duke vuelan en círculos sobre el dedo, cada uno para su lado.',
        },
      },
      { quien: DUKE, texto: 'Sal de mi encuadre.' },
    ],
    presenta(j) {
      j.cazas.moby.ir(j.w * 0.65, j.h * 0.35, 170, 2)
      j.cazas.duke.ir(j.w * 0.35, j.h * 0.3, 170, 2)
    },
    mover(t, s, j) {
      j.cazas.moby.enMundo(enCirculo(0.8 * t, 70, 150), 6)
      j.cazas.duke.enMundo(enCirculo(Math.PI - 0.8 * t, 50, 120), 6)
    },
    // Duke suelta bengalas mientras gira; Moby, bombas de racimo y ráfagas.
    disparar(t, s, j) {
      const { moby, duke } = j.cazas
      if (j.cada(s, 'bengalas', 0.9, t)) duke.bengalas(3)
      if (j.cada(s, 'racimo', 1.3, t, 1)) racimo(moby, 16)
      chorro(moby, t, s, j, { ciclo: 3, dura: 1, cadencia: 0.1 })
    },
  },
]

// Al terminar sigue la escena 6, con la alarma de combustible.
export const FINAL = [
  { quien: MOBY, texto: '¡YA CASI TE TENGO! ¡NO TE MUEVAS!' },
  { quien: DUKE, texto: 'Sigue así, Moby. Te ves muy natural.' },
]
