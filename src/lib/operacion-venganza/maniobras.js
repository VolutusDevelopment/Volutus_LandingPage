// Maniobras que comparten los guiones de los niveles
// (lib/operacion-venganza/nivel1.js y siguientes), con los métodos de cada caza
// de src/comportamiento/operacion-venganza/combate.js.

// En qué parte de la embestida pasa sobre la cámara.
const PASA = 0.8
// Hacia dónde sale de una embestida, desde que deja de acercarse ([x, y], en
// pantallas): por encima de la cámara, o rompiendo hacia un lado.
const SALIDAS = [[0, -1.5], [-1.3, -0.4], [1.3, -0.4]]

/**
 * Embestidas de `periodo` s: el caza `c` aparece en el horizonte, se acerca
 * de frente hacia donde está quien juega y se encabrita por encima de la
 * cámara; con `variada`, cada vez sale de otra forma, una tras otra
 * (`SALIDAS`). `desde` corre la primera (con 4,3 de 6 empieza
 * encabritándose, desde donde quedó tras el diálogo); `clave` guarda la
 * vuelta en `s`, una por caza. Con `tonel`, a media aproximación da una
 * vuelta sobre su eje, hacia un lado distinto cada vez. Cada una empieza con
 * el aviso de choque, y su pasada suena con lo más fuerte cuando se
 * encabrita sobre la cámara (`PASA`): mientras se acerca, se oye su motor,
 * que crece con la distancia. Devuelve en qué parte de la embestida va, de 0
 * a 1.
 */
export function embestida(c, t, s, j, { periodo = 6, desde = 4.3, clave = 'vuelta', tonel = false, variada = false } = {}) {
  const u = ((t + desde) % periodo) / periodo
  const m = ((s.embestida ??= {})[clave] ??= { salida: 0 })
  if (j.cruza(s, clave, u)) {
    c.saltar(j.w * (0.3 + Math.random() * 0.4), j.h * 0.42, 1100)
    j.sonar('alerta')
    j.pasar(c, (PASA - u) * periodo, 50)
    if (variada) m.salida = (m.salida + 1) % SALIDAS.length
  }
  if (tonel && u > 0.35 && u < 0.44) c.tonel(Math.random() < 0.5 ? 1 : -1)
  if (u < 0.72) {
    const q = u / 0.72
    m.x = j.w / 2 + (j.jugador.x - j.w / 2) * 0.45
    c.ir(m.x, j.h * 0.4, 80 + 1000 * (1 - q) ** 1.6, 7)
  } else {
    const q = (u - 0.72) / 0.28
    const [dx, dy] = SALIDAS[m.salida]
    c.ir((m.x ?? c.meta[0]) + dx * j.w * q * q, j.h * 0.4 + dy * j.h * q * q, 80 - 30 * q, 7)
  }
  return u
}

// En qué parte de una carga en formación se separan; cuántos metros hay
// entre uno y otro mientras vienen juntos; y cómo se separan, una forma tras
// otra: hacia dónde se va el líder y hacia dónde el ala ([x, y], en
// pantallas), y si el ala rompe con un tonel: en abanico, uno por abajo y el
// otro por arriba, cruzándose, y en abanico hacia arriba.
export const SE_SEPARAN = 0.55
const JUNTOS = 30
const RUPTURAS = [
  { lider: [-1, 0], ala: [1, 0] },
  { lider: [0, 1], ala: [0, -1] },
  { lider: [1, -0.1], ala: [-1, 0.1] },
  { lider: [-1, -0.4], ala: [1, -0.4], tonel: true },
]

// Los dos en formación, hacia (x, y) a `a` m: el ala a la derecha del líder.
export function juntos([lider, ala], x, y, a, firmeza) {
  lider.ir(x, y, a, firmeza, [-JUNTOS / 2, 0])
  ala.ir(x, y, a, firmeza, [JUNTOS / 2, 0])
}

/**
 * Cargas en formación de `periodo` s: el `lider` y su `ala` aparecen juntos
 * en el horizonte y vienen hacia quien juega como en una embestida; en
 * `SE_SEPARAN`, antes de llegar, se separan como dice la ruptura que toca, una
 * tras otra (`RUPTURAS`), y cada uno pasa junto a la cámara por su lado, con
 * su pasada. `desde` corre la primera, que parte de donde los dejó el
 * diálogo (`juntos`, en el horizonte). Devuelve en qué parte de la carga va,
 * de 0 a 1.
 */
export function enFormacion([lider, ala], t, s, j, { periodo = 6, desde = 0 } = {}) {
  const u = ((t + desde) % periodo) / periodo
  const nueva = j.cruza(s, 'formacion', u)
  if (nueva || s.ruptura === undefined) {
    s.ruptura = ((s.ruptura ?? -1) + 1) % RUPTURAS.length
    s.giro = false
    if (nueva) for (const c of [lider, ala]) c.saltar(j.w / 2, j.h * 0.42, 1100)
    j.sonar('alerta')
    for (const c of [lider, ala]) j.pasar(c, (PASA - u) * periodo, 60)
  }
  const x = j.w / 2 + (j.jugador.x - j.w / 2) * 0.45
  if (u < SE_SEPARAN) {
    juntos([lider, ala], x, j.h * 0.4, 180 + 920 * (1 - u / SE_SEPARAN) ** 1.6, 7)
    return u
  }
  const ruptura = RUPTURAS[s.ruptura]
  if (ruptura.tonel && !s.giro) {
    ala.tonel(1)
    s.giro = true
  }
  const q = (u - SE_SEPARAN) / (1 - SE_SEPARAN)
  for (const [c, [dx, dy], lado] of [[lider, ruptura.lider, -1], [ala, ruptura.ala, 1]])
    c.ir(x + dx * j.w * 1.2 * q * q, j.h * 0.4 + dy * j.h * 1.2 * q * q, 180 - 130 * q, 7, [(lado * JUNTOS) / 2, 0])
  return u
}

// Un punto de un círculo a `alto` m por encima de la cámara, de `radio` m,
// centrado delante de ella (para la cámara que mira hacia arriba).
export const enCirculo = (ang, radio = 60, alto = 140) => [70 + radio * Math.cos(ang), alto, -26 + radio * Math.sin(ang)]

/**
 * Una pasada de costado que ametralla (la `pasada` del caza `c`, de `periodo`
 * s, corrida `desde`, a `a` m): cada cruce va a una altura en la pantalla que
 * se elige al empezarlo, una parte al azar (`cuanto`, [desde, hasta]) del
 * camino entre `arriba` y donde estaba quien juega en ese momento, y no cambia
 * hasta el cruce siguiente. Apunta adonde lo vio, sin seguirlo después.
 * Devuelve el número del cruce, como `pasada`.
 */
export function ametralla(c, t, s, j, { periodo, desde, arriba, cuanto, a }) {
  const cruce = Math.floor(t / periodo + desde)
  const m = ((s.ametralla ??= {})[c.nombre] ??= {})
  if (m.cruce !== cruce) {
    m.cruce = cruce
    m.fila = arriba + (j.jugador.y - arriba) * (cuanto[0] + Math.random() * (cuanto[1] - cuanto[0]))
  }
  return c.pasada(t, periodo, desde, m.fila, a)
}
