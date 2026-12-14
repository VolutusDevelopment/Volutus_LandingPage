// El cierre de /nosotros (Nosotros.jsx): tres líneas, una por color de la
// ola, que entran desde el borde de la pantalla, bajan junto a los colores y
// escriben el logotipo del pie, que en /nosotros no lleva el suyo: cruzan la
// palabra por detrás y se enrollan en la ola de la S.
//
// La geometría sale del logotipo y de nada más (lib/logotipo.js): las líneas
// van a la altura de las tres de su ola y siempre a 8 de su rejilla una de la
// otra; doblan hacia abajo con arcos de radios 21 · 13 · 5 y un centro común,
// y hacia el logotipo con 5 · 13 · 21, otro centro común, que son los radios
// de la propia ola. Así corren paralelas de punta a punta. La de arriba es la
// línea de adentro, la de arriba en la ola, y ninguna se cruza. El riel queda a
// la izquierda de la sangría que pone el CSS (Nosotros.css): el lienzo solo la
// mide, y no mueve nada.
//
// Cada línea es un chicle de su color y nada más: su cola va donde estuvo la
// punta `CHICLE` ms antes, así que se estira con la rapidez, y su volumen no
// cambia: estirado se adelgaza, y al frenar se recoge y engruesa. Dentro de la
// ola, que es el trazo blanco que queda, va siempre llena. Todo en colores
// sólidos, sin transparencias.
//
// Sale lenta del borde y acelera por el riel; frena al cruzar la palabra, por
// detrás, como una estrella fugaz: en su franja, cada letra se pinta del color
// de la línea que pasa detrás, con la punta y la cola redondas, y queda blanca
// cuando la estela pasa; en la voluta se pasa de la punta y vuelve, como el
// logotipo de la barra (ola.js). Del recorrido solo queda el logotipo. A su
// paso se enciende la muestra de cada color. Con el ratón sobre el logotipo,
// después, los colores pasan por la ola en cascada.
//
// Se escriben cuando la sección se ve entera, o cuando llena la pantalla si
// es más alta. Hasta entonces el logotipo espera escondido (`trazando` y
// `barriendo`, como en ola.js). Sin JavaScript, con movimiento reducido o al
// imprimir queda el logotipo quieto.

import { ARRANQUE, CASCADA, CHICLE, COLORES, PASA, REBOTE, colorDe, empuje, rebote, rgb } from '../lib/chicle.js'
import { OLA, OLA_DEL_LOGOTIPO, VIEWBOX } from '../lib/logotipo.js'
import { quieto } from '../lib/movimiento.js'

// De la línea de arriba a la de abajo: su radio en la rejilla de 64 y su
// color. El logotipo lleva la ola `ESCALA` veces más grande.
const RADIOS = [...OLA.radios].reverse()
const COLOR = [...COLORES].reverse()
const ESCALA = OLA_DEL_LOGOTIPO.grosor / OLA.grosor
const [VX, VY, VANCHO] = VIEWBOX.split(' ').map(Number)
const SEPARACION = 8
// La curva de entrada de la de arriba más su curva hacia el logotipo: en las
// tres suman lo mismo.
const VUELTA = RADIOS[0] + RADIOS[RADIOS.length - 1]
// La altura de cada línea en el logotipo, en sus unidades.
const ALTURAS = RADIOS.map((r) => OLA_DEL_LOGOTIPO.centro[1] + ESCALA * r)

// Las rapideces: del borde a la palabra tarda `RIEL` ms, saliendo a
// `ARRANQUE` de la rapidez con que llega, y cruza la palabra frenando parejo
// hasta `CALMA` de esa rapidez, con la que entra en la voluta.
const RIEL = 700
const CALMA = 0.7
// El volumen del chicle: a su grosor pleno mide `MASA` grosores; más largo,
// se adelgaza en proporción, y nunca baja de `DELGADO` de su grosor.
const MASA = 4
const DELGADO = 0.25
// La estela en las letras: el color dura `ESTELA` ms detrás de la punta.
const ESTELA = 420
// El riel termina `HUELGO` px antes de la V. Las franjas de las letras se
// montan `TRASLAPO`, en unidades del logotipo.
const HUELGO = 6
const TRASLAPO = 0.6

// Un tramo es una recta (de `a` a `b`) o un arco (centro, radio, ángulo de
// partida y sentido). El último, la voluta, se puede pasar de su largo: es el
// rebote.
const recta = (a, b) => ({ a, b, largo: Math.hypot(b[0] - a[0], b[1] - a[1]) })
const arco = (c, r, desde, hasta) => ({ c, r, desde, sentido: Math.sign(hasta - desde), largo: r * Math.abs(hasta - desde) })

function trazar(ctx, tramos, desde, hasta) {
  if (hasta <= desde) return
  ctx.beginPath()
  let inicio = 0
  tramos.forEach((t, i) => {
    const fin = inicio + t.largo
    const ultimo = i === tramos.length - 1
    if (hasta > inicio && (desde < fin || ultimo)) {
      const a = Math.max(desde - inicio, 0)
      const b = (ultimo ? hasta : Math.min(hasta, fin)) - inicio
      if (t.r) {
        ctx.arc(t.c[0], t.c[1], t.r, t.desde + (t.sentido * a) / t.r, t.desde + (t.sentido * b) / t.r, t.sentido < 0)
      } else {
        const punto = (s) => t.a.map((v, j) => v + ((t.b[j] - v) * s) / t.largo)
        ctx.lineTo(...punto(a))
        ctx.lineTo(...punto(b))
      }
    }
    inicio = fin
  })
  ctx.stroke()
}

// Cómo avanza la punta: acelera parejo por el riel, frena parejo por la
// palabra y rebota en la voluta (lib/chicle.js), sin saltos de rapidez.
function escritura(hastaLaPalabra, palabra, voluta) {
  const rapidez = (2 * hastaLaPalabra) / (RIEL * (1 + ARRANQUE))
  const inicial = ARRANQUE * rapidez
  const acelera = (rapidez - inicial) / RIEL
  const salida = CALMA * rapidez
  const cruza = (2 * palabra) / (rapidez + salida)
  const frenaEnLaPalabra = (salida - rapidez) / cruza
  const frena = ((REBOTE + 3) * voluta) / salida
  const avance = (t) => {
    const u = Math.max(t, 0)
    if (u <= RIEL) return inicial * u + (acelera * u * u) / 2
    const w = u - RIEL
    if (w <= cruza) return hastaLaPalabra + rapidez * w + (frenaEnLaPalabra * w * w) / 2
    return hastaLaPalabra + palabra + voluta * rebote(Math.min((w - cruza) / frena, 1) - 1)
  }
  return { avance, dura: RIEL + cruza + frena }
}

// Las tres líneas con las medidas de ahora, en px desde la esquina de la
// escena, o nada si no hay sitio (no debería pasar: la sangría la calcula el
// CSS para que siempre lo haya).
function medir(escena, lista, logotipo) {
  const marco = escena.getBoundingClientRect()
  const svg = logotipo.getBoundingClientRect()
  const s = svg.width / VANCHO
  const k = ESCALA * s
  const origen = [svg.left - marco.left - VX * s, svg.top - marco.top - VY * s]
  const aPx = (u, v) => [origen[0] + u * s, origen[1] + v * s]
  const [cx, cy] = aPx(...OLA_DEL_LOGOTIPO.centro)
  const grosor = OLA.grosor * k
  const separacion = SEPARACION * k
  const titulos = [...lista.querySelectorAll('h3')].map((h) => {
    const r = h.getBoundingClientRect()
    return r.top - marco.top + r.height / 2
  })
  const borde = -marco.left - grosor
  // Donde termina el riel, ya a la altura del logotipo, y el carril de arriba.
  const fin = svg.left - marco.left - HUELGO
  const carril = fin - RADIOS[0] * k
  const entrada = [carril - (VUELTA - RADIOS[0]) * k, titulos[0] + (VUELTA - RADIOS[0]) * k]
  if (entrada[0] < borde + grosor || entrada[1] > cy) return null

  const lineas = RADIOS.map((radio, i) => {
    const r = radio * k
    const y = titulos[0] + i * separacion
    const x = carril - i * separacion
    const tramos = [
      recta([borde, y], [entrada[0], y]),
      arco(entrada, (VUELTA - radio) * k, -Math.PI / 2, 0),
      recta([x, entrada[1]], [x, cy]),
      arco([fin, cy], r, Math.PI, Math.PI / 2),
    ]
    const hastaLaPalabra = tramos.reduce((suma, t) => suma + t.largo, 0)
    tramos.push(recta([fin, cy + r], [cx, cy + r]))
    tramos.push(arco([cx, cy], r, Math.PI / 2, Math.PI / 2 - OLA.giro))
    return {
      tramos,
      hastaLaPalabra,
      // Lo que queda: la ola, desde su cola.
      cola: hastaLaPalabra + aPx(OLA_DEL_LOGOTIPO.cola, 0)[0] - fin,
      largo: hastaLaPalabra + cx - fin + r * OLA.giro,
      // Dónde pasa la punta junto al título de su color.
      muestra: tramos[0].largo + tramos[1].largo + Math.max(0, titulos[i] - entrada[1]),
      ...escritura(hastaLaPalabra, cx - fin, r * OLA.giro),
    }
  })
  return { marco, s, grosor, origen, fin, cx, lineas }
}

function montar(escena) {
  const lista = escena.querySelector('.lineas-colores')
  const logotipo = escena.querySelector('.lineas-logotipo svg')
  const lienzo = escena.querySelector('.lineas-lienzo')
  const caja = logotipo.parentElement
  const trazo = logotipo.querySelector('.ola-trazo')
  const letrasSvg = logotipo.querySelector('path:not(.ola-trazo)')
  const palabra = new Path2D(letrasSvg.getAttribute('d'))
  // Lo alto de las letras, en unidades del logotipo.
  const { y: arribaDeLasLetras, height: altoDeLasLetras } = letrasSvg.getBBox()
  const bordes = [arribaDeLasLetras, arribaDeLasLetras + altoDeLasLetras]
  const ctx = lienzo.getContext('2d')
  if (!ctx) return
  const colores = [...lista.children]
  let medida = null
  // quieta → escribe → hecha → pasa → hecha.
  let estado = 'quieta'
  let inicio = 0

  function dimensionar() {
    medida = medir(escena, lista, logotipo)
    caja.classList.toggle('trazando', Boolean(medida))
    caja.classList.toggle('barriendo', Boolean(medida))
    if (!medida) return
    const { marco } = medida
    const densidad = Math.min(devicePixelRatio, 2)
    lienzo.style.left = `${-marco.left}px`
    lienzo.style.width = `${marco.width + marco.left}px`
    lienzo.width = Math.round((marco.width + marco.left) * densidad)
    lienzo.height = Math.round(marco.height * densidad)
    ctx.setTransform(densidad, 0, 0, densidad, marco.left * densidad, 0)
    ctx.lineCap = 'round'
  }

  // El chicle de `cola` a `punta`, de un color parejo: a más largo, más
  // delgado, salvo dentro de la ola, donde va lleno.
  function chicle(linea, color, cola, punta) {
    const largo = punta - cola
    if (largo <= 0) return
    const { grosor } = medida
    ctx.strokeStyle = rgb(color)
    ctx.lineWidth = grosor * Math.min(Math.max((MASA * grosor) / largo, DELGADO), 1)
    trazar(ctx, linea.tramos, cola, Math.min(punta, linea.cola))
    ctx.lineWidth = grosor
    trazar(ctx, linea.tramos, Math.max(cola, linea.cola), punta)
  }

  // Las letras, en el sistema del logotipo: enteras, o por franjas mientras se
  // escriben. La franja de cada línea va de la mitad entre ella y la de encima
  // a la mitad entre ella y la de abajo, y las de los extremos hasta el borde
  // de las letras, así que las tres las cubren. En cada una, un trazo redondo
  // del alto de la franja: blanco hasta donde pasó la estela y del color de su
  // línea desde ahí hasta la punta.
  function letras(base, puntas) {
    const { s, origen, fin, cx, lineas } = medida
    ctx.save()
    ctx.translate(...origen)
    ctx.scale(s, s)
    ctx.fillStyle = rgb(base)
    if (!puntas) {
      ctx.fill(palabra)
      return ctx.restore()
    }
    ctx.clip(palabra)
    ctx.lineCap = 'round'
    // Dónde va, en la palabra, un largo de la línea `i`, sin pasar de la voluta.
    const enLaPalabra = (i, largo) => (Math.min(fin + largo - lineas[i].hastaLaPalabra, cx) - origen[0]) / s
    const inicio = (fin - origen[0]) / s
    ALTURAS.forEach((y, i) => {
      const arriba = i ? (y + ALTURAS[i - 1]) / 2 : bordes[0]
      const abajo = i < ALTURAS.length - 1 ? (y + ALTURAS[i + 1]) / 2 : bordes[1]
      const radio = (abajo - arriba) / 2 + TRASLAPO
      const medio = (arriba + abajo) / 2
      const rastro = enLaPalabra(i, puntas[i][2])
      const punta = enLaPalabra(i, puntas[i][1])
      ctx.lineWidth = 2 * radio
      const trazo = (desde, hasta, color) => {
        ctx.strokeStyle = color
        ctx.beginPath()
        ctx.moveTo(desde, medio)
        ctx.lineTo(hasta, medio)
        ctx.stroke()
      }
      if (rastro > inicio) trazo(inicio - 2 * radio, rastro, rgb(base))
      if (punta > inicio) trazo(Math.max(rastro, inicio), punta, rgb(COLOR[i]))
    })
    ctx.restore()
  }

  function pintar(t) {
    if (!medida) return
    const { marco, grosor, lineas } = medida
    ctx.clearRect(-marco.left, 0, marco.width + marco.left, marco.height)
    const base = colorDe(trazo)
    const escribe = estado === 'escribe'
    const puntas = lineas.map((linea, i) => {
      // La cola del chicle, la punta y el final de la estela en las letras.
      if (escribe) {
        const u = t - i * CASCADA
        const atras = (ms) => (u - ms > 0 ? linea.avance(u - ms) : 0)
        return [atras(CHICLE), linea.avance(u), atras(ESTELA)]
      }
      if (estado === 'pasa') {
        const avance = (u) => linea.cola + (linea.largo - linea.cola) * empuje(Math.min(Math.max((u - i * CASCADA) / PASA, 0), 1))
        return [avance(t - CHICLE), avance(t)]
      }
      return [linea.largo, linea.largo]
    })
    // La ola, blanca desde su cola hasta donde pasó el color: lo que el chicle
    // deja atrás queda blanco, en la ola como en las letras.
    ctx.lineWidth = grosor
    ctx.strokeStyle = rgb(base)
    lineas.forEach((linea, i) => trazar(ctx, linea.tramos, linea.cola, escribe ? Math.min(puntas[i][0], puntas[i][1]) : linea.largo))
    // Los chicles, y encima las letras, que los tapan y toman su color.
    lineas.forEach((linea, i) => chicle(linea, COLOR[i], puntas[i][0], puntas[i][1]))
    letras(base, escribe && puntas)
    if (escribe) lineas.forEach((linea, i) => colores[i].classList.toggle('encendido', puntas[i][1] >= linea.muestra))
  }

  function correr(nuevo) {
    estado = nuevo
    inicio = performance.now()
    const dura = nuevo === 'escribe' ? Math.max(...medida.lineas.map((l) => l.dura)) : PASA
    const fin = dura + CHICLE + 2 * CASCADA
    const cuadro = (ahora) => {
      if (estado !== nuevo) return
      const t = ahora - inicio
      if (t >= fin || !escena.isConnected) {
        estado = 'hecha'
        colores.forEach((li) => li.classList.remove('encendido'))
        return pintar(0)
      }
      pintar(t)
      requestAnimationFrame(cuadro)
    }
    requestAnimationFrame(cuadro)
  }

  // Entera a la vista, o llenando la pantalla si es más alta.
  function mirar() {
    if (estado !== 'quieta' || !medida) return
    const r = escena.getBoundingClientRect()
    const entera = r.top >= 0 && r.bottom <= innerHeight + 1
    const llena = r.height > innerHeight && r.top <= 0 && r.bottom > 0
    if (entera || llena) {
      removeEventListener('scroll', alDesplazar)
      correr('escribe')
    }
  }
  let pendiente = false
  function alDesplazar() {
    if (pendiente) return
    pendiente = true
    requestAnimationFrame(() => {
      pendiente = false
      mirar()
    })
  }

  dimensionar()
  if (quieto()) {
    estado = 'hecha'
  } else {
    addEventListener('scroll', alDesplazar, { passive: true })
    caja.addEventListener('pointerenter', ({ pointerType }) => pointerType === 'mouse' && estado === 'hecha' && correr('pasa'))
  }
  // Con otra medida, o al llegar la fuente, que mueve los títulos.
  const redimensionar = () => {
    dimensionar()
    if (estado === 'hecha') pintar(0)
  }
  new ResizeObserver(redimensionar).observe(escena)
  document.fonts?.ready.then(redimensionar)
  mirar()
}

export default function initLineas() {
  document.querySelectorAll('.lineas').forEach(montar)
}
