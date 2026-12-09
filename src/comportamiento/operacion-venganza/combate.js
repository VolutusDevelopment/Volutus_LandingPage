/**
 * El combate de Operación Venganza (paginas/OperacionVenganza.jsx, `Nivel`): el
 * guion del nivel que diga `data-nivel` (lib/operacion-venganza/nivel1.js,
 * nivel2.js o nivel3.js) contra quien juega, que es el cursor o, con el dedo,
 * una huella. Lo corre el juego
 * (src/comportamiento/operacion-venganza/operacion-venganza.js) en la misma
 * página que las escenas, uno tras otro: cada nivel empieza de cero, y al
 * terminar suelta lo que escuchaba, para su lienzo y le avisa al juego, que
 * sigue con las escenas.
 *
 * El cielo es un mundo en 3D pintado pixel a pixel en un lienzo chico que el
 * CSS agranda sin suavizar: las franjas del atardecer, el sol medio hundido, el
 * mar con sus olas y las nubes, y la cámara vuela hacia +x a `V` m/s. Los cazas
 * son los de las escenas, desde sus hojas (lib/operacion-venganza/cazas.js): se
 * elige el cuadro según desde dónde se lo ve y se gira según hacia dónde se
 * ladea. Lejos, en el mar, navega una flota de portaaviones (`barcos`), de
 * la misma forma. Las balas y quien juega viven en el plano de la pantalla,
 * como en un combate por turnos: cada vista del guion mueve la cámara y
 * cambia los patrones, y al empezar cada una se habla: los cazas ya
 * maniobran, pero no atacan hasta que termina. El texto avanza solo, al
 * ritmo de lo que tarda leerlo.
 *
 * Quien juega va justo donde está el ratón, o se arrastra 1:1 con el dedo
 * desde cualquier parte, o con las flechas; solo las ráfagas lo corren. Los
 * cazas disparan como los de verdad: solo hacia adelante, desde el morro, con
 * armas que se ven como las reales (lib/operacion-venganza/armas.js), y solo
 * si quien juega les queda delante: si no, no lo persiguen, sino que guardan
 * el tiro hasta que su propio vuelo los deja apuntándole. Antes de jugar, en la portada, la cámara queda quieta y los
 * cazas vuelan alrededor como en una exhibición, con la física de un avión
 * de verdad.
 *
 * Con sonido (src/lib/audio.js), todo lo de un caza llega con el retraso del
 * sonido, a 340 m/s: se oye desde donde estaba cuando sonó. Su motor suena
 * mientras se lo ve (en la portada, también cuando no): más fuerte y más claro
 * mientras más cerca, del lado de la cámara en que estaba (a cada oído, como
 * llega de verdad) y más agudo mientras se acerca (el Doppler: así se oye
 * venir una embestida). Cada pasada junto a la cámara suena con lo más fuerte
 * cuando llega el sonido de cuando pasó. Cada arma suena al disparar, cuando
 * llega (en los cañones, primero restallan las balas que pasan rozando y
 * después llega el estampido), y mientras un misil te sigue suena la alarma
 * de blanco fijado. Cada nivel tiene su música.
 */

import { NIVELES } from '../../lib/operacion-venganza/juego.js'
import { ALTURAS, GIROS, LADO, LLENADO, PORTAAVIONES, RADIO, RETRATOS, rutaDeCaza } from '../../lib/operacion-venganza/cazas.js'
import { quieto } from '../../lib/movimiento.js'
import { hablar, panDe, pausar as pausarSonido, precargar, tocar, tocarMusica } from '../../lib/audio.js'
import { BORDE, FLECHA, HUELLA, escalaDe, unidadDe } from '../../lib/operacion-venganza/flecha.js'
import { BANDA, BENGALA, BOMBA, ESQUIRLA, HUMO, LLAMA, MISIL, RAILGUN, TRAZADORA } from '../../lib/operacion-venganza/armas.js'
import { formarNube, pintarBocanada } from './nubes.js'

const V = 150 // m/s, la velocidad de la cámara, si la vista no dice otra (`velocidad`)
const ALT = 300 // m sobre el mar, como duky en la escena 8: la de las nubes y la de la cámara si la vista no dice otra (`altura`)
const TAN = 0.62 // medio campo de visión, en el lado corto de la pantalla
const PIXELES_POR_METRO = (LADO * LLENADO) / (2 * RADIO) // en la hoja del caza
const PV_MAX = 100
const DANO = 6 // lo que quita cada golpe, si el guion no dice otro (`DANO`)
const RAD = Math.PI / 180
// El diálogo se escribe rápido y cada línea queda lo justo para terminar de leerla.
const LETRAS_POR_SEGUNDO = 75
const leer = (texto) => Math.max(0.9, 0.35 + texto.length * 0.022)

// ── Vectores ──────────────────────────────────────────────────────────────
const sum = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const res = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const esc = (a, k) => [a[0] * k, a[1] * k, a[2] * k]
const pto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const largo = (a) => Math.hypot(a[0], a[1], a[2])
const uni = (a) => esc(a, 1 / (largo(a) || 1))
const lerp = (a, b, q) => a + (b - a) * q
const limitar = (v, a, b) => Math.min(b, Math.max(a, v))
const suave = (q) => q * q * q * (q * (q * 6 - 15) + 10)

// Resorte críticamente amortiguado, exacto para cualquier dt: llega sin pasarse.
function resorte(s, objetivo, w, dt) {
  const x = s.x - objetivo
  const e = Math.exp(-w * dt)
  const t = (s.v + w * x) * dt
  s.x = objetivo + (x + t) * e
  s.v = (s.v - w * t) * e
}

const rgba = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  return (0xff000000 | ((n & 0xff) << 16) | (n & 0xff00) | (n >> 16)) >>> 0
}

let raiz, lienzo, ctx, guion, VISTAS
let w = 0, h = 0, escala = 2, k = 1, imagen, pix
// Cuántos pixeles del lienzo mide un pixel del guion (flecha.js, `unidadDe`):
// lo que se mueve va así de rápido en la pantalla con cualquier pixel. Lo que
// se dibuja pixel a pixel (quien juega, las balas, la mira) guarda sus pixeles.
let unidad = 1

function ajustar() {
  const antes = [w, h]
  escala = escalaDe(raiz.clientWidth, raiz.clientHeight)
  unidad = unidadDe(raiz.clientWidth, raiz.clientHeight) / escala
  w = Math.ceil(raiz.clientWidth / escala)
  h = Math.ceil(raiz.clientHeight / escala)
  lienzo.width = w
  lienzo.height = h
  lienzo.style.width = `${w * escala}px`
  lienzo.style.height = `${h * escala}px`
  ctx.imageSmoothingEnabled = false
  imagen = ctx.createImageData(w, h)
  pix = new Uint32Array(imagen.data.buffer)
  k = Math.min(w, h) / 2 / TAN
  if (!antes[0]) return
  const fx = w / antes[0], fy = h / antes[1]
  objetivo.x *= fx
  objetivo.y *= fy
  for (const b of balas) {
    b.x *= fx
    b.y *= fy
    if (b.tx == null) continue
    b.tx *= fx
    b.ty *= fy
    if (b.x0 == null) continue
    b.x0 *= fx
    b.y0 *= fy
  }
}

// ── La cámara ─────────────────────────────────────────────────────────────
function base(yaw, pitch, roll) {
  const cp = Math.cos(pitch)
  const F = [cp * Math.cos(yaw), Math.sin(pitch), cp * Math.sin(yaw)]
  const R0 = uni(cruz(F, [0, 1, 0]))
  const U0 = cruz(R0, F)
  const cr = Math.cos(roll), sr = Math.sin(roll)
  return { F, R: sum(esc(R0, cr), esc(U0, sr)), U: res(esc(U0, cr), esc(R0, sr)) }
}

const enRadianes = ({ yaw, pitch, roll }) => ({ yaw: yaw * RAD, pitch: pitch * RAD, roll: roll * RAD })

const camara = {
  desde: null,
  hacia: null,
  t: 1,
  dur: 1,
  x: 0,
  alt: ALT,
  v: V,
  vaiven: { x: 0, v: 0 }, // el giro que trae cada vista
  viento: { x: 0, v: 0 }, // lo que la inclinan las ráfagas
  sacudida: 0,
}

// Cada vista lleva la cámara a sus ángulos, a su altura sobre el mar y a su velocidad.
const poseDe = (vista) => ({ ...enRadianes(vista.camara), alt: vista.altura ?? ALT, v: vista.velocidad ?? V })

function camaraHacia(vista, dur = 2.6) {
  camara.desde = angulos()
  camara.hacia = poseDe(vista)
  camara.t = 0
  camara.dur = dur
}

function angulos() {
  const q = suave(Math.min(1, camara.t / camara.dur))
  const { desde: a, hacia: b } = camara
  const dy = Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw))
  return { yaw: a.yaw + dy * q, pitch: lerp(a.pitch, b.pitch, q), roll: lerp(a.roll, b.roll, q), alt: lerp(a.alt, b.alt, q), v: lerp(a.v, b.v, q) }
}

const ojo = () => [camara.x, camara.alt, 0]

// La estable, para poner los cazas; la que se ve suma la turbulencia y el
// viento. El vaivén de cada vista corre desde que empieza.
let estable, vista
function moverCamara(dt) {
  camara.t += dt
  const a = angulos()
  camara.alt = a.alt
  camara.v = a.v
  camara.x += camara.v * dt
  const actual = VISTAS[vistaActual]
  resorte(camara.vaiven, actual.vaiven && !quieto() ? actual.vaiven(tVista) : 0, 1.2, dt)
  resorte(camara.viento, quieto() ? 0 : -viento.x * 0.14, 3, dt)
  camara.sacudida = Math.max(0, camara.sacudida - dt * 3)
  estable = base(a.yaw, a.pitch, a.roll + camara.vaiven.x)
  const calma = quieto() ? 0 : 1
  const aire = calma * (0.5 + Math.abs(viento.x) * 1.4)
  const temblor = calma * camara.sacudida * 0.02
  vista = base(
    a.yaw + calma * 0.004 * Math.sin(reloj * 0.37),
    a.pitch + RAD * aire * (0.5 * Math.sin(reloj * 0.71) + 0.25 * Math.sin(reloj * 2.3)) + temblor * Math.sin(reloj * 61),
    a.roll + camara.vaiven.x + camara.viento.x + RAD * aire * 0.8 * Math.sin(reloj * 0.53) + temblor * Math.sin(reloj * 47),
  )
}

// Dónde cae un punto del mundo en la pantalla: [x, y, distancia] o null.
function proyectar(p) {
  const v = res(p, ojo())
  const a = pto(v, vista.F)
  if (a < 4) return null
  return [w / 2 + (pto(v, vista.R) / a) * k, h / 2 - (pto(v, vista.U) / a) * k, a]
}

// ── El cielo y el mar, pixel a pixel ──────────────────────────────────────
// Franjas del atardecer por la tangente de la elevación, como en las tiras,
// onduladas según hacia dónde se mire; arriba, el azul se oscurece en anillos.
const CIELO = [
  [0.022, rgba('#fbc46e')],
  [0.065, rgba('#f3a07a')],
  [0.125, rgba('#dc9a98')],
  [0.2, rgba('#bd9bbd')],
  [0.32, rgba('#a09fd6')],
  [0.52, rgba('#839de0')],
  [0.85, rgba('#6f96e2')],
  [1.4, rgba('#6089dc')],
  [2.6, rgba('#557dd4')],
  [Infinity, rgba('#4b72cc')],
]
// El mar, por lo hondo que se mira: su color y el de sus olas.
const MAR = [
  [0.018, rgba('#c495a8'), rgba('#ecc0c0')],
  [0.045, rgba('#9a86b6'), rgba('#c2acd6')],
  [0.1, rgba('#7470ac'), rgba('#a09ad6')],
  [Infinity, rgba('#5c5b9e'), rgba('#8584cc')],
]
const SOL = rgba('#fff0b8'), HALO = rgba('#ffd98c'), BRILLO = rgba('#ffd59a')
const SOL_AZ = -1.15, SOL_EL = 0.028, SOL_R = 0.05

const azar = (a, b, c) => {
  let n = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 1274126177)) | 0
  n = Math.imul(n ^ (n >>> 13), 1274126177)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}

// Los senos y el arco tangente de cada pixel eran casi todo lo que tardaba el
// cielo. Cuánto ondulan las franjas va en una tabla, por el acimut «de
// diamante» hacia (x, z): crece con el de verdad (de 0 a 4 en una vuelta) y
// no necesita arco tangente. El de verdad, solo cerca del sol.
const diamante = (x, z) => (z >= 0 ? (x >= 0 ? z / (x + z) : 1 - x / (z - x)) : x < 0 ? 2 - z / (-x - z) : 3 + x / (x - z))
const ONDAS = 16384
const ONDAS_POR_CUARTO = ONDAS / 4
const ONDA = Float32Array.from({ length: ONDAS }, (_, i) => {
  const d = (i + 0.5) / ONDAS_POR_CUARTO
  const f = d % 1
  const [x, z] = [[1 - f, f], [-f, 1 - f], [f - 1, -f], [f, f - 1]][Math.floor(d)]
  const az = Math.atan2(z, x)
  return 0.009 * Math.sin(az * 6 + 1.3) + 0.005 * Math.sin(az * 13)
})

// Cuánto se aparta del sol, en acimut, lo que se ve hacia (dx, dz).
function alSol(dx, dz) {
  const daz = Math.atan2(dz, dx) - SOL_AZ
  return daz > Math.PI ? daz - 2 * Math.PI : daz < -Math.PI ? daz + 2 * Math.PI : daz
}

function pintarCielo() {
  const { F, R, U } = vista
  const deriva = reloj * 2.5
  let p = 0
  for (let j = 0; j < h; j++) {
    const sy = (h / 2 - j - 0.5) / k
    const bx = F[0] + U[0] * sy, by = F[1] + U[1] * sy, bz = F[2] + U[2] * sy
    for (let i = 0; i < w; i++, p++) {
      const sx = (i + 0.5 - w / 2) / k
      const dx = bx + R[0] * sx, dy = by + R[1] * sx, dz = bz + R[2] * sx
      const hor = Math.sqrt(dx * dx + dz * dz)
      const e = dy / hor
      if (e >= 0) {
        const de = e - SOL_EL
        if (de * de < SOL_R * SOL_R * 2.2) {
          const daz = alSol(dx, dz)
          const d2 = daz * daz + de * de
          if (d2 < SOL_R * SOL_R * 2.2) {
            pix[p] = d2 < SOL_R * SOL_R ? SOL : HALO
            continue
          }
        }
        const ondulada = e + ONDA[(diamante(dx, dz) * ONDAS_POR_CUARTO) | 0]
        let b = 0
        while (ondulada > CIELO[b][0]) b++
        pix[p] = CIELO[b][1]
        continue
      }
      // Donde el rayo toca el agua, olas cortas fijas en el mundo; más grandes
      // a lo lejos, para que no titilen, y doradas bajo el sol.
      const ne = -e
      let b = 0
      while (ne > MAR[b][0]) b++
      let color = MAR[b][1]
      const t = camara.alt / -dy
      const lejos = t * hor
      if (lejos < 3600) {
        const nivel = lejos < 320 ? 0 : lejos < 700 ? 1 : lejos < 1500 ? 2 : 3
        const tam = 1 << nivel
        const fz = (dz * t + deriva * 0.4) / (3.2 * tam)
        const iz = Math.floor(fz)
        const fx = (camara.x + dx * t + deriva + azar(iz, 7, nivel) * 40) / (9 * tam)
        const ix = Math.floor(fx)
        const cx = fx - ix, cz = fz - iz
        // Una ola de cada cinco y, bajo el sol, una de cada dos, que brilla.
        // Hacia dónde queda el sol, que cuesta, solo donde puede haber ola.
        if (cz > 0.35 && cz < 0.62 && cx > 0.12 && cx < 0.72) {
          const suerte = azar(ix, iz, nivel)
          const sol = suerte < 0.5 && Math.abs(alSol(dx, dz)) < 0.045 + ne * 0.12
          if (sol) color = BRILLO
          else if (suerte < 0.2) color = MAR[b][2]
        }
      }
      pix[p] = color
    }
  }
  ctx.putImageData(imagen, 0, 0)
}

// ── Las nubes ─────────────────────────────────────────────────────────────
// Nubes de verdad, cada una distinta (./nubes.js), alrededor de la cámara;
// las que quedan atrás nacen de nuevo adelante. Ninguna en el camino de la
// cámara, contando lo que mide.
const nubes = []
const SOL_DIR = uni([Math.cos(SOL_AZ), SOL_EL, Math.sin(SOL_AZ)])
function nuevaNube(cualquiera) {
  const nube = formarNube(SOL_DIR)
  const z = (Math.random() * 2 - 1) * 1700
  let y = ALT - 150 + Math.random() * 440
  if (Math.abs(z) < 150 + nube.radio && Math.abs(y - ALT) < 60 + nube.radio) y = ALT + 60 + nube.radio + Math.random() * 150
  const x = camara.x + (cualquiera ? (Math.random() * 2 - 1) * 1700 : 1700 + Math.random() * 300)
  return { ...nube, p: [x, y, z], v: [2 + Math.random() * 5, 0, -3 + Math.random() * 6] }
}

// Cada una deriva a lo suyo (`v`, en m/s), y el viento las corre de lado en
// la pantalla, a ras del mundo. Las que se adelantan (con la cámara quieta,
// en la portada) vuelven por detrás.
function moverNubes(dt) {
  const lado = uni([estable.R[0], 0, estable.R[2]])
  const empuje = viento.x * 90 * dt
  nubes.forEach((n, i) => {
    n.p[0] += lado[0] * empuje + n.v[0] * dt
    n.p[2] += lado[2] * empuje + n.v[2] * dt
    if (n.p[0] < camara.x - 1800) nubes[i] = nuevaNube(false)
    else if (n.p[0] > camara.x + 2000) n.p[0] -= 3800
    else if (n.p[2] > 1800) n.p[2] -= 3600
    else if (n.p[2] < -1800) n.p[2] += 3600
  })
}

// Sus bocanadas de atrás hacia adelante, suavizadas para que al derivar no
// tiemblen pixel a pixel, cada una con su luz. De cara al sol, la nube se ve
// a contraluz: se oscurece, menos el borde del lado del sol, que brilla. A lo
// lejos se funde con el cielo (también la que nace adelante, que así no
// aparece de golpe), y la que pasa muy cerca se esfuma.
function pintarNube(n, [x, y, a]) {
  const alcance = (n.radio / a) * k
  if (x + alcance < 0 || x - alcance > w || y + alcance < 0 || y - alcance > h) return
  const aire = 1 - limitar((a - 900) / 1100, 0, 1)
  if (!aire) return
  const mirada = uni(res(n.p, ojo()))
  const haciaElSol = pto(mirada, SOL_DIR)
  const contraluz = Math.max(0, haciaElSol) ** 3
  // El lado de la nube que da al sol, visto desde aquí, por su radio.
  const ladoDelSol = esc(uni(res(SOL_DIR, esc(mirada, haciaElSol))), 1 / n.radio)
  const vistas = []
  for (const b of n.bocanadas) {
    const sp = proyectar(sum(n.p, b.p))
    if (sp && sp[2] > 20 && (b.r / sp[2]) * k > 0.7) vistas.push([sp, (b.r / sp[2]) * k, b])
  }
  vistas.sort((p, q) => q[0][2] - p[0][2])
  ctx.imageSmoothingEnabled = true
  for (const [[bx, by, ba], r, b] of vistas) {
    const luz = b.luz + contraluz * (1.4 * Math.max(0, pto(b.p, ladoDelSol)) - 0.3)
    ctx.globalAlpha = b.opacidad * aire * limitar((ba - 20) / 60, 0, 1)
    pintarBocanada(ctx, luz, b.variante, bx, by, r)
  }
  ctx.globalAlpha = 1
  ctx.imageSmoothingEnabled = false
}

// ── Los cazas ─────────────────────────────────────────────────────────────
// Cada caza del guion (`CAZAS`) se mueve en la pantalla (x, y) y en
// profundidad (a, en metros) con resortes; su orientación sale de cómo se
// mueve por el mundo, y se ladea hacia donde gira, como un avión de verdad.
// El guion lo mueve y dispara con sus métodos (`METODOS`). En la portada, en
// cambio, vuela solo, con la física de un avión (`volar`). Uno con
// `destellos` lleva brillos alrededor, y uno con `torpeza` (de 0 a 1) vuela
// como quien recién aprende: el ala le sube y le baja sin querer y, cada
// tanto, da un tirón de mandos y vuelve a su sitio corrigiendo.
const cazas = {}

function nuevoCaza({ hoja, destellos = false, torpeza = 0 }) {
  const c = {
    nombre: hoja,
    hoja: Object.assign(new Image(), { src: rutaDeCaza(hoja) }),
    motor: null,
    fuego: null,
    rugido: null,
    cede: 0,
    oido: 0,
    d: null,
    rumbo: 0,
    encara: 0,
    boca: [0, 0],
    barrena: 0,
    tiros: 0,
    cerca: false,
    destellos,
    torpeza,
    tiron: 1,
    titubeo: 0,
    tonelActual: null,
    x: { x: -w, v: 0 },
    y: { x: -h, v: 0 },
    a: { x: 600, v: 0 },
    meta: [-w, -h, 600],
    firmeza: 4,
    P: null,
    girar: true,
    vel: [V, 0, 0],
    acel: [0, 0, 0],
    Fw: [1, 0, 0],
    Uw: [0, 1, 0],
    sx: 0,
    sy: 0,
    svx: 0,
    cola: null,
    fogonazo: 0,
    soplo: 0,
    visible: false,
    presente: false,
    pendientes: [],
    alSoltar: 0,
    vuelo: null,
    ecos: [],
  }
  for (const [nombre, metodo] of Object.entries(METODOS)) c[nombre] = (...args) => metodo(c, ...args)
  return c
}

// Hacia (x, y) en la pantalla, a `a` metros, corrido `desvio` metros a la
// derecha y hacia arriba: así dos que vuelan juntos se mantienen a la misma
// distancia mientras se acercan.
function ir(c, x, y, a, firmeza = c.firmeza, [dx, dy] = [0, 0]) {
  c.meta = [x + (dx * k) / a, y - (dy * k) / a, a]
  c.firmeza = firmeza
}

// Aparece ahí de golpe (fuera de la pantalla), ya volando a `vx` px/s del lienzo.
function saltar(c, x, y, a, vx = 0) {
  c.x = { x, v: vx }
  c.y = { x: y, v: 0 }
  c.a = { x: a, v: 0 }
  c.meta = [x, y, a]
  c.P = null
  c.d = null
  // Lo que sonó donde estaba antes ya no llega desde ahí.
  c.ecos = []
}

// A un punto del mundo, a `d` metros de la cámara (x adelante, y arriba).
function enMundo(c, d, firmeza) {
  const a = Math.max(5, pto(d, estable.F))
  ir(c, w / 2 + (pto(d, estable.R) / a) * k, h / 2 - (pto(d, estable.U) / a) * k, a, firmeza)
}

// Medio lado, en px de la pantalla, de un caza a `a` metros.
const medioLado = (a) => ((LADO / 2) * k) / a / PIXELES_POR_METRO

// Un circuito, como el de un caza de verdad: cruza la pantalla a `a` m hasta
// salir entero por el borde, vira alejándose con las alas inclinadas, la
// vuelve a cruzar más lejos, al revés, y vira de vuelta hacia la cámara. Sin
// saltos: el viraje lejano se ve en la pantalla y el cercano cae fuera. Cada
// `periodo` s, un cruce y un viraje; `desde` corre el primero, en partes de
// un periodo, e `y` es su altura en la pantalla en el
// cruce cercano. Al empezar cada cruce cercano suena su pasada, con lo más
// fuerte cuando cruza el medio. Devuelve el número del cruce: los pares,
// cerca y hacia la derecha.
function pasada(c, t, periodo, desde, y, a) {
  const tt = t + desde * periodo
  const n = Math.floor(tt / periodo)
  const B = ((w / 2 + medioLado(a) + 2) * a) / k
  const R = a * 0.3
  const z = ((h / 2 - y) * a) / k
  const recta = 2 * B
  const s = (tt / periodo - n) * (recta + Math.PI * R)
  const lejos = n % 2
  if (!lejos && s < B && c.cruce !== n && a < CERCA) {
    c.cruce = n
    pasar(c, ((B - s) * periodo) / (recta + Math.PI * R), a)
  }
  let b, d
  if (s < recta) {
    b = -B + s
    d = lejos ? a + 2 * R : a
  } else {
    const giro = (s - recta) / R
    b = B + R * Math.sin(giro)
    d = a + R + (lejos ? R : -R) * Math.cos(giro)
  }
  if (lejos) b = -b
  ir(c, w / 2 + (b * k) / d, h / 2 - (z * k) / d, d, 10)
  return n
}

// Un tonel: `vueltas` vueltas enteras sobre su eje en `dur` s, hacia `lado`.
// El que está dando va en `tonelActual`: `tonel` es el método del guion.
function tonel(c, lado = 1, dur = 0.9, vueltas = 1) {
  if (!c.tonelActual) tocarDesde(c, 'tonel', { entra: 0.15, sale: 0.3 })
  c.tonelActual ??= { t: 0, dur, lado, vueltas }
}

const enPantalla = (c, m = 0) => c.presente && c.visible && c.sx > m && c.sx < w - m && c.sy > m && c.sy < h - m

// Se va por arriba, lejos; ya no dispara.
function irse(c) {
  c.presente = false
  ir(c, w * 1.4, -h * 0.5, 700, 1.6)
}

// En la portada vuela solo, como un avión de verdad (`volar`); jugando, lo
// lleva el guion (`seguir`).
function moverCaza(c, dt) {
  if (estado === 'portada') volar(c, dt)
  else seguir(c, dt)
  const sp = proyectar(c.P)
  c.visible = Boolean(sp)
  if (sp) {
    c.svx = (sp[0] - c.sx) / (dt || 1)
    c.sx = sp[0]
    c.sy = sp[1]
  }
  // Hacia dónde apunta el morro en la pantalla, dónde queda la boca de sus
  // armas y cuánto mira a la cámara (1, de frente; -1, de espaldas): de eso
  // sale hacia dónde puede disparar (`alFrente`).
  const morro = sp && proyectar(sum(c.P, esc(c.Fw, 7)))
  if (morro) c.rumbo = Math.atan2(morro[1] - sp[1], morro[0] - sp[0])
  c.boca = morro ? [morro[0], morro[1]] : [c.sx, c.sy]
  c.encara = -pto(c.Fw, vista.F)
  alApuntar(c)
  c.fogonazo = Math.max(0, c.fogonazo - dt)
  if (c.tonelActual && (c.tonelActual.t += dt) >= c.tonelActual.dur) c.tonelActual = null
  if (c.torpeza) torpe(c, dt)
  // Los brillos alrededor, mientras se lo ve.
  if (!c.visible || !c.destellos || (c.soplo -= dt) > 0) return
  c.soplo = 0.22
  const lado = (12 * k) / sp[2]
  brillos.push({ x: c.sx + (Math.random() - 0.5) * lado, y: c.sy + (Math.random() - 0.5) * lado * 0.6, t: 0.5 })
}

// Lo lleva el guion, con resortes hacia su `meta`; su orientación sale de
// cómo se mueve. Al empezar cada vista, mientras gira la cámara, entra de a
// poco en su maniobra, desde donde venía.
function seguir(c, dt) {
  const [mx, my, ma] = c.meta
  const firmeza = Math.min(c.firmeza, 2.5 + 3 * tVista)
  resorte(c.x, mx, firmeza, dt)
  resorte(c.y, my, firmeza, dt)
  resorte(c.a, ma, firmeza, dt)
  const a = c.a.x
  const b = ((c.x.x - w / 2) * a) / k
  const z = ((h / 2 - c.y.x) * a) / k
  const P = sum(ojo(), sum(esc(estable.F, a), sum(esc(estable.R, b), esc(estable.U, z))))
  if (c.P && dt > 0) {
    // Mira hacia donde se mueve en la pantalla, más la parte de la velocidad
    // de la cámara que conserva su vista, y un poco hacia el fondo, para
    // virar alejándose y no pasar de nariz por el suelo.
    const { avance = 0.35, fondo = 45 } = VISTAS[vistaActual]
    const lejos = uni([estable.F[0], 0, estable.F[2]])
    const vel = sum(res(esc(res(P, c.P), 1 / dt), [camara.v * (1 - avance), 0, 0]), esc(lejos, fondo))
    const q = 1 - Math.exp(-dt * 4)
    const acel = esc(res(vel, c.vel), 1 / dt)
    c.acel = sum(c.acel, esc(res(acel, c.acel), 1 - Math.exp(-dt * 4)))
    if (c.girar) c.vel = vel
    c.vel = sum(c.vel, esc(res(vel, c.vel), q))
    if (largo(c.vel) > 8) c.Fw = uni(sum(c.Fw, esc(res(uni(c.vel), c.Fw), q)))
    // Se ladea hacia donde gira, hasta 70° en los virajes cerrados.
    const lateral = res(c.acel, esc(c.Fw, pto(c.acel, c.Fw)))
    const ladeo = esc(lateral, Math.min(0.07, (9.8 * 2.75) / (largo(lateral) || 1)))
    const sustentacion = sum([0, 9.8, 0], ladeo)
    const arriba = res(sustentacion, esc(c.Fw, pto(sustentacion, c.Fw)))
    if (largo(arriba) > 0.5) c.Uw = uni(sum(c.Uw, esc(res(uni(arriba), c.Uw), q)))
    c.Uw = uni(res(c.Uw, esc(c.Fw, pto(c.Uw, c.Fw))))
  }
  // Tras aparecer de golpe, mira de una vez hacia donde vuela.
  if (c.P === null) c.girar = true
  else if (c.girar) {
    c.Fw = uni(c.vel)
    c.girar = false
  }
  c.P = P
}

// Corrige tarde y de más: el ala le baja y le sube sola y, cada uno o dos
// segundos, un tirón de mandos lo saca de su línea.
function torpe(c, dt) {
  if (quieto()) return
  c.titubeo = c.torpeza * (0.5 * Math.sin(reloj * 4.3) * Math.sin(reloj * 0.9 + 1) + 0.15 * Math.sin(reloj * 11))
  if ((c.tiron -= dt) > 0) return
  c.tiron = 0.8 + Math.random() * 1.6
  // En la portada vuela callado: ahí suena solo como un avión de verdad.
  if (estado !== 'portada') tocarDesde(c, 'torpe', { minimo: 1 })
  c.x.v += (Math.random() - 0.5) * w * 1.3 * c.torpeza
  c.y.v += (Math.random() - 0.5) * h * 1.1 * c.torpeza
}

// Lo que gira sobre su eje, además del ladeo: el tonel, el titubeo y la
// barrena (`barrena`, en rad/s, la vuelta sin fin de Duky).
function alabeo(c) {
  const propio = c.titubeo + c.barrena * reloj
  if (!c.tonelActual) return propio
  const { t, dur, lado, vueltas } = c.tonelActual
  return propio + lado * 2 * Math.PI * vueltas * suave(Math.min(1, t / dur))
}

// El cuadro de una `hoja` (sus `GIROS` por sus `alturas`, de `lado` px, a
// `porMetro` px por metro) según desde dónde se ve lo que está en `P`, con
// el frente hacia `Fw` y el techo hacia `Uw`, girado según su ladeo.
function pintarDesdeHoja({ imagen, lado, alturas, porMetro }, P, Fw, Uw, [sx, sy, a]) {
  if (!imagen.complete || !imagen.naturalWidth) return
  const v = uni(res(ojo(), P))
  const Rw = cruz(Fw, Uw)
  const giro = Math.atan2(pto(v, Rw), pto(v, Fw)) / RAD
  const altura = Math.asin(limitar(pto(v, Uw), -1, 1)) / RAD
  const paso = 360 / GIROS
  const col = ((Math.round(giro / paso) % GIROS) + GIROS) % GIROS
  const fila = limitar(Math.round((altura - alturas[0]) / (alturas[1] - alturas[0])), 0, alturas.length - 1)
  let derecha = cruz(esc(v, -1), Uw)
  if (largo(derecha) < 0.05) derecha = Rw
  const rho = Math.atan2(-pto(derecha, vista.U), pto(derecha, vista.R))
  const s = k / a / porMetro
  ctx.setTransform(Math.cos(rho) * s, Math.sin(rho) * s, -Math.sin(rho) * s, Math.cos(rho) * s, Math.round(sx), Math.round(sy))
  ctx.drawImage(imagen, col * lado, fila * lado, lado, lado, -lado / 2, -lado / 2, lado, lado)
  ctx.setTransform(1, 0, 0, 1, 0, 0)
}

function pintarCaza(c, [sx, sy, a]) {
  const giroPropio = alabeo(c)
  const Uw = giroPropio ? sum(esc(c.Uw, Math.cos(giroPropio)), esc(cruz(c.Fw, c.Uw), Math.sin(giroPropio))) : c.Uw
  pintarDesdeHoja({ imagen: c.hoja, lado: LADO, alturas: ALTURAS, porMetro: PIXELES_POR_METRO }, c.P, c.Fw, Uw, [sx, sy, a])
  if (c.fogonazo <= 0) return
  const x = Math.round(sx), y = Math.round(sy)
  ctx.fillStyle = '#fff1a8'
  ctx.fillRect(x - 1, y - 1, 3, 3)
  ctx.fillStyle = '#ffb347'
  ctx.fillRect(x - 2, y, 5, 1)
  ctx.fillRect(x, y - 2, 1, 5)
}

// ── Los portaaviones ──────────────────────────────────────────────────────
// Una flota de `FLOTA`, que zarpa al empezar el nivel y navega junta
// (`NUDOS`), cada uno con su rumbo fijo, cerca del de la flota, y a
// `ENTRE_BARCOS` m de los demás, lejos y a los lados del camino de la cámara,
// nunca debajo, y casi siempre del lado del sol, adonde miran casi todas las
// vistas. Siguen su rumbo sin importar la cámara: ella los alcanza y los deja
// atrás. Con la distancia se esfuman, como las nubes (`BRUMA`), y detrás
// dejan su estela.
const HOJA_DEL_BARCO = {
  imagen: Object.assign(new Image(), { src: PORTAAVIONES.ruta }),
  lado: PORTAAVIONES.lado,
  alturas: PORTAAVIONES.alturas,
  porMetro: (PORTAAVIONES.lado * LLENADO) / (2 * PORTAAVIONES.radio),
}
const FLOTA = 7
const ENTRE_BARCOS = 500 // m
const NUDOS = 15 // m/s
const BRUMA = [2400, 3600] // m: desde ahí se esfuman; ahí ya no se ven
const ARRIBA = [0, 1, 0]
const barcos = []

// Cada uno donde no choque con otro, cerca de donde parte la cámara. Si
// alguno no cabe, la flota zarpa con menos.
function zarparLaFlota() {
  const rumboDeLaFlota = Math.random() * 2 * Math.PI
  for (let intento = 0; intento < FLOTA * 8 && barcos.length < FLOTA; intento++) {
    const z = (Math.random() < 0.8 ? -1 : 1) * (600 + Math.random() * 2200)
    const x = -1000 + Math.random() * 4500
    if (barcos.some(({ O }) => Math.hypot(O[0] - x, O[2] - z) < ENTRE_BARCOS)) continue
    const rumbo = rumboDeLaFlota + (Math.random() - 0.5) * 0.3
    barcos.push({ O: [x, 0, z], Fw: [Math.cos(rumbo), 0, Math.sin(rumbo)] })
  }
}

const centroDelBarco = ({ O, Fw }) => sum(O, sum(esc(Fw, PORTAAVIONES.centro[0]), esc(ARRIBA, PORTAAVIONES.centro[1])))
const distanciaAlBarco = ({ O }) => Math.hypot(O[0] - camara.x, O[2])

// Si su proyección `sp` cae en la pantalla: a un costado de la cámara, casi
// a su altura, se proyecta lejos y enorme.
function barcoEnPantalla(sp) {
  if (!sp) return false
  const alcance = (PORTAAVIONES.radio * k) / sp[2]
  return sp[0] + alcance > 0 && sp[0] - alcance < w && sp[1] + alcance > 0 && sp[1] - alcance < h
}

function moverBarcos(dt) {
  for (const barco of barcos) barco.O = sum(barco.O, esc(barco.Fw, NUDOS * dt))
}

// La estela, detrás de la popa: espuma en V que se abre y se apaga.
function pintarEstela({ O, Fw }, aire) {
  const lado = cruz(Fw, ARRIBA)
  ctx.fillStyle = '#e6e0f6'
  for (let i = 1; i <= 12; i++)
    for (const brazo of [-1, 0, 1]) {
      const sp = proyectar(sum(O, sum(esc(Fw, -150 - i * 28), esc(lado, brazo * i * 10))))
      if (!sp) continue
      ctx.globalAlpha = aire * (1 - i / 13) * (brazo ? 0.6 : 0.9)
      ctx.fillRect(Math.round(sp[0]), Math.round(sp[1]), Math.max(1, Math.round((18 * k) / sp[2])), 1)
    }
}

function pintarBarco(barco, sp) {
  if (!barcoEnPantalla(sp)) return
  const aire = 1 - limitar((distanciaAlBarco(barco) - BRUMA[0]) / (BRUMA[1] - BRUMA[0]), 0, 1)
  if (!aire) return
  pintarEstela(barco, aire)
  ctx.globalAlpha = aire
  pintarDesdeHoja(HOJA_DEL_BARCO, centroDelBarco(barco), barco.Fw, ARRIBA, sp)
  ctx.globalAlpha = 1
}

// ── Humo y brillos ────────────────────────────────────────────────────────
// El humo de los misiles crece, se aclara y se lo lleva el viento; las
// salpicaduras de un caza a ras del mar, igual, y además caen con el agua
// (`cae`, px/s del lienzo). Su radio y su deriva van en pixeles del guion
// (`unidad`). Todo va detrás de los cazas y de las balas. Los brillos de
// Duke parpadean.
const humos = []
const brillos = []

function moverHumo(dt) {
  for (let i = humos.length - 1; i >= 0; i--) {
    const p = humos[i]
    p.t += dt
    p.r += p.crece * dt
    p.x += viento.x * 40 * unidad * dt
    p.y += ((viento.y * 40 - 4) * unidad + (p.cae ?? 0)) * dt
    if (p.t > p.vida) humos.splice(i, 1)
  }
  if (humos.length > 220) humos.splice(0, humos.length - 220)
  for (let i = brillos.length - 1; i >= 0; i--) if ((brillos[i].t -= dt) <= 0) brillos.splice(i, 1)
}

// Una elipse girada, fila por fila, sin bordes suaves.
function elipse(cx, cy, rx, ry, ang, color) {
  if (rx < 0.6 || ry < 0.4) return
  const c = Math.cos(ang), s = Math.sin(ang)
  const A = (c * c) / (rx * rx) + (s * s) / (ry * ry)
  const B = 2 * s * c * (1 / (rx * rx) - 1 / (ry * ry))
  const C = (s * s) / (rx * rx) + (c * c) / (ry * ry)
  const ey = Math.sqrt(rx * rx * s * s + ry * ry * c * c)
  ctx.fillStyle = color
  for (let y = Math.max(0, Math.floor(cy - ey)); y <= Math.min(h - 1, Math.ceil(cy + ey)); y++) {
    const yy = y + 0.5 - cy
    const b = B * yy, d = b * b - 4 * A * (C * yy * yy - 1)
    if (d < 0) continue
    const r = Math.sqrt(d)
    const x0 = Math.max(0, Math.round((-b - r) / (2 * A) + cx))
    const x1 = Math.min(w, Math.round((-b + r) / (2 * A) + cx))
    if (x1 > x0) ctx.fillRect(x0, y, x1 - x0, 1)
  }
}

function pintarHumo() {
  for (const p of humos) elipse(p.x, p.y, p.r * unidad, p.r * unidad, 0, `rgb(${p.color} / ${(p.alfa * (1 - p.t / p.vida)).toFixed(2)})`)
}

function pintarBrillos() {
  ctx.fillStyle = '#fff6c2'
  for (const b of brillos) {
    const r = b.t > 0.25 ? 2 : 1, x = Math.round(b.x), y = Math.round(b.y)
    ctx.fillRect(x - r, y, r * 2 + 1, 1)
    ctx.fillRect(x, y - r, 1, r * 2 + 1)
  }
}

// ── El viento ─────────────────────────────────────────────────────────────
// Cada ráfaga sube y baja en `dur` s; corre a quien juega, curva las balas,
// inclina la cámara, empuja las nubes y deja estelas de aire.
const rafagas = []
const viento = { x: 0, y: 0 }
const estelas = []

function soplar(lado, fuerza = 1, dur = 2.2) {
  tocar('rafaga', { pan: -lado * 0.7 })
  rafagas.push({ lado, sube: (Math.random() - 0.5) * 0.5, fuerza, t: 0, dur })
}

function moverViento(dt) {
  viento.x = 0
  viento.y = 0
  for (let i = rafagas.length - 1; i >= 0; i--) {
    const r = rafagas[i]
    r.t += dt
    if (r.t >= r.dur) {
      rafagas.splice(i, 1)
      continue
    }
    const fuerza = Math.sin((Math.PI * r.t) / r.dur) ** 2 * r.fuerza
    viento.x += r.lado * fuerza
    viento.y += r.sube * fuerza
  }
  const fuerza = Math.abs(viento.x)
  if (fuerza > 0.12) {
    const n = fuerza * (quieto() ? 14 : 55) * dt * (w / unidad / 200)
    for (let i = 0; i < n; i++) {
      estelas.push({ x: viento.x > 0 ? -20 : w + 20, y: Math.random() * h, l: (5 + Math.random() * 14) * unidad, v: (160 + Math.random() * 140) * unidad })
    }
  }
  for (let i = estelas.length - 1; i >= 0; i--) {
    const e = estelas[i]
    e.x += Math.sign(viento.x || 1) * e.v * dt * (0.4 + fuerza)
    e.y += viento.y * 30 * unidad * dt
    if (e.x < -40 || e.x > w + 40 || fuerza < 0.05) estelas.splice(i, 1)
  }
}

function pintarEstelas() {
  ctx.fillStyle = 'rgb(255 248 240 / 0.55)'
  for (const e of estelas) ctx.fillRect(Math.round(e.x), Math.round(e.y), Math.round(e.l), 1)
}

// ── Quien juega ───────────────────────────────────────────────────────────
// La flecha, con la punta en el ratón, o la huella, centrada en el dedo. Le
// pega lo que toque cualquiera de sus pixeles, la cola también, y siempre se
// ve entera: no sale de la pantalla.
const forma = (mapa, ox, oy) => ({
  mapa,
  ox,
  oy,
  ancho: Math.max(...mapa.map((fila) => fila.length)),
  alto: mapa.length,
  pixeles: mapa.flatMap((fila, y) => [...fila].flatMap((c, x) => (c === ' ' ? [] : [[x, y]]))),
})
const FORMAS = { cursor: forma(FLECHA, 0, 0), huella: forma(HUELLA, 6, 9) }

let modo = matchMedia('(hover: hover) and (pointer: fine)').matches ? 'cursor' : 'huella'
// `vx` y `vy`: cómo se viene moviendo, para quien dispara adonde va a estar.
const jugador = { x: 0, y: 0, vx: 0, vy: 0, pv: PV_MAX, inmune: 0, golpe: 0 }
const objetivo = { x: 0, y: 0 }
const teclas = new Set()

function moverJugador(dt) {
  const rapidez = 130 * unidad
  if (teclas.has('ArrowLeft')) objetivo.x -= rapidez * dt
  if (teclas.has('ArrowRight')) objetivo.x += rapidez * dt
  if (teclas.has('ArrowUp')) objetivo.y -= rapidez * dt
  if (teclas.has('ArrowDown')) objetivo.y += rapidez * dt
  const f = FORMAS[modo]
  const enPantallaX = (x) => limitar(x, f.ox, w - f.ancho + f.ox)
  const enPantallaY = (y) => limitar(y, f.oy, h - f.alto + f.oy)
  objetivo.x = enPantallaX(objetivo.x)
  objetivo.y = enPantallaY(objetivo.y)
  // Va justo donde está la mano; solo la ráfaga lo corre, y hay que compensar.
  const x = enPantallaX(objetivo.x + viento.x * 18 * unidad)
  const y = enPantallaY(objetivo.y + viento.y * 18 * unidad)
  if (dt > 0) {
    const q = 1 - Math.exp(-dt * 6)
    jugador.vx += ((x - jugador.x) / dt - jugador.vx) * q
    jugador.vy += ((y - jugador.y) / dt - jugador.vy) * q
  }
  jugador.x = x
  jugador.y = y
  jugador.inmune = Math.max(0, jugador.inmune - dt)
  jugador.golpe = Math.max(0, jugador.golpe - dt)
}

// Dónde va a estar en `s` segundos si sigue como viene.
const futuro = (s) => [limitar(jugador.x + jugador.vx * s, 4, w - 4), limitar(jugador.y + jugador.vy * s, 4, h - 4)]

// La esquina de su figura, como se pinta.
const esquina = (f) => [Math.round(jugador.x) - f.ox, Math.round(jugador.y) - f.oy]

// Si un círculo de radio `r` en (x, y) toca algún pixel de quien juega.
function toca(x, y, r) {
  const f = FORMAS[modo]
  const [x0, y0] = esquina(f)
  if (x + r < x0 || x - r > x0 + f.ancho || y + r < y0 || y - r > y0 + f.alto) return false
  return f.pixeles.some(([px, py]) => {
    const dx = Math.max(x0 + px - x, 0, x - x0 - px - 1)
    const dy = Math.max(y0 + py - y, 0, y - y0 - py - 1)
    return dx * dx + dy * dy < r * r
  })
}

// Si un rayo desde (x, y) hacia `ang`, de `ancho` px, toca alguno.
function tocaRayo(x, y, ang, ancho) {
  const f = FORMAS[modo]
  const [x0, y0] = esquina(f)
  const c = Math.cos(ang), s = Math.sin(ang)
  return f.pixeles.some(([px, py]) => {
    const dx = x0 + px + 0.5 - x, dy = y0 + py + 0.5 - y
    return dx * c + dy * s > 0 && Math.abs(dy * c - dx * s) < ancho / 2 + 0.5
  })
}

// El centro de la figura: adonde van los misiles.
function centroDeQuienJuega() {
  const f = FORMAS[modo]
  const [x0, y0] = esquina(f)
  return { x: x0 + f.ancho / 2, y: y0 + f.alto / 2 }
}

// Va en su propio lienzo, encima del diálogo y de los botones, para que
// nada lo tape: se pinta solo cuando cambia y se mueve entero.
let figura, pincel, pintada = ''
function pintarJugador(visible) {
  const f = FORMAS[modo]
  const parpadea = jugador.inmune > 0 && Math.floor(jugador.inmune * 12) % 2
  figura.hidden = !visible || Boolean(parpadea)
  if (figura.hidden) return
  const blanco = jugador.golpe > 0 ? '#ffb0a0' : '#ffffff'
  if (pintada !== modo + blanco) {
    pintada = modo + blanco
    pincel.clearRect(0, 0, figura.width, figura.height)
    f.mapa.forEach((fila, y) => {
      for (let x = 0; x < fila.length; x++) {
        if (fila[x] === ' ') continue
        pincel.fillStyle = fila[x] === 'X' ? BORDE : blanco
        pincel.fillRect(x, y, 1, 1)
      }
    })
  }
  figura.style.width = `${figura.width * escala}px`
  figura.style.translate = `${(Math.round(jugador.x) - f.ox) * escala}px ${(Math.round(jugador.y) - f.oy) * escala}px`
}

// La mira: corchetes rojos alrededor de quien juega, como en las escenas,
// justo fuera de lo que le pega; con un misil guiado detrás, se cierran y
// parpadean.
function pintarMira() {
  const f = FORMAS[modo]
  const { x, y } = centroDeQuienJuega()
  const fijado = balas.some((b) => b.tipo === 'misil' && b.t < b.guia)
  const holgura = fijado ? 2 : 4 + Math.sin(reloj * 5) * 1.5
  corchetes(Math.floor(x), Math.floor(y), f.ancho / 2 + holgura, fijado && Math.floor(reloj * 10) % 2 ? '#ffffff' : '#ff4a36', f.alto / 2 + holgura)
}

function corchetes(cx, cy, rx, color, ry = rx) {
  rx = Math.round(rx)
  ry = Math.round(ry)
  ctx.fillStyle = color
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const x = cx + sx * rx, y = cy + sy * ry
    ctx.fillRect(sx < 0 ? x : x - 2, y, 3, 1)
    ctx.fillRect(x, sy < 0 ? y : y - 2, 1, 3)
  }
}

// ── Las balas ─────────────────────────────────────────────────────────────
// Cada `tipo` se mueve (y dice si se acaba) y se pinta a su manera, como lo
// de verdad (lib/operacion-venganza/armas.js):
//   plana    cruza la pantalla; el viento la curva, y `curva` (rad/s) también.
//            Su `forma`: punta (una trazadora), gruesa (las de 30 mm de Moby),
//            esquirla (lo que suelta un racimo) o bomba (verde, con forma de
//            misil, que cae con `ay`).
//   honda    viene desde el fondo a un punto marcado y solo pega al llegar; si
//            no pega, pasa zumbando.
//   misil    persigue a quien juega `guia` s, girando hasta `giro` rad/s; sin
//            guía es un cohete, que sale derecho y no dobla. Los guiados
//            llevan la banda roja y azul.
//   racimo   una bomba que sale del morro, frena y a los `revienta` s suelta
//            sus esquirlas: un anillo o, con `veces`, una espiral que gira.
//   bengala  sale de la cola, arde y cae: no le hace nada a quien juega.
//   rayo     el railgun de Duky: nace en el morro y lo sigue; apunta `carga` s
//            con una línea fina al punto que le dieron y quema `dura` s; con
//            `barre` (rad/s) recorre un abanico alrededor de ese punto, que se
//            marca mientras carga.
// Todo sale del morro del caza, hacia donde puede disparar (`alFrente`). Cada
// una quita lo que diga su `dano` o, si no, lo del guion.
let balas = []
const chispas = []
const RADIOS = { punta: 1, gruesa: 2, esquirla: 1.2, bomba: 1.5 }
const TRAZOS = { punta: TRAZADORA, gruesa: TRAZADORA, esquirla: ESQUIRLA }
// Las balas van más rápido que lo que dice el guion; las bombas caen a lo suyo.
// Lo que dice el guion va en sus pixeles (`unidad`), como todo lo que se mueve.
const RAPIDEZ = 1.6
const RAPIDEZ_DE_MISIL = 1.4
// Lo cerca que pasa una bala que no da, en pixeles del guion, para que zumbe.
const ROCE = 9

function disparo(x, y, vx, vy, extra = {}) {
  const k = (extra.ay ? 1 : RAPIDEZ) * unidad
  balas.push({ tipo: 'plana', forma: 'punta', x, y, vx: vx * k, vy: vy * k, curva: 0, ...extra, ay: (extra.ay ?? 0) * unidad })
}

// Lo que se abre el fuego alrededor del morro, en radianes: de costado, 30°
// a cada lado; de frente, todo, porque viene hacia quien juega; de espaldas,
// solo derecho hacia el fondo.
const DE_COSTADO = 0.52
const apertura = (c) => (c.encara < -0.5 ? 0.05 : lerp(DE_COSTADO, Math.PI, limitar((c.encara - 0.2) / 0.5, 0, 1)))
const desvio = (c, ang) => Math.atan2(Math.sin(ang - c.rumbo), Math.cos(ang - c.rumbo))
// El ángulo más cercano a `ang` hacia el que puede disparar `c`.
function alFrente(c, ang) {
  const d = desvio(c, ang)
  const a = apertura(c)
  return Math.abs(d) <= a ? ang : c.rumbo + Math.sign(d) * a
}
// Si `ang` le queda detrás: en la mitad de atrás, fuera de lo que abre su fuego.
const atras = (c, ang) => Math.abs(desvio(c, ang)) > Math.max(Math.PI / 2, apertura(c) + 0.3)
const haciaQuienJuega = (c) => Math.atan2(jugador.y - c.boca[1], jugador.x - c.boca[0])
// Si quien juega le queda dentro de lo que abre su fuego, mientras se lo ve.
const loVe = (c) => c.visible && Math.abs(desvio(c, haciaQuienJuega(c))) <= apertura(c)

// Lo que sale del morro solo se dispara si quien juega le queda delante
// (`loVe`): nunca se gasta hacia afuera. Si no, el caza no lo persigue: sigue
// su maniobra y guarda el tiro, hasta `GUARDA` a la vez, cada uno `BUSCA` s.
// En cuanto su propio vuelo lo deja apuntándole (`alApuntar`), los suelta uno
// tras otro cada `ENTRE` s, como quien descarga al tener el blanco en la mira;
// los que esperaron de más ya no salen. Devuelve si espera.
const BUSCA = 1.2
const GUARDA = 4
const ENTRE = 0.08
function esperar(c, tiro) {
  if (loVe(c)) return false
  c.pendientes.push({ tiro, hasta: reloj + BUSCA })
  if (c.pendientes.length > GUARDA) c.pendientes.shift()
  return true
}

// Los tiros que esperaban salen en cuanto le apunta, de a uno; si se acabó el
// ataque, ya no.
function alApuntar(c) {
  const sigue = estado === 'ataque' && tAtaque < VISTAS[vistaActual].dur
  c.pendientes = sigue ? c.pendientes.filter((p) => p.hasta >= reloj) : []
  if (!c.pendientes.length || reloj < c.alSoltar || !loVe(c)) return
  c.alSoltar = reloj + ENTRE
  c.pendientes.shift().tiro()
}

// `n` balas desde el morro, abiertas `abre` radianes alrededor de `centro`
// (hacia quien juega, si no lo dice), a `rapidez` px/s, cada una hacia donde
// puede disparar. Si espera, salen después corridas lo mismo respecto de
// quien juega.
function abanico(c, n, abre, rapidez, centro = haciaQuienJuega(c), extra = {}) {
  const corrido = centro - haciaQuienJuega(c)
  if (esperar(c, () => abanico(c, n, abre, rapidez, haciaQuienJuega(c) + corrido, extra))) return
  const [x, y] = c.boca
  for (let i = 0; i < n; i++) {
    const ang = alFrente(c, centro + (n > 1 ? (i / (n - 1) - 0.5) * abre : 0))
    disparo(x, y, Math.cos(ang) * rapidez, Math.sin(ang) * rapidez, extra)
  }
  c.tiros += n
  c.fogonazo = 0.07
}

// Un tiro desde el fondo, de quien viene de frente: llega en `T` s. Si quien
// juega no le queda delante, no sale.
function hondo(c, tx, ty, T = 1.2) {
  if (!loVe(c)) return
  balas.push({ tipo: 'honda', forma: c.nombre === 'moby' ? 'gruesa' : 'punta', x0: c.boca[0], y0: c.boca[1], tx: limitar(tx, 4, w - 4), ty: limitar(ty, 4, h - 4), t: 0, T: T / 1.5, x: c.boca[0], y: c.boca[1] })
  c.tiros += 1
  c.fogonazo = 0.07
}

// Sale del morro hacia quien juega, abierto al azar hasta `abre` radianes:
// el guiado, derecho hacia adelante, y después dobla, así que sale aunque
// quien juega no le quede delante, pero no si le queda atrás; el cohete
// espera a apuntarle.
function misil(c, opciones = {}) {
  const { rapidez = 70, giro = 2.2, guia = 3, abre = 1.6 } = opciones
  if (guia ? atras(c, haciaQuienJuega(c)) : esperar(c, () => misil(c, opciones))) return
  const ang = alFrente(c, (guia ? c.rumbo : haciaQuienJuega(c)) + (Math.random() - 0.5) * abre)
  balas.push({ tipo: 'misil', x: c.boca[0], y: c.boca[1], ang, v: 28 * unidad, rapidez: rapidez * RAPIDEZ_DE_MISIL * unidad, giro, guia, t: 0, humo: 0 })
  tocarDesde(c, guia ? 'misil' : 'cohete', { minimo: 0.1 })
  c.fogonazo = 0.07
}

// Una bomba que revienta delante del caza (ver `racimo` arriba): sale del
// morro a `rapidez` px/s hacia `ang` (adonde apunta, si no lo dice), frena y
// suelta `n` esquirlas `forma` a `esquirlas` px/s; con `veces`, `n` brazos que
// giran `giro` rad cada `cada` s. Espera a que quien juega le quede delante.
function racimo(c, opciones = {}) {
  if (esperar(c, () => racimo(c, opciones))) return
  const { rapidez = 70, ang = c.rumbo, revienta = 0.55, n = 8, veces = 1, cada = 0.16, giro = 0.27, esquirlas = 34, forma = 'esquirla' } = opciones
  const a = alFrente(c, ang)
  const v = rapidez * RAPIDEZ * unidad
  balas.push({ tipo: 'racimo', x: c.boca[0], y: c.boca[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v, revienta, n, veces, cada, giro, esquirlas, forma, base: Math.random() * Math.PI, t: 0, sueltas: 0 })
  tocarDesde(c, 'bomba', { minimo: 0.2 })
  c.fogonazo = 0.07
}

// `n` bengalas desde la cola, abiertas en abanico, que arden y caen.
function bengalas(c, n = 4) {
  const cola = c.rumbo + Math.PI
  for (let i = 0; i < n; i++) {
    const ang = cola + (n > 1 ? (i / (n - 1) - 0.5) * 1.8 : 0)
    const v = (40 + Math.random() * 30) * unidad
    balas.push({ tipo: 'bengala', x: c.sx, y: c.sy, vx: Math.cos(ang) * v + c.svx * 0.3, vy: Math.sin(ang) * v - 15 * unidad, t: 0, vida: 1.4 + Math.random() * 0.6, humo: 0 })
  }
  tocarDesde(c, 'bengalas', { minimo: 0.3 })
}

// Desde el caza `c` hacia (tx, ty); si barre, cruza ese punto a media quemada.
// Si espera, apunta después al punto corrido lo que se movió quien juega.
function rayo(c, tx, ty, opciones = {}) {
  const [x0, y0] = [jugador.x, jugador.y]
  if (esperar(c, () => rayo(c, tx + jugador.x - x0, ty + jugador.y - y0, opciones))) return
  const { carga = 0.7, dura = 0.25, barre = 0, ancho = 3, dano } = opciones
  const b = { tipo: 'rayo', c, tx, ty, carga, dura, barre, ancho, dano, t: 0 }
  apuntar(b)
  balas.push(b)
  tocarDesde(c, 'rayo-carga', { minimo: 0.2 })
  tocar('alerta', { minimo: 0.6 })
}

// Desde el morro, hacia su punto, corrido lo que lleva barrido, hasta donde
// deja apuntar el caza.
function apuntar(b) {
  ;[b.x, b.y] = b.c.boca
  b.ang = alFrente(b.c, Math.atan2(b.ty - b.y, b.tx - b.x) + b.barre * (limitar(b.t - b.carga, 0, b.dura) - b.dura / 2))
}

const METODOS = { ir, saltar, enMundo, pasada, tonel, enPantalla, abanico, hondo, misil, racimo, bengalas, rayo, atras: (c, ang = haciaQuienJuega(c)) => atras(c, ang) }

const afuera = (b, m = 24) => b.x < -m || b.x > w + m || b.y < -m || b.y > h + m
const humear = (b, color, vida, alfa) => humos.push({ x: b.x, y: b.y, r: 0.8, crece: 3, t: 0, vida, color, alfa })

// Cada uno devuelve si la bala se acaba; `p`, el centro de quien juega, es
// adonde van los misiles.
const MOVER = {
  plana(b, dt, p) {
    if (b.curva) {
      const c = Math.cos(b.curva * dt), s = Math.sin(b.curva * dt)
      ;[b.vx, b.vy] = [b.vx * c - b.vy * s, b.vx * s + b.vy * c]
    }
    b.vx += viento.x * 46 * unidad * dt
    b.vy += (b.ay + viento.y * 46 * unidad) * dt
    b.x += b.vx * dt
    b.y += b.vy * dt
    if (afuera(b)) return true
    if (!toca(b.x, b.y, RADIOS[b.forma])) {
      if (!b.rozo && Math.hypot(b.x - p.x, b.y - p.y) < ROCE * unidad) {
        b.rozo = true
        tocar(chasquidoDe(b), { pan: panDe(b.x, w), minimo: 0.12 })
      }
      return false
    }
    herir(b.dano)
    return true
  },
  // Al llegar, pega o pasa de largo restallando, más fuerte cuanto más cerca.
  honda(b, dt, p) {
    b.t += dt
    const q = Math.min(1, b.t / b.T)
    b.z = 7 - 6 * q
    const avance = (1 / b.z - 1 / 7) / (1 - 1 / 7)
    b.x = lerp(b.x0, b.tx, avance)
    b.y = lerp(b.y0, b.ty, avance)
    if (q < 1) return false
    if (toca(b.tx, b.ty, 3)) herir(b.dano)
    else tocar(chasquidoDe(b), { pan: panDe(b.tx, w), ganancia: limitar(1 - Math.hypot(b.tx - p.x, b.ty - p.y) / (80 * unidad), 0.2, 1), minimo: 0.08 })
    return true
  },
  misil(b, dt, p) {
    b.t += dt
    if (b.t < b.guia) {
      const d = Math.atan2(p.y - b.y, p.x - b.x) - b.ang
      b.ang += limitar(Math.atan2(Math.sin(d), Math.cos(d)), -b.giro * dt, b.giro * dt)
    }
    b.v = Math.min(b.rapidez, b.v + 170 * unidad * dt)
    b.x += Math.cos(b.ang) * b.v * dt + viento.x * 12 * unidad * dt
    b.y += Math.sin(b.ang) * b.v * dt
    if ((b.humo -= dt) <= 0) {
      b.humo = 0.04
      humear(b, HUMO.claro, 0.7, 0.7)
    }
    if ((b.t > b.guia && afuera(b, 30)) || b.t > 8) return true
    if (!toca(b.x, b.y, 1.5)) return false
    herir(b.dano)
    tocar('impacto', { pan: panDe(b.x, w) })
    chispas.push({ x: b.x, y: b.y, t: 0.18 })
    return true
  },
  // Antes de reventar, frena; si toca a quien juega, revienta ahí.
  racimo(b, dt) {
    b.t += dt
    if (!b.sueltas) {
      const frena = Math.exp(-dt * 2.2)
      b.vx *= frena
      b.vy *= frena
      b.x += b.vx * dt
      b.y += b.vy * dt
      if ((b.humo = (b.humo ?? 0) - dt) <= 0) {
        b.humo = 0.06
        humear(b, HUMO.claro, 0.4, 0.4)
      }
      const pega = toca(b.x, b.y, RADIOS.bomba)
      if (pega) herir(b.dano)
      if (!pega && b.t < b.revienta) return afuera(b, 40)
      tocar('estalla', { pan: panDe(b.x, w), minimo: 0.15 })
      chispas.push({ x: b.x, y: b.y, t: 0.18 })
      for (let i = 0; i < 6; i++) humos.push({ x: b.x + (Math.random() - 0.5) * 4 * unidad, y: b.y + (Math.random() - 0.5) * 4 * unidad, r: 1.5, crece: 9, t: 0, vida: 0.9, color: HUMO.oscuro, alfa: 0.55 })
      b.desde = b.t
    }
    while (b.sueltas < b.veces && b.t >= b.desde + b.sueltas * b.cada) {
      const giro = b.base + b.sueltas * b.giro
      for (let i = 0; i < b.n; i++) {
        const ang = giro + (i / b.n) * 2 * Math.PI
        disparo(b.x, b.y, Math.cos(ang) * b.esquirlas, Math.sin(ang) * b.esquirlas, { forma: b.forma, dano: b.dano })
      }
      b.sueltas++
    }
    return b.sueltas >= b.veces
  },
  bengala(b, dt) {
    b.t += dt
    const roce = Math.exp(-dt * 1.6)
    b.vx = b.vx * roce + viento.x * 30 * unidad * dt
    b.vy = b.vy * roce + 55 * unidad * dt
    b.x += b.vx * dt
    b.y += b.vy * dt
    if ((b.humo -= dt) <= 0) {
      b.humo = 0.05
      humear(b, HUMO.claro, 0.9, 0.5)
    }
    return b.t > b.vida || afuera(b)
  },
  rayo(b, dt) {
    const antes = b.t
    b.t += dt
    apuntar(b)
    if (b.t <= b.carga) return false
    // Al disparar, la pantalla tiembla y salta un fogonazo en la boca.
    if (antes <= b.carga) {
      tocarDesde(b.c, 'rayo')
      camara.sacudida = Math.max(camara.sacudida, 0.7)
      chispas.push({ x: b.x, y: b.y, t: 0.18 })
    }
    if (b.t < b.carga + b.dura && tocaRayo(b.x, b.y, b.ang, b.ancho)) herir(b.dano)
    // Después de quemar, la estela se apaga un momento.
    return b.t > b.carga + b.dura + 0.25
  },
}

function moverBalas(dt) {
  const p = centroDeQuienJuega()
  for (let i = balas.length - 1; i >= 0; i--) if (MOVER[balas[i].tipo](balas[i], dt, p)) balas.splice(i, 1)
  for (let i = chispas.length - 1; i >= 0; i--) if ((chispas[i].t -= dt) <= 0) chispas.splice(i, 1)
}

function cruzPixel(x, y, r, borde, centro) {
  ctx.fillStyle = borde
  ctx.fillRect(x - r, y, r * 2 + 1, 1)
  ctx.fillRect(x, y - r, 1, r * 2 + 1)
  if (r > 1) ctx.fillRect(x - r + 1, y - r + 1, r * 2 - 1, r * 2 - 1)
  ctx.fillStyle = centro
  ctx.fillRect(x, y, 1, 1)
}

// Un pixel de `grueso` en el punto que está a `d` px de (x, y) hacia atrás de
// la dirección (ux, uy).
function punto(x, y, ux, uy, d, grueso, color) {
  ctx.fillStyle = color
  ctx.fillRect(Math.round(x - ux * d - (grueso - 1) / 2), Math.round(y - uy * d - (grueso - 1) / 2), grueso, grueso)
}

// Una trazadora: la punta al blanco vivo, el cuerpo y la cola, más larga
// cuanto más rápido va.
function trazadora(x, y, ux, uy, rapidez, colores, grueso = 1) {
  const largo = limitar(Math.round(rapidez / 28), 2, 7)
  for (let d = largo; d >= 0; d--) punto(x, y, ux, uy, d, grueso, d === 0 ? colores.punta : d <= largo / 2 ? colores.cuerpo : colores.cola)
}

// Un misil, un cohete o una bomba de `largo` px que va hacia (ux, uy): la
// ojiva, el cuerpo, la `banda` si la lleva y las aletas abiertas en la cola;
// con `llama`, su llama detrás. La bomba es gruesa: lleva luz de un lado y
// sombra del otro.
function proyectil(x, y, ux, uy, { largo, colores, banda, llama, gruesa }) {
  const [px, py] = [-uy, ux]
  if (llama) punto(x, y, ux, uy, largo + 1, 1, LLAMA[Math.floor(reloj * 20) % 3])
  for (const s of [-1, 1]) for (const d of [largo, largo - 1]) punto(x + px * s * (gruesa ? 1.6 : 1), y + py * s * (gruesa ? 1.6 : 1), ux, uy, d, 1, colores.aletas)
  for (let d = largo; d >= 1; d--) {
    punto(x, y, ux, uy, d, 1, colores.cuerpo)
    if (!gruesa) continue
    punto(x - px * 0.8, y - py * 0.8, ux, uy, d, 1, colores.luz)
    punto(x + px * 0.8, y + py * 0.8, ux, uy, d, 1, colores.sombra)
  }
  if (banda) banda.forEach((color, i) => punto(x, y, ux, uy, Math.round(largo / 2) - i, 1, color))
  punto(x, y, ux, uy, 0, 1, colores.ojiva)
}

// Una línea de pixeles desde (x, y) hacia `ang`, en lo que caiga dentro de
// la pantalla, aunque nazca fuera; con `trazos`, punteada.
function linea(x, y, ang, grueso, color, trazos = 1) {
  ctx.fillStyle = color
  const dx = Math.cos(ang), dy = Math.sin(ang)
  let entro = false
  for (let d = 0; d < 3 * (w + h); d++) {
    const px = Math.round(x + dx * d), py = Math.round(y + dy * d)
    const dentro = px >= -2 && px <= w + 2 && py >= -2 && py <= h + 2
    if (!dentro && entro) break
    entro ||= dentro
    if (!dentro || (trazos > 1 && d % trazos >= trazos / 2)) continue
    ctx.fillRect(px - (grueso >> 1), py - (grueso >> 1), grueso, grueso)
  }
}

const PINTAR = {
  plana(b) {
    const rapidez = Math.hypot(b.vx, b.vy) || 1
    const [ux, uy] = [b.vx / rapidez, b.vy / rapidez]
    if (b.forma === 'bomba') return proyectil(b.x, b.y, ux, uy, { largo: 6, colores: BOMBA, gruesa: true })
    trazadora(b.x, b.y, ux, uy, rapidez, TRAZOS[b.forma], b.forma === 'gruesa' ? 2 : 1)
  },
  // Viene de frente: una punta que crece, con su halo, hacia la marca roja.
  honda(b) {
    const q = b.t / b.T
    corchetes(Math.round(b.tx), Math.round(b.ty), 3 + 9 * (1 - q), q > 0.75 && Math.floor(reloj * 16) % 2 ? '#ffffff' : '#ff4a36')
    const r = Math.max(1, Math.round((b.forma === 'gruesa' ? 4.4 : 3.4) / b.z)), x = Math.round(b.x), y = Math.round(b.y)
    cruzPixel(x, y, r, TRAZADORA.cola, TRAZADORA.cuerpo)
    ctx.fillStyle = TRAZADORA.punta
    ctx.fillRect(x - (r >> 1), y - (r >> 1), Math.max(1, r), Math.max(1, r))
  },
  misil(b) {
    proyectil(b.x, b.y, Math.cos(b.ang), Math.sin(b.ang), { largo: 6, colores: MISIL, banda: b.guia ? BANDA : null, llama: true })
  },
  racimo(b) {
    if (b.sueltas) return
    const rapidez = Math.hypot(b.vx, b.vy) || 1
    proyectil(b.x, b.y, b.vx / rapidez, b.vy / rapidez, { largo: 6, colores: BOMBA, gruesa: true })
  },
  // Al blanco vivo, con el halo que parpadea; se apaga al final.
  bengala(b) {
    const x = Math.round(b.x), y = Math.round(b.y)
    const r = b.t > b.vida - 0.3 ? 1 : Math.floor(reloj * 18 + x) % 2 ? 2 : 1
    cruzPixel(x, y, r, BENGALA.halo[Math.floor(reloj * 14 + y) % 2], BENGALA.nucleo)
  },
  // Cargando, una línea punteada que parpadea (dos, en los bordes de lo que
  // va a barrer) y un brillo que crece en la boca; disparando, el haz con el
  // núcleo blanco y una onda en la boca; después, la estela que se apaga.
  rayo(b) {
    if (b.t < b.carga) {
      const color = RAILGUN.aviso[Math.floor(reloj * 12) % 2]
      linea(b.x, b.y, b.ang, 1, color, 4)
      if (b.barre) linea(b.x, b.y, b.ang + b.barre * b.dura, 1, color, 4)
      const r = Math.round(1 + (3 * b.t) / b.carga)
      cruzPixel(Math.round(b.x), Math.round(b.y), r, RAILGUN.borde, RAILGUN.nucleo)
      return
    }
    const quema = b.t - b.carga
    if (quema > b.dura) return linea(b.x, b.y, b.ang, 1, RAILGUN.borde, 2)
    linea(b.x, b.y, b.ang, b.ancho, RAILGUN.borde)
    linea(b.x, b.y, b.ang, Math.max(1, b.ancho - 2), RAILGUN.nucleo)
    if (quema < 0.1) corchetes(Math.round(b.x), Math.round(b.y), 2 + quema * 60, RAILGUN.nucleo)
  },
}

function pintarBalas() {
  for (const b of balas) PINTAR[b.tipo](b)
  ctx.fillStyle = '#fff1a8'
  for (const c of chispas) {
    const r = Math.round((0.18 - c.t) * 30), x = Math.round(c.x), y = Math.round(c.y)
    ctx.fillRect(x - r, y, 1, 1)
    ctx.fillRect(x + r, y, 1, 1)
    ctx.fillRect(x, y - r, 1, 1)
    ctx.fillRect(x, y + r, 1, 1)
  }
}

function herir(dano = guion.DANO ?? DANO) {
  if (jugador.inmune > 0 || estado !== 'ataque') return
  jugador.pv = Math.max(0, jugador.pv - dano)
  tocar(dano > 10 ? 'golpe-fuerte' : 'golpe')
  jugador.inmune = 1.1
  jugador.golpe = 0.25
  camara.sacudida = dano > 10 ? 2 : 1
  pintarPV()
  if (jugador.pv === 0) perder()
}

// ── Lo que el combate le presta al guion ──────────────────────────────────
// Cierto una vez cada `periodo` s, la primera en `desde`. Si no se preguntó
// por un rato (el caza estaba fuera), sigue desde ahora, sin ponerse al día.
function cada(s, clave, periodo, t, desde = 0) {
  s[clave] ??= desde
  if (t < s[clave]) return false
  s[clave] = Math.max(s[clave], t - periodo) + periodo
  return true
}

// Cierto cuando `valor`, que sube, vuelve a empezar.
function cruza(s, clave, valor) {
  const antes = s[clave]
  s[clave] = valor
  return antes != null && valor < antes
}

// ── El sonido ────────────────────────────────────────────────────────────
// El cañón real de cada caza (rotativos los tres, armados a su cadencia en
// scripts/operacion-venganza/rafagas.mjs): arranca con el primer tiro y suena
// mientras dispara, hasta `SUELTA` s después del último y al menos `RAFAGA`
// s; al soltar el gatillo, los tubos frenan. Duke no dispara.
const ARMAS = { 'duck-one': 'ametralladora', moby: 'canon-gordo', duky: 'canon-f22' }
const SUELTA = 0.15
const RAFAGA = 0.4
// Una pasada es cerca de la cámara desde estos metros.
const CERCA = 140
const SONIDO = 340 // m/s
// Cuánto sube o baja de tono un caza jugando, por el Doppler: el F-22, el más
// rápido, el doble que los demás.
const DOPPLER = { duky: 0.3 }
// Una bala que pasa rozando restalla (va a Mach 3): las gruesas de moby, con
// el chasquido de 30 mm.
const chasquidoDe = (b) => (b.forma === 'gruesa' ? 'chasquido-30' : 'roce')
// Lo que tarda un motor en subir al entrar en la vista o en apagarse al irse.
const FUNDE = 0.8
let aire = null
let fijado = null

// Cuánto baja y cuánto se opaca (`lejos`, en lib/audio.js) lo que suena a `d`
// metros: lo mismo para el motor de un caza que para sus armas.
const gananciaA = (d) => Math.min(1, (CERCA / d) ** 1.5)
const lejosA = (d) => limitar(1 - 160 / d, 0, 0.8)

// De qué lado de la cámara queda `P`: de -1 (a la izquierda) a 1 (a la
// derecha), el seno del ángulo con que llega. Una pasada va de adelante al
// costado y vuelve al medio cuando queda atrás. Sin lugar todavía (recién
// aparece), al medio.
const ladoDe = (P) => {
  if (!P) return 0
  const desde = res(P, ojo())
  return limitar(pto(desde, estable.R) / largo(desde), -1, 1)
}

// Cómo se oye lo que `c` hace ahora (un disparo, una bomba, una bengala, un
// tonel): llega a la cámara cuando el sonido cruza hasta ella (`en`), desde
// donde está; más bajo y más opaco mientras más lejos, como su motor.
const desdeElCaza = (c) => {
  const d = c.P ? largo(res(c.P, ojo())) : CERCA
  return { en: d / SONIDO, pan: ladoDe(c.P), ganancia: gananciaA(d), lejos: lejosA(d) }
}
// Suena `nombre`, que `c` hace ahora, cuando llega. Lo que todavía no llega
// se calla con el nivel (`callar`): no se cuela en lo que venga.
const porLlegar = new Set()
function tocarDesde(c, nombre, opciones = {}) {
  const voz = tocar(nombre, { ...desdeElCaza(c), ...opciones })
  for (const otra of porLlegar) if (!otra.pendiente) porLlegar.delete(otra)
  if (voz?.pendiente) porLlegar.add(voz)
  return voz
}

// La pasada de `c` junto a la cámara, a `cerca` metros: suena una versión de
// su pasada con lo más fuerte dentro de `en` s, cuando pasa más cerca, y
// mientras tanto su motor le cede el lugar. La anterior, si todavía suena, se
// va apagando sola, como el caza que se aleja.
function pasar(c, en, cerca = CERCA) {
  c.rugido = tocar(`pasada-${c.nombre}`, { pico: en, pan: ladoDe(c.P), ganancia: Math.min(1, CERCA / cerca) })
  c.cede = reloj + en + 1.2
}

// Lo que se oye ahora de `c`: salió de él hace lo que tarda el sonido en
// cruzar hasta la cámara desde donde estaba entonces. Sale de `c.ecos`, lo
// que hizo en los últimos segundos, entre los dos instantes que lo rodean:
// así se mueve parejo. `oye` es si entonces sonaba.
function oidoDe(c, oye) {
  const o = ojo()
  c.ecos.push({ t: reloj, P: c.P, vel: c.vel, oye })
  const falta = (e) => reloj - e.t - largo(res(e.P, o)) / SONIDO
  let i = c.ecos.length - 1
  while (i > 0 && falta(c.ecos[i]) < 0) i--
  c.ecos.splice(0, i)
  const [a, b = a] = c.ecos
  const k = a === b || falta(a) <= 0 ? 0 : falta(a) / (falta(a) - falta(b))
  return { P: sum(a.P, esc(res(b.P, a.P), k)), vel: a.vel, oye: a.oye }
}

// Como se oye jugando: lo que llega ahora (`oidoDe`), desde donde estaba,
// y solo si entonces estaba en la pelea y se lo veía. Sube de tono mientras
// lo que se oye se acerca y baja mientras se aleja (el Doppler).
function oirEnVivo(c, dt) {
  const { P, oye } = oidoDe(c, c.presente && c.visible)
  const d = largo(res(P, ojo()))
  const aleja = c.d !== null && dt > 0 ? (d - c.d) / dt : 0
  c.d = d
  const doppler = DOPPLER[c.nombre] ?? 0.15
  return { d, oye, ganancia: gananciaA(d), tono: limitar(SONIDO / (SONIDO + aleja), 1 - doppler, 1 + doppler), pan: ladoDe(P) }
}

// Como se oye en la portada, donde la cámara está quieta: lo que llega ahora
// (`oidoDe`), aunque no se lo vea. El volumen cae como 1/d, el tono es el del
// Doppler de quien escucha quieto y el paneo sale de hacia dónde estaba.
function oirDeVerdad(c) {
  const { P, vel } = oidoDe(c, true)
  const desde = res(P, ojo())
  const d = largo(desde)
  c.d = d
  return { d, oye: true, ganancia: Math.min(1, CERCA / d), tono: limitar(SONIDO / (SONIDO + pto(vel, desde) / d), 0.6, 1.7), pan: ladoDe(P) }
}

// Cada cuadro, el motor de cada caza como se oye desde la cámara, con el
// retraso del sonido (en la portada, `oirDeVerdad`; jugando, `oirEnVivo`):
// su volumen cae con la distancia y se opaca de lejos; sube de tono al
// acercarse y baja al alejarse (Doppler), y un poco con lo rápido que va; y
// suena del lado en que estaba. Sube y se apaga despacio, y le cede el lugar
// a su pasada. Después, las ráfagas del cuadro, y la alarma mientras un misil
// te sigue.
function sonarCazas(dt) {
  for (const c of Object.values(cazas)) {
    if (!c.P) continue
    const { d, oye, ganancia, tono, pan } = estado === 'portada' ? oirDeVerdad(c) : oirEnVivo(c, dt)
    const objetivo = oye ? ganancia * (reloj < c.cede ? 0.25 : 1) : 0
    c.oido += (objetivo - c.oido) * (1 - Math.exp(-dt / FUNDE))
    c.rugido?.ajustar({ pan })
    c.motor ??= tocar(`motor-${c.nombre}`, { ganancia: 0, entra: 0.01, pan })
    c.motor?.ajustar({
      ganancia: c.oido,
      lejos: lejosA(d),
      tono: tono * (0.96 + limitar(largo(c.vel) / 250, 0, 1) * 0.08),
      pan,
    })
    disparar(c, { pan, ganancia: gananciaA(d), lejos: lejosA(d) })
  }
  const sigue = balas.some((b) => b.tipo === 'misil' && b.t < b.guia)
  if (sigue && !fijado) fijado = tocar('fijado')
  if (!sigue && fijado) {
    fijado.parar()
    fijado = null
  }
}

// Las ráfagas del cuadro de `c`, con su cañón. Su estampido llega cuando el
// sonido cruza la distancia (`desdeElCaza`): después de las balas, que van
// tres veces más rápido. La ráfaga que ya suena, desde donde se la oye
// (`oido`, como su motor).
function disparar(c, oido) {
  const arma = ARMAS[c.nombre]
  if (!arma) {
    c.tiros = 0
    return
  }
  const ahora = desdeElCaza(c)
  const sigue = c.tiros || reloj - c.ultimoTiro < SUELTA || reloj - c.desdeElFuego < RAFAGA
  if (c.fuego && sigue) c.fuego.ajustar(oido)
  else if (c.fuego) {
    c.fuego.parar(0.08, ahora.en)
    c.fuego = null
    tocarDesde(c, arma, { bucle: false, desde: 'cola' })
  }
  if (!c.tiros) return
  c.tiros = 0
  c.ultimoTiro = reloj
  if (c.fuego) return
  c.fuego = tocar(arma, { ...ahora, desde: 'inicio' })
  c.desdeElFuego = reloj
}

// Todo lo que suena en el nivel se apaga: al salir, o al empezarlo de nuevo.
function callar() {
  for (const voz of [aire, fijado, ...porLlegar, ...Object.values(cazas).flatMap((c) => [c.motor, c.fuego, c.rugido])]) voz?.parar(0.6)
  porLlegar.clear()
  aire = fijado = null
  tocarMusica(null)
  pausarSonido(false)
}

// La pantalla tiembla con el cañón que no para.
const sacudir = (fuerza) => (camara.sacudida = Math.max(camara.sacudida, fuerza))

// Agua que salta detrás de un caza a ras del mar y se queda atrás.
const salpicar = (x, y) => humos.push({ x, y, r: 1, crece: 10, t: 0, vida: 0.5, color: '240 248 255', alfa: 0.8, cae: h * 1.4 })

const prestar = {
  get w() {
    return w
  },
  get h() {
    return h
  },
  // Cuántos pixeles del lienzo mide uno del guion: las rapideces del guion
  // van en los suyos; las posiciones y lo que se mide en la pantalla (como
  // la velocidad de un caza), en los del lienzo.
  get unidad() {
    return unidad
  },
  jugador,
  cazas,
  futuro,
  // Las que el guion suelta solo desde el caza `c`: con gravedad, bombas que
  // caen; si no, ráfagas desde abajo, de su cañón. Suenan desde donde va el
  // caza.
  disparo(x, y, vx, vy, extra = {}, c) {
    disparo(x, y, vx, vy, extra)
    if (extra.ay) tocarDesde(c, 'bomba', { minimo: 0.3 })
    else c.tiros += 1
  },
  // Un sonido de la pelea por su nombre, desde donde va `c`.
  sonar: (nombre, c) => (c ? tocarDesde(c, nombre) : tocar(nombre)),
  pasar,
  // Una línea de los `GRITOS` del guion en plena pelea, sin pausarla: a lo
  // más una cada 8 s, y nunca encima de otra.
  gritar(nombre) {
    if (!caja.hidden || reloj < gritoHasta) return
    gritoHasta = reloj + 8
    decir([guion.GRITOS[nombre]], null, `nivel${raiz.dataset.nivel}/${nombre}`)
  },
  soplar,
  sacudir,
  salpicar,
  cada,
  cruza,
  // Cuánto va del ataque de la vista, en s: 0 mientras se habla.
  get ataque() {
    return tAtaque
  },
}

// ── La portada ────────────────────────────────────────────────────────────
// Antes de jugar, la cámara queda quieta en el aire y los cazas del nivel
// vuelan alrededor, como en una exhibición, con la física de un avión de
// verdad (`volar`) y sin saltos, en vueltas de tres tramos (`trazar`): se
// acercan y pasan junto a la cámara en uno de sus `VIAJES`; viran hacia
// afuera a sus espaldas y vuelven a pasar junto a ella, alejándose, por el
// mismo lado; y viran a lo lejos para acercarse otra vez. Los viajes son
// siempre los mismos y salen de un mazo: ninguno se repite hasta que pasaron
// todos. Si vuelan dos, una de las cartas es la formación: llegan juntos y se
// separan antes de la cámara (`romper`); la portada empieza de a uno. Cada
// viraje lejano es a una de las LEJANIAS, nunca la misma dos veces seguidas.
// Cada pasada suena con otra versión de su sonido, y todo se oye como de
// verdad (`oirDeVerdad`).

// Lo que vuela cada uno, como el de verdad en una exhibición: su velocidad de
// maniobra (m/s), las g que tira y lo rápido que alabea (rad/s). En los
// virajes cerrados pierde velocidad (`FRENA`, m/s² por cada g de más), así
// que vira más cerrado y en menos tiempo, y en las rectas la recupera.
const AVIONES = {
  'duck-one': { crucero: 165, g: 7.5, alabeo: 2.6 }, // F-14 Tomcat
  moby: { crucero: 145, g: 7, alabeo: 1.8 }, // A-10 Thunderbolt II
  duke: { crucero: 170, g: 7.5, alabeo: 3.5 }, // F/A-18C Hornet
  duky: { crucero: 185, g: 9, alabeo: 4 }, // F-22 Raptor
}
const FRENA = 3
const G = 9.8 // m/s²
const otroQue = (lista, antes) => {
  const resto = lista.filter((x) => x !== antes)
  return resto[Math.floor(Math.random() * resto.length)]
}
// El punto del mundo a [adelante, a la derecha, arriba] metros de la cámara.
const delante = ([f, r, u]) => sum(ojo(), sum(esc(estable.F, f), sum(esc(estable.R, r), esc(estable.U, u))))
// El punto del mundo a `f` m de la cámara que se ve en (x, y), en partes del
// ancho y del alto de la pantalla.
const enLaPantalla = (x, y, f) => delante([f, ((x - 0.5) * w * f) / k, ((0.5 - y) * h * f) / k])
// Por dónde pasa en cada viaje al acercarse (`pasa`: [adelante, al lado,
// arriba], en metros respecto de la cámara, del lado que le toque) y, si
// cambia, cómo vuela desde el viraje lejano: lo rápido que va (`rapidez`, por
// su crucero), lo más que pica o trepa (`trepa`, en radianes), desde qué
// altura de la pantalla viene (`alto`, en partes de ella) y cuántos toneles
// da justo antes de pasar.
const VIAJES = [
  { pasa: [25, 70, 10] }, // de costado
  { pasa: [10, 15, 60] }, // por encima
  { pasa: [30, 30, -55] }, // por debajo
  { pasa: [20, 45, 5], toneles: 1 },
  { pasa: [20, 35, 0], rapidez: 1.4 }, // a toda velocidad
  { pasa: [30, 60, 20], rapidez: 0.7 }, // despacio
  { pasa: [30, 40, -30], alto: 0.1, trepa: 0.8, rapidez: 1.15 }, // en picada
  { pasa: [15, 50, 25], toneles: 2 }, // la de la victoria
]
// La carta de la formación, que está en el mazo si vuelan dos.
const FORMACION = {}
let mazo = []
let ultimoViaje = null
// Por dónde vuelve a pasar, alejándose en diagonal, del lado `lado`.
const DE_VUELTA = (lado) => [150 + Math.random() * 150, lado * (30 + Math.random() * 60), -10 + Math.random() * 50]
// A cuántos metros de la cámara vira a lo lejos.
const LEJANIAS = [500, 580, 660, 740, 820, 900]
// Los tramos de una vuelta: cada uno y el que le sigue.
const TRAMOS = { ida: 'vuelta', vuelta: 'lejos', lejos: 'ida' }
// Lo más bajo que apunta a volar sobre el mar y, más abajo que `ALERTA`,
// tira hacia arriba, en metros.
const PISO = 60
const ALERTA = 210
// Lo más que pica o trepa, en radianes (unos 26°).
const TREPA = 0.45
// Lo más cerca que pasa de la cámara, en metros.
const ROZA = 25

// La formación de la portada, si vuelan dos (los niveles traen uno o dos): el
// primero adelante (`lider`) y el otro a su `ala`, a `ABRE` m de su `lado`
// (1, a su derecha) y `ATRAS` m más atrás. Mientras se pide (`pide`, desde
// cuándo), el ala deja de pasar y toma su puesto, y el líder espera lejos
// hasta que llegue, a lo más `ESPERA` s. Vienen juntos hacia `RUPTURA` y, a
// `ROMPE` m de la cámara, se separan como dice `SEPARADOS`, una forma cada
// vez (`rupturas`, cuántas van).
let formacion = null
const ABRE = 30
const ATRAS = 12
const ESPERA = 25
const RUPTURA = [100, 0, 20]
const ROMPE = 420
// Por dónde pasa cada uno al separarse, [el líder, el ala], cada uno de su
// lado: de costado, o uno por abajo y el otro por arriba.
const SEPARADOS = [
  [[25, 60, 10], [25, 60, 15]],
  [[30, 25, -55], [10, 20, 60]],
]

// El viaje que sigue: una carta del mazo al azar. Cuando se acaba, se arma
// de nuevo, y nunca sale dos veces seguidas la misma.
function sacarViaje() {
  if (!mazo.length) mazo = formacion ? [...VIAJES, FORMACION] : [...VIAJES]
  ultimoViaje = otroQue(mazo, ultimoViaje)
  mazo.splice(mazo.indexOf(ultimoViaje), 1)
  return ultimoViaje
}

// Donde va el ala: al costado del líder y un poco atrás.
function puesto({ lider, lado }) {
  const costado = uni(cruz(lider.Fw, [0, 1, 0]))
  return sum(lider.P, sum(esc(costado, lado * ABRE), esc(lider.Fw, -ATRAS)))
}
const enSuPuesto = (f) => f.ala.vuelo.tramo === 'forma' && f.ala.vuelo.enPuesto

// De dónde sale cada uno hacia su primera pasada, [adelante, a la derecha,
// arriba] en metros de la cámara, según cuántos vuelan. Si son dos, el
// primero sale cerca, para no hacerse esperar, y el otro, por el otro lado y
// más atrás: pasa después.
const SALIDAS = {
  1: [[900, -400, 100]],
  2: [
    [500, -300, 100],
    [1000, 350, 120],
  ],
}

// Al empezar vienen de lejos hacia su primera pasada, de a uno. La primera
// vuelta del mazo no trae la formación ni los viajes que cambian de
// velocidad: así pasan en el orden de sus `SALIDAS`.
function despegar() {
  const todos = Object.values(cazas)
  const [lider, ala] = todos
  formacion = ala ? { lider, ala, lado: Math.random() < 0.5 ? -1 : 1, pide: null, rupturas: 0 } : null
  mazo = VIAJES.filter((v) => !v.rapidez)
  ultimoViaje = null
  todos.forEach((c, i) => {
    c.P = delante(SALIDAS[todos.length][i])
    c.vel = [0, 0, 0]
    c.vuelo = { tramo: 'lejos', viaje: sacarViaje() }
    trazar(c, 'ida')
    c.vel = esc(uni(res(c.vuelo.blanco, c.P)), AVIONES[c.nombre].crucero)
    c.Fw = uni(c.vel)
    c.Uw = uni(res([0, 1, 0], esc(c.Fw, c.Fw[1])))
  })
}

// Hacia dónde gira `c` (1 o −1) para virar hacia el lado `lado` de la
// pantalla.
const sentidoHacia = (c, lado) => (pto(cruz([0, 1, 0], uni([c.vel[0], 0, c.vel[2]])), estable.R) * lado < 0 ? -1 : 1)

// El tramo que sigue al que termina: el de siempre (`TRAMOS`), salvo
// mientras se pide la formación. Entonces el ala ya no pasa: espera lejos
// hasta que el líder esté en su tramo lejano y toma su puesto (`forma`); y el
// líder, al terminar el suyo, viene con ella (`junta`) o, si todavía no
// llega, da otra vuelta lejos.
function siguienteTramo(c) {
  const f = formacion?.pide == null ? null : formacion
  if (f && c === f.ala) return f.lider.vuelo.tramo === 'lejos' ? 'forma' : 'lejos'
  if (f && c.vuelo.tramo === 'lejos') return enSuPuesto(f) || reloj - f.pide > ESPERA ? 'junta' : 'lejos'
  return TRAMOS[c.vuelo.tramo]
}

// Arma el tramo que sigue de `c`, según el lado de la pantalla donde se lo
// vio por última vez: por donde terminó su movimiento. En la pasada de ida
// vira hacia el centro de la pantalla (`sentido`), para que se lo vea
// acercarse, y pasa por donde diga su viaje, casi siempre cruzando al otro
// lado; con la formación, el líder viene hacia `RUPTURA` con el ala, que no
// arma tramos: sigue al líder (`seguirAlLider`) hasta que se separan. En la
// de vuelta vira hacia afuera, para volver por donde salió, y pasa en
// diagonal alejándose. En el lejano saca el viaje que sigue y va derecho
// hacia donde ya iba, pero dentro de la pantalla y en su parte alta, lejos
// del texto (o más arriba, si el viaje viene desde lo alto); mientras se pide
// la formación, en cambio, espera lejos, cruzando la pantalla.
function trazar(c, tramo = siguienteTramo(c)) {
  const v = c.vuelo
  const lado = c.sx < w / 2 ? -1 : 1
  const { crucero } = AVIONES[c.nombre]
  Object.assign(v, { tramo: tramo === 'junta' ? 'ida' : tramo, rumbo: false, sono: false, tonel: 0, sentido: 0, crucero: undefined, trepa: undefined, rompe: false })
  if (tramo === 'junta') {
    v.blanco = delante(RUPTURA)
    v.rompe = true
    formacion.pide = null
    if (formacion.ala.vuelo?.tramo !== 'forma') formacion.ala.vuelo = { tramo: 'forma' }
  } else if (tramo === 'ida') {
    const { pasa, rapidez = 1, trepa, toneles } = v.viaje
    const hacia = Math.random() < 0.75 ? -lado : lado
    v.blanco = delante([pasa[0], hacia * pasa[1], pasa[2]])
    Object.assign(v, { crucero: crucero * rapidez, trepa, tonel: toneles ? -lado : 0, sentido: sentidoHacia(c, -lado) })
  } else if (tramo === 'vuelta') {
    v.blanco = delante(DE_VUELTA(lado))
    v.sentido = sentidoHacia(c, lado)
  } else if (tramo === 'lejos') {
    if (formacion?.pide == null) {
      v.viaje = sacarViaje()
      if (v.viaje === FORMACION) formacion.pide = reloj
    }
    if (formacion?.pide != null) v.blanco = enLaPantalla(lado < 0 ? 0.72 : 0.28, 0.3, 1050)
    else {
      v.lejos = otroQue(LEJANIAS, v.lejos)
      const hacia = res(sum(c.P, esc(uni([c.vel[0], 0, c.vel[2]]), v.lejos)), ojo())
      const f = Math.max(v.lejos * 0.6, pto(hacia, estable.F))
      v.blanco = enLaPantalla(limitar(0.5 + (pto(hacia, estable.R) * k) / (f * w), 0.25, 0.75), v.viaje.alto ?? 0.28 + Math.random() * 0.14, f)
      Object.assign(v, { crucero: crucero * (v.viaje.rapidez ?? 1), trepa: v.viaje.trepa })
    }
  }
  v.blanco[1] = Math.max(PISO, v.blanco[1])
}

// En formación, el ala apunta adonde va a estar su puesto en 2,5 s: así vuela
// a la par del líder y corrige de a poco. Va tan rápido como el líder, más o
// menos lo que le falte para llegar. Cuando llega (cerca y a su paso), queda
// en su puesto (`escoltar`).
function seguirAlLider(c) {
  const { lider } = formacion
  const lugar = puesto(formacion)
  c.vuelo.blanco = sum(lugar, esc(lider.vel, 2.5))
  c.vuelo.crucero = largo(lider.vel) + limitar(pto(res(lugar, c.P), lider.Fw) * 0.6, -30, 60)
  c.vuelo.enPuesto = largo(res(lugar, c.P)) < 60 && largo(res(c.vel, lider.vel)) < 25
}

// En su puesto, el ala vuela pegada al líder, como en una exhibición de
// verdad, y vira con él: lo que le faltaba para llegar, y para mirar hacia
// donde él mira, se le va en menos de un segundo.
function escoltar(c, dt) {
  const { lider } = formacion
  const lugar = puesto(formacion)
  const q = 1 - Math.exp(-dt / 0.3)
  c.vuelo.desvio = esc(c.vuelo.desvio ?? res(c.P, lugar), 1 - q)
  const P = sum(lugar, c.vuelo.desvio)
  if (dt > 0) c.vel = esc(res(P, c.P), 1 / dt)
  c.P = P
  c.Fw = uni(sum(c.Fw, esc(res(lider.Fw, c.Fw), q)))
  c.Uw = uni(sum(c.Uw, esc(res(lider.Uw, c.Uw), q)))
  c.Uw = uni(res(c.Uw, esc(c.Fw, pto(c.Uw, c.Fw))))
}

// La formación se abre: por el lado de la pantalla en que va el ala pasa
// ella, y el líder por el otro (o uno por abajo y el otro por arriba). El
// ala rompe con un tonel.
function romper() {
  const { lider, ala } = formacion
  const lado = pto(res(ala.P, lider.P), estable.R) < 0 ? -1 : 1
  const [delLider, delAla] = SEPARADOS[formacion.rupturas++ % SEPARADOS.length]
  lider.vuelo.rompe = false
  lider.vuelo.blanco = delante([delLider[0], -lado * delLider[1], delLider[2]])
  ala.vuelo = { tramo: 'ida', blanco: delante([delAla[0], lado * delAla[1], delAla[2]]) }
  tonel(ala, lado)
}

// Vuela hacia su `blanco` como un avión con su piloto. Vira en horizontal y
// sube o baja aparte, sin picar ni trepar más de `TREPA` (o de lo que diga su
// viaje); si en 3 s va a estar cerca del mar, antes que nada, sube. Pide más
// g cuanto más desviado va, hasta las que aguanta: primero lo que lo sostiene,
// después lo que lo hace subir o bajar y, con lo que queda (en un viraje a
// n g, √(n² − 1)), vira. Alabea hacia allá a su ritmo y solo tira hacia donde
// apuntan sus alas, así que primero alabea y después tira. Tiende a su
// velocidad (la de su crucero, o la que diga su viaje), la pierde al subir, la
// gana al bajar y frena al virar fuerte. En la recta final de una pasada va
// derecho, y al dar la vuelta vira hacia donde le toca. Cambia de tramo
// cuando ya iba hacia el blanco y lo deja atrás, o cuando llega al lejano; en
// formación, en cambio, sigue al líder hasta romper.
function volar(c, dt) {
  const v = c.vuelo
  if (v.tramo === 'forma' && v.enPuesto) return escoltar(c, dt)
  if (v.tramo === 'forma') seguirAlLider(c)
  const falta = res(v.blanco, c.P)
  const d = largo(falta)
  if (pto(falta, c.Fw) > 0.8 * d) v.rumbo = true
  if (v.tramo !== 'forma' && v.rumbo && (pto(falta, c.Fw) < 0 || (v.tramo === 'lejos' && d < 150))) trazar(c)
  if (v.rompe && largo(res(c.P, ojo())) < ROMPE) romper()
  const cerca = v.tramo === 'ida' || v.tramo === 'vuelta'
  // Lo más cerca que va a pasar de la cámara, en línea recta (`roce`), dentro
  // de `t` s.
  const r = res(c.P, ojo())
  const t = Math.max(0, -pto(r, c.vel) / pto(c.vel, c.vel))
  const roce = sum(r, esc(c.vel, t))
  if (cerca) avisar(c, t, largo(roce))
  if (dt <= 0) return
  const { g, alabeo } = AVIONES[c.nombre]
  const crucero = v.crucero ?? AVIONES[c.nombre].crucero
  const trepa = v.trepa ?? TREPA
  const rapidez = largo(c.vel)
  const F = esc(c.vel, 1 / rapidez)
  let ideal = cerca && v.rumbo && d < rapidez * 1.5 ? F : uni(res(v.blanco, c.P))
  // Nunca atraviesa la cámara: si va a pasarle a menos de `ROZA` m, se aparta.
  if (t < 3 && largo(roce) < ROZA) ideal = uni(sum(ideal, esc(largo(roce) > 1 ? uni(roce) : [0, 1, 0], 2)))
  const bajo = Math.max(0, ALERTA - c.P[1] - Math.min(0, c.vel[1]) * 3)
  const subida = Math.min(1.2, limitar(Math.asin(limitar(ideal[1], -1, 1)), -trepa, trepa) + bajo / 300)
  const tope = Math.sqrt(g * g - 1) * G
  const sube = limitar((subida - Math.asin(limitar(F[1], -1, 1))) * rapidez * 0.8, -tope, tope)
  const plano = uni([F[0], 0, F[2]])
  const destino = uni([ideal[0], 0, ideal[2]])
  // Mientras el blanco le quede atrás, vira hacia donde le toca (`sentido`).
  const lado = v.sentido && pto(destino, plano) < 0 ? esc(cruz([0, 1, 0], plano), v.sentido) : res(destino, esc(plano, pto(destino, plano)))
  const costado = largo(lado) > 0.01 ? uni(lado) : [-plano[2], 0, plano[0]]
  // Si el blanco le queda dentro del círculo de su viraje, no lo alcanzaría
  // nunca: sigue derecho hasta que pueda. En formación no: su blanco se mueve
  // con el líder, y alejarse sería perder su puesto.
  const radio = (rapidez * rapidez) / tope
  const centro = sum(c.P, esc(costado, radio))
  const alcanza = v.tramo === 'forma' || Math.hypot(v.blanco[0] - centro[0], v.blanco[2] - centro[2]) > radio
  const vira = alcanza ? Math.min(Math.acos(limitar(pto(destino, plano), -1, 1)) * rapidez * 0.8, Math.sqrt(tope * tope - sube * sube)) : 0
  const giro = sum(esc(costado, vira), esc(uni(res([0, 1, 0], esc(F, F[1]))), sube))
  const pide = sum(giro, [0, G, 0])
  const sostiene = res(pide, esc(F, pto(pide, F)))
  if (largo(sostiene) > 1) {
    const arriba = uni(sostiene)
    const paso = limitar(Math.atan2(pto(cruz(c.Uw, arriba), F), pto(c.Uw, arriba)), -alabeo * dt, alabeo * dt)
    c.Uw = sum(esc(c.Uw, Math.cos(paso)), esc(cruz(F, c.Uw), Math.sin(paso)))
  }
  const n = limitar(pto(sostiene, c.Uw), 0, g * G)
  // En formación apura o frena enseguida, como un ala de verdad, para no
  // pasarse de su puesto.
  const empuje = (v.tramo === 'forma' ? 1.2 : 0.35) * (crucero - rapidez) - FRENA * Math.max(0, n / G - 1)
  c.acel = sum(sum(esc(c.Uw, n), [0, -G, 0]), esc(F, empuje))
  c.vel = sum(c.vel, esc(c.acel, dt))
  c.P = sum(c.P, esc(c.vel, dt))
  c.Fw = uni(c.vel)
  c.Uw = uni(res(c.Uw, esc(c.Fw, pto(c.Uw, c.Fw))))
}

// En una pasada que lo lleva a `cerca` m de la cámara dentro de `t` s: cuando
// lo más fuerte que se va a oír (eso, más lo que tarda el sonido en llegar)
// está a menos de 1,6 s, suena su pasada; y si su viaje los trae, da sus
// toneles, que terminan justo antes de pasar.
function avisar(c, t, cerca) {
  const v = c.vuelo
  const en = t + cerca / SONIDO
  if (!v.sono && v.rumbo && en < 1.6 && cerca < CERCA) {
    v.sono = true
    pasar(c, en, cerca)
  }
  const vueltas = v.tonel ? v.viaje.toneles : 0
  if (vueltas && t > 0.8 && t < 0.9 * (vueltas + 1)) {
    tonel(c, v.tonel, 0.9 * vueltas, vueltas)
    v.tonel = 0
  }
}

// Al jugar, el guion toma cada caza donde va. Si está delante de la cámara,
// sus resortes parten de ahí y a su velocidad; si no, entra por el borde del
// lado en que va. Queda presente: `presentar` lo saca si la vista no lo trae.
function relevar(c) {
  const desde = res(c.P, ojo())
  const [a, b, z] = [pto(desde, estable.F), pto(desde, estable.R), pto(desde, estable.U)]
  Object.assign(c, { presente: true, girar: false, d: null })
  if (a < 20) return saltar(c, b < 0 ? -w * 0.3 : w * 1.3, h * 0.15, 500 * unidad)
  const [va, vb, vz] = [pto(c.vel, estable.F), pto(c.vel, estable.R), pto(c.vel, estable.U)]
  c.x = { x: w / 2 + (b / a) * k, v: (k * (vb * a - b * va)) / a ** 2 }
  c.y = { x: h / 2 - (z / a) * k, v: (-k * (vz * a - z * va)) / a ** 2 }
  c.a = { x: a, v: va }
  c.meta = [c.x.x, c.y.x, a]
}

// ── El diálogo ────────────────────────────────────────────────────────────
// Un cuadro de comunicaciones: el retrato de quien habla, que mueve el pico
// mientras se escribe su línea, su nombre y el texto, letra a letra y rápido,
// en una caja de alto fijo. Cada línea queda lo justo para leerla y pasa
// sola; un clic, un toque o Enter la adelantan. Cuando en la batalla hay más
// de uno, cada cual habla desde su esquina de abajo (`LADOS` del guion); si
// no, y en las acotaciones, que no tienen retrato, desde el medio.
const FILAS = Object.fromEntries(RETRATOS.map(({ quien }, fila) => [quien, fila]))
let caja, retrato, quien, texto, dicho, falta, leido
let cola = [], alTerminar = null, frase = '', letras = 0, espera = 0, hablaba
// Las voces grabadas de lo que se dice: `voces` y el número de la línea.
let voces = '', dichas = 0

function decir(lineas, despues, deQuien) {
  cola = [...lineas]
  voces = deQuien
  dichas = 0
  alTerminar = despues
  hablaba = undefined
  caja.hidden = false
  caja.focus({ preventScroll: true })
  siguiente()
}

function siguiente() {
  if (!cola.length) {
    caja.hidden = true
    const despues = alTerminar
    alTerminar = null
    despues?.()
    return
  }
  const l = cola.shift()
  // Cada vez que cambia quien habla, el cuadro se abre de nuevo en su lugar.
  dichas++
  hablar(typeof l.texto === 'string' ? `${voces}-${dichas}` : `${voces}-${dichas}-${modo}`)
  if (l.quien !== hablaba) {
    tocar('radio')
    caja.classList.remove('abre')
    void caja.offsetWidth
    caja.classList.add('abre')
  }
  hablaba = l.quien
  const fila = FILAS[l.quien]
  caja.dataset.lado = (l.quien && guion.LADOS?.[l.quien]) || 'centro'
  caja.classList.toggle('con-retrato', fila !== undefined)
  retrato.style.setProperty('--fila', fila ?? 0)
  quien.textContent = l.quien ?? ''
  texto.classList.toggle('acotacion', !l.quien)
  frase = typeof l.texto === 'string' ? l.texto : l.texto[modo]
  letras = quieto() ? frase.length : 0
  espera = leer(frase)
  leido.textContent = `${l.quien ? `${l.quien}: ` : ''}${frase}`
  escribir()
}

function escribir() {
  const n = Math.floor(letras)
  dicho.textContent = frase.slice(0, n)
  falta.textContent = frase.slice(n)
  caja.classList.toggle('escribiendo', n < frase.length)
}

function avanzar() {
  if (caja.hidden) return
  if (letras < frase.length) {
    letras = frase.length
    escribir()
  } else siguiente()
}

// ── El juego ──────────────────────────────────────────────────────────────
let estado = 'portada' // portada · dialogo · ataque · final · derrota
let pausado = false
// El dedo apoyado (dónde y desde cuándo), o null. Con el dedo se juega
// apoyándolo todo el rato: mientras hay nivel en juego y no está, se pausa.
let arrastre = null
let vistaActual = 0, tAtaque = 0, tVista = 0, memoria = {}, reloj = 0, rotuloHasta = 0, gritoHasta = 0
const panel = (nombre) => raiz.querySelector(`.nivel-${nombre}`)

// Los cazas de la vista (`cazas`, o todos): los que faltan entran desde
// fuera de la pantalla y los que sobran se van.
function presentar(v) {
  const presentes = v.cazas ?? Object.keys(cazas)
  for (const [nombre, c] of Object.entries(cazas)) {
    if (!presentes.includes(nombre)) {
      if (c.presente) irse(c)
      continue
    }
    if (!c.presente) {
      saltar(c, w * 1.3, h * 0.15, 500 * unidad)
    }
    c.presente = true
  }
}

function empezarVista(i, conDialogo = true) {
  vistaActual = i
  tAtaque = 0
  tVista = 0
  memoria = {}
  balas = []
  for (const c of Object.values(cazas)) Object.assign(c, { cruce: null, barrena: 0, pendientes: [], alSoltar: 0 })
  camara.vaiven.x = Math.atan2(Math.sin(camara.vaiven.x), Math.cos(camara.vaiven.x))
  camaraHacia(VISTAS[i])
  presentar(VISTAS[i])
  const atacar = () => {
    estado = 'ataque'
    rotular(`Vista ${i + 1} de ${VISTAS.length} · ${VISTAS[i].nombre}`)
  }
  if (!conDialogo) return atacar()
  estado = 'dialogo'
  decir(VISTAS[i].lineas, atacar, `nivel${raiz.dataset.nivel}/vista${i + 1}`)
}

function jugar(desde = 0, conDialogo = true) {
  if (estado === 'portada') Object.values(cazas).forEach(relevar)
  tocarMusica(`combate-${raiz.dataset.nivel}`)
  for (const c of Object.values(cazas)) c.rugido?.parar(1.2)
  panel('portada').hidden = true
  panel('derrota').hidden = true
  jugador.pv = PV_MAX
  jugador.inmune = 0
  pintarPV()
  panel('pv').hidden = false
  raiz.classList.add('jugando')
  if (!objetivo.x) {
    objetivo.x = w / 2
    objetivo.y = h * 0.7
  }
  empezarVista(desde, conDialogo)
  // Se pulsó «Jugar» con el dedo, que ya no está: empieza al apoyarlo.
  if (modo === 'huella' && !arrastre) pausar(true)
}

function perder() {
  estado = 'derrota'
  tocarMusica(null)
  tocar('derrota')
  caja.hidden = true
  raiz.classList.remove('jugando')
  raiz.querySelector('.nivel-derrota-vista').textContent = VISTAS[vistaActual].nombre
  panel('derrota').hidden = false
  panel('derrota').querySelector('button').focus()
}

// Los cazas se van y, tras las últimas líneas, siguen las escenas.
function ganar() {
  estado = 'final'
  tocarMusica(null)
  tocar('victoria')
  tocar('se-va')
  for (const c of Object.values(cazas)) {
    c.barrena = 0
    if (c.presente) ir(c, w * 1.5, -h * 0.4, 420, 1.6)
  }
  decir(guion.FINAL, salir, `nivel${raiz.dataset.nivel}/final`)
}

// Vuelven las bandas negras de las escenas y, cuando llegan, siguen ellas.
function salir() {
  const sigue = () => {
    callar()
    parar.abort()
    alSalir()
  }
  if (quieto()) return sigue()
  raiz.querySelector('.banda').addEventListener('transitionend', sigue, { once: true, signal: parar.signal })
  raiz.classList.remove('sin-bandas')
}

function pintarPV() {
  raiz.querySelector('.nivel-pv-lleno').style.width = `${(jugador.pv / PV_MAX) * 100}%`
  raiz.querySelector('.nivel-pv-numero').textContent = `${jugador.pv} / ${PV_MAX}`
}

function rotular(rotulo) {
  tocar('vista')
  panel('rotulo').textContent = rotulo
  panel('rotulo').classList.add('visible')
  rotuloHasta = reloj + 1.8
}

const jugable = () => estado === 'ataque' || estado === 'dialogo' || estado === 'final'

function pausar(si) {
  pausado = si
  if (si) tocar('pausa')
  pausarSonido(si)
  panel('pausado').hidden = !si
  panel('pausa').setAttribute('aria-pressed', String(si))
  raiz.classList.toggle('jugando', !si && jugable())
  if (si) panel('pausado').querySelector('button').focus()
}

function actualizar(dt) {
  reloj += dt
  tVista += dt
  moverViento(dt)
  moverCamara(dt)
  const v = VISTAS[vistaActual]
  // Mientras se habla, los cazas ya hacen su maniobra, pero no atacan.
  if (estado === 'dialogo' || estado === 'ataque') v.mover(tVista, memoria, prestar)
  if (estado === 'ataque') {
    tAtaque += dt
    if (v.choque) chocar()
    if (tAtaque < v.dur) v.disparar(tAtaque, memoria, prestar)
    else if (!balas.length || tAtaque > v.dur + 2.5) {
      if (vistaActual + 1 < VISTAS.length) empezarVista(vistaActual + 1)
      else ganar()
    }
  }
  for (const c of Object.values(cazas)) moverCaza(c, dt)
  sonarCazas(dt)
  moverHumo(dt)
  moverNubes(dt)
  moverBarcos(dt)
  if (estado !== 'portada') moverJugador(dt)
  moverBalas(dt)
  if (!caja.hidden) {
    if (letras < frase.length) {
      letras += dt * LETRAS_POR_SEGUNDO
      tocar('letra', { minimo: 0.07 })
      escribir()
    } else if ((espera -= dt) <= 0) siguiente()
  }
  if (rotuloHasta && reloj > rotuloHasta) {
    panel('rotulo').classList.remove('visible')
    rotuloHasta = 0
  }
}

// En una vista con `choque`, el caza mismo pega: hay que esquivar el avión,
// no solo sus balas. Le pega su cuerpo, sin la punta de las alas.
function chocar() {
  for (const c of Object.values(cazas)) if (c.presente && c.visible && toca(c.sx, c.sy, medioLado(c.a.x) * 0.4)) herir()
}

// El humo, debajo; nubes y cazas de lejos a cerca; encima, las balas.
function dibujar() {
  pintarCielo()
  pintarHumo()
  const cosas = []
  for (const n of nubes) {
    const sp = proyectar(n.p)
    // La que pasa casi encima de la cámara, cuando baja o sube, no tapa la vista.
    if (sp && sp[2] > 60) cosas.push([sp[2], () => pintarNube(n, sp)])
  }
  for (const c of Object.values(cazas)) {
    const sp = c.P && proyectar(c.P)
    if (sp) cosas.push([sp[2], () => pintarCaza(c, sp)])
  }
  for (const barco of barcos) {
    const sp = proyectar(centroDelBarco(barco))
    if (sp) cosas.push([sp[2], () => pintarBarco(barco, sp)])
  }
  cosas.sort((a, b) => b[0] - a[0]).forEach(([, pintar]) => pintar())
  pintarBrillos()
  pintarEstelas()
  pintarBalas()
  if (estado === 'ataque' && !pausado) pintarMira()
  pintarJugador(jugable() && !pausado)
}

// ── Las manos ─────────────────────────────────────────────────────────────
// Todo lo que escucha un nivel se suelta al terminarlo, con `parar`.
let parar, alSalir
const oir = (blanco, tipo, accion) => blanco.addEventListener(tipo, accion, { signal: parar.signal })
function escuchar() {
  const punto = (e) => {
    const caja = lienzo.getBoundingClientRect()
    return [(e.clientX - caja.left) / escala, (e.clientY - caja.top) / escala]
  }
  // El dedo vale en cualquier parte, también sobre el diálogo y las ventanas,
  // salvo en sus botones y enlaces. En pausa, volver a apoyarlo sigue el juego.
  oir(raiz, 'pointerdown', (e) => {
    if (e.pointerType === 'touch') {
      if (e.target.closest('a, button:not(.nivel-dialogo)')) return
      modo = 'huella'
      arrastre = { x: e.clientX, y: e.clientY }
      if (pausado && jugable()) pausar(false)
      raiz.setPointerCapture(e.pointerId)
      return
    }
    if (e.target !== lienzo) return
    modo = 'cursor'
    ;[objetivo.x, objetivo.y] = punto(e)
    if (estado === 'dialogo' || estado === 'final') avanzar()
  })
  // El ratón se sigue en todo el nivel, también sobre el diálogo y los
  // botones (el CSS esconde ahí el cursor del sistema), y si sale de la
  // página el juego se pausa: nunca se ven dos cursores.
  oir(raiz, 'pointermove', (e) => {
    if (e.pointerType === 'touch') return
    modo = 'cursor'
    ;[objetivo.x, objetivo.y] = punto(e)
  })
  oir(raiz, 'pointerleave', (e) => e.pointerType !== 'touch' && jugable() && !pausado && pausar(true))
  oir(raiz, 'pointermove', (e) => {
    if (e.pointerType !== 'touch' || !arrastre) return
    const dx = e.clientX - arrastre.x, dy = e.clientY - arrastre.y
    arrastre.x = e.clientX
    arrastre.y = e.clientY
    if (!jugable() || pausado) return
    objetivo.x += dx / escala
    objetivo.y += dy / escala
  })
  // Soltar el dedo pausa el juego, también en los diálogos, que siguen solos.
  const soltar = (e) => {
    if (e.pointerType !== 'touch' || !arrastre) return
    arrastre = null
    if (jugable() && !pausado) pausar(true)
  }
  oir(raiz, 'pointerup', soltar)
  oir(raiz, 'pointercancel', soltar)

  const FLECHAS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']
  oir(window, 'keydown', (e) => {
    if (FLECHAS.includes(e.key) && jugable()) {
      teclas.add(e.key)
      e.preventDefault()
    }
    if ((e.key === 'Enter' || e.key === ' ') && !caja.hidden && document.activeElement !== caja) {
      avanzar()
      e.preventDefault()
    }
    if (e.key === 'Escape' && jugable()) pausar(!pausado)
  })
  oir(window, 'keyup', (e) => teclas.delete(e.key))

  // Con el dedo, el diálogo no se toca: sigue solo, y soltarlo pausa.
  oir(caja, 'click', () => modo === 'cursor' && avanzar())
  if (panel('reglas'))
    oir(panel('entendido'), 'click', () => {
      panel('reglas').hidden = true
      panel('portada').hidden = false
      panel('jugar').focus({ preventScroll: true })
    })
  // Los menús del juego suenan al moverse por ellos y al elegir.
  oir(raiz, 'focusin', ({ target }) => target.matches('.juego-opcion') && tocar('elegir', { minimo: 0.05 }))
  oir(raiz, 'click', ({ target }) => target.closest('.juego-opcion') && tocar('aceptar'))
  oir(panel('jugar'), 'click', () => jugar())
  oir(panel('reintentar'), 'click', () => jugar(vistaActual, false))
  oir(panel('principio'), 'click', () => jugar())
  oir(panel('pausa'), 'click', () => jugable() && pausar(!pausado))
  oir(panel('seguir'), 'click', () => pausar(false))
  oir(document, 'visibilitychange', () => document.hidden && jugable() && pausar(true))
  const observador = new ResizeObserver(ajustar)
  observador.observe(raiz)
  parar.signal.addEventListener('abort', () => observador.disconnect(), { once: true })
}

// Todo como empieza un nivel: los cazas, las nubes, las balas, la cámara,
// quien juega y el diálogo.
function reiniciar() {
  callar()
  w = h = 0
  for (const nombre of Object.keys(cazas)) delete cazas[nombre]
  for (const lista of [nubes, barcos, humos, brillos, rafagas, estelas, chispas]) lista.length = 0
  balas = []
  teclas.clear()
  Object.assign(camara, { t: 1, dur: 1, x: 0, alt: ALT, v: V, sacudida: 0, vaiven: { x: 0, v: 0 }, viento: { x: 0, v: 0 } })
  Object.assign(viento, { x: 0, y: 0 })
  Object.assign(jugador, { x: 0, y: 0, vx: 0, vy: 0, pv: PV_MAX, inmune: 0, golpe: 0 })
  Object.assign(objetivo, { x: 0, y: 0 })
  pintada = ''
  cola = []
  alTerminar = null
  frase = ''
  hablaba = undefined
  letras = espera = 0
  estado = 'portada'
  pausado = false
  arrastre = null
  vistaActual = tAtaque = tVista = reloj = rotuloHasta = gritoHasta = 0
  memoria = {}
}

// Corre el nivel de `elemento` (su sección, con su `data-nivel`) y, al
// terminarlo o saltarlo, llama a `despues`.
export default function iniciar(elemento, despues) {
  reiniciar()
  parar = new AbortController()
  alSalir = despues
  raiz = elemento
  guion = NIVELES[raiz.dataset.nivel]
  VISTAS = guion.VISTAS
  lienzo = raiz.querySelector('.nivel-cielo')
  ctx = lienzo.getContext('2d')
  caja = panel('dialogo')
  retrato = raiz.querySelector('.nivel-retrato')
  quien = raiz.querySelector('.nivel-quien')
  texto = raiz.querySelector('.nivel-texto')
  dicho = raiz.querySelector('.nivel-dicho')
  falta = raiz.querySelector('.nivel-falta')
  leido = raiz.querySelector('.nivel-leido')
  figura = raiz.querySelector('.nivel-jugador')
  // Del tamaño de la figura más grande, para que ninguna se corte.
  figura.width = Math.max(...Object.values(FORMAS).map((f) => f.ancho))
  figura.height = Math.max(...Object.values(FORMAS).map((f) => f.alto))
  pincel = figura.getContext('2d')

  // Se van las bandas con que llega de las escenas; «Saltar nivel» las trae de vuelta.
  raiz.getBoundingClientRect()
  raiz.classList.add('sin-bandas')
  oir(raiz, 'click', (e) => {
    if (!e.target.closest('a.nivel-saltar')) return
    e.preventDefault()
    salir()
  })

  ajustar()
  // En la portada la cámara queda quieta, mirando como en la primera vista;
  // al jugar acelera hasta su velocidad (`camaraHacia`).
  camara.desde = camara.hacia = { ...poseDe(VISTAS[0]), v: 0 }
  moverCamara(0)
  for (let i = 0; i < 34; i++) nubes.push(nuevaNube(true))
  zarparLaFlota()
  // En la portada vuelan los del nivel (`despegar`); al jugar, el guion los
  // toma donde van (`relevar`).
  for (const [nombre, datos] of Object.entries(guion.CAZAS)) cazas[nombre] = nuevoCaza(datos)
  despegar()
  escuchar()
  aire = tocar('aire')
  // Las pasadas y los motores bajan de antemano: cada pasada tiene que sonar
  // justo cuando el caza pasa.
  precargar(Object.values(cazas).flatMap((c) => [`pasada-${c.nombre}`, `motor-${c.nombre}`]))
  // Antes de jugar, las reglas, si el nivel las trae, y de qué se trata.
  const reglas = panel('reglas')
  if (reglas) reglas.hidden = false
  panel('portada').hidden = Boolean(reglas)
  panel(reglas ? 'entendido' : 'jugar').focus({ preventScroll: true })

  // El primer cuadro va antes de que se vea la sección: nunca queda en negro.
  dibujar()
  let ultimo = performance.now()
  const bucle = (ahora) => {
    if (parar.signal.aborted) return
    const dt = Math.min(0.05, (ahora - ultimo) / 1000)
    ultimo = ahora
    if (!pausado) actualizar(dt)
    dibujar()
    requestAnimationFrame(bucle)
  }
  requestAnimationFrame(bucle)
}
