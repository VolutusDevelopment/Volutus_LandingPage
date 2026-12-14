// El cierre de /nosotros (Nosotros.jsx): tres líneas blancas, una por color de
// la ola, que entran desde el borde de la pantalla, bajan junto a los colores
// y escriben el logotipo: cruzan la palabra, las letras aparecen a su paso, y
// se enrollan en la ola de la S. Es la página sin pie: el logotipo la firma.
//
// La geometría sale del logotipo y de nada más (lib/logotipo.js): las líneas
// van a la altura de las tres de su ola y siempre a 8 de su rejilla una de la
// otra; doblan hacia abajo con arcos de radios 21 · 13 · 5 y un centro común,
// y hacia el logotipo con 5 · 13 · 21, otro centro común, que son los radios
// de la propia ola. Así quedan paralelas de punta a punta. La de arriba es la
// línea de adentro, la de arriba en la ola, y ninguna se cruza. El riel queda
// a la izquierda de la sangría que pone el CSS (Nosotros.css): el lienzo solo
// la mide, y no mueve nada.
//
// Se escriben cuando la sección se ve entera, o cuando llena la pantalla si
// es más alta, como el logotipo de la barra (ola.js): cada una sale
// lenta del borde y acelera, la de arriba primero; su punta es un chicle de su
// color, que se estira con la rapidez, se adelgaza al estirarse y se recoge al
// frenar; en la voluta se pasa de la punta y vuelve. Del riel queda la línea
// hasta la V; sobre la palabra, solo el chicle. A su paso se enciende la
// muestra de cada color. Con el ratón encima, después, los colores pasan por
// las tres en cascada.
//
// Hasta entonces el logotipo espera escondido (`trazando` y `barriendo`, como
// en ola.js). Sin JavaScript o al imprimir queda el logotipo quieto, en su
// SVG; con movimiento reducido, todo quieto.

import { ARRANQUE, CASCADA, CHICLE, COLORES, PASA, PLENO, REBOTE, colorDe, empuje, mezcla, rebote, rgb } from '../lib/chicle.js'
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

// Lo que tarda una línea en llegar a la voluta, y cuánto se adelgaza el
// chicle, en el medio, cuando va más estirado. El riel termina `HUELGO` px
// antes de la V. Las letras aparecen con un borde de `FUNDIDO`, en unidades
// del logotipo, como en ola.js. El chicle se pinta en tramos de `PASO` px.
const VIAJE = 1500
const ESTRECHO = 0.45
const HUELGO = 6
const FUNDIDO = 10
const PASO = 4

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

// Cómo avanza la punta de una línea que se escribe: sale a `ARRANQUE` de la
// rapidez con que llega a la voluta, acelera parejo y desde ahí rebota, como
// el logotipo (lib/chicle.js).
function escritura(hastaLaVoluta, voluta) {
  const rapidez = (2 * hastaLaVoluta) / (VIAJE * (1 + ARRANQUE))
  const inicial = ARRANQUE * rapidez
  const aceleracion = (rapidez - inicial) / VIAJE
  const frena = ((REBOTE + 3) * voluta) / rapidez
  const avance = (t) => {
    const u = Math.max(t, 0)
    if (u <= VIAJE) return inicial * u + (aceleracion * u * u) / 2
    return hastaLaVoluta + voluta * rebote(Math.min((u - VIAJE) / frena, 1) - 1)
  }
  return { avance, dura: VIAJE + frena }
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
  const y0 = titulos[0]
  const borde = -marco.left - grosor
  // Donde termina el riel, ya a la altura del logotipo, y el carril de arriba.
  const fin = svg.left - marco.left - HUELGO
  const carril = fin - RADIOS[0] * k
  const entrada = [carril - (VUELTA - RADIOS[0]) * k, y0 + (VUELTA - RADIOS[0]) * k]
  if (entrada[0] < borde + grosor || entrada[1] > cy) return null

  const lineas = RADIOS.map((radio, i) => {
    const r = radio * k
    const y = y0 + i * separacion
    const x = carril - i * separacion
    const tramos = [
      recta([borde, y], [entrada[0], y]),
      arco(entrada, (VUELTA - radio) * k, -Math.PI / 2, 0),
      recta([x, entrada[1]], [x, cy]),
      arco([fin, cy], r, Math.PI, Math.PI / 2),
    ]
    const corte = tramos.reduce((suma, t) => suma + t.largo, 0)
    tramos.push(recta([fin, cy + r], [cx, cy + r]))
    const hastaLaVoluta = corte + cx - fin
    tramos.push(arco([cx, cy], r, Math.PI / 2, Math.PI / 2 - OLA.giro))
    return {
      tramos,
      // Lo que queda: el riel hasta `corte` y la ola desde `cola`.
      corte,
      cola: corte + aPx(OLA_DEL_LOGOTIPO.cola, 0)[0] - fin,
      hastaLaVoluta,
      largo: hastaLaVoluta + r * OLA.giro,
      // Dónde pasa la punta junto al título de su color.
      muestra: tramos[0].largo + tramos[1].largo + Math.max(0, titulos[i] - entrada[1]),
      ...escritura(hastaLaVoluta, r * OLA.giro),
    }
  })
  return { marco, s, k, grosor, origen, fin, lineas }
}

function montar(escena) {
  const lista = escena.querySelector('.lineas-colores')
  const logotipo = escena.querySelector('.lineas-logotipo svg')
  const lienzo = escena.querySelector('.lineas-lienzo')
  const caja = logotipo.parentElement
  const trazo = logotipo.querySelector('.ola-trazo')
  const palabra = new Path2D(logotipo.querySelector('path:not(.ola-trazo)').getAttribute('d'))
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

  // Las letras, hasta `frente` (en px): aparecen al paso de la cola más
  // atrasada, con un borde que se funde.
  function letras(base, frente) {
    const { s, origen } = medida
    ctx.save()
    ctx.translate(...origen)
    ctx.scale(s, s)
    if (frente === Infinity) {
      ctx.fillStyle = rgb(base)
    } else {
      const x = (frente - origen[0]) / s
      const fundido = ctx.createLinearGradient(x - FUNDIDO, 0, x, 0)
      fundido.addColorStop(0, rgb(base))
      fundido.addColorStop(1, rgb(base, 0))
      ctx.fillStyle = fundido
    }
    ctx.fill(palabra)
    ctx.restore()
  }

  // El chicle de `cola` a `punta`: del color de la línea quieta al suyo, pleno
  // desde `PLENO` de largo; al escribirse, más delgado en el medio cuanto más
  // estirado (`estrecho`).
  function chicle(linea, color, base, cola, punta, estrecho) {
    const largo = punta - cola
    if (largo <= 0) return
    const { grosor, k } = medida
    const fuerza = Math.min(largo / (PLENO * k), 1)
    const delgado = estrecho * Math.min(largo / (12 * grosor), 1)
    const tramos = Math.ceil(largo / PASO)
    for (let j = 0; j < tramos; j++) {
      const f = (j + 0.5) / tramos
      ctx.lineWidth = grosor * (1 - delgado * Math.sin(Math.PI * f))
      ctx.strokeStyle = mezcla(color, base, fuerza * Math.min(f * 4, 1))
      trazar(ctx, linea.tramos, cola + (largo * j) / tramos, cola + (largo * (j + 1)) / tramos)
    }
  }

  function pintar(t) {
    if (!medida) return
    const { marco, grosor, fin, lineas } = medida
    ctx.clearRect(-marco.left, 0, marco.width + marco.left, marco.height)
    const base = colorDe(trazo)
    const puntas = lineas.map((linea, i) => {
      if (estado === 'escribe') {
        const u = t - i * CASCADA
        return [u - CHICLE > 0 ? linea.avance(u - CHICLE) : 0, linea.avance(u)]
      }
      if (estado === 'pasa') {
        const avance = (u) => linea.largo * empuje(Math.min(Math.max((u - i * CASCADA) / PASA, 0), 1))
        return [avance(t - CHICLE), avance(t)]
      }
      return [linea.largo, linea.largo]
    })
    // Las letras van debajo de las líneas: al escribirse, hasta la cola más
    // atrasada; después, enteras.
    const escribe = estado === 'escribe'
    const frente = Math.min(...lineas.map((linea, i) => fin + puntas[i][0] - linea.corte))
    if (!escribe) letras(base, Infinity)
    else if (frente > fin) letras(base, frente)
    lineas.forEach((linea, i) => {
      const [cola, punta] = puntas[i]
      ctx.lineWidth = grosor
      ctx.strokeStyle = rgb(base)
      // Mientras se escribe, la línea va detrás de la cola; después, quieta.
      trazar(ctx, linea.tramos, 0, escribe ? Math.min(cola, punta, linea.corte) : linea.corte)
      trazar(ctx, linea.tramos, escribe ? Math.max(cola, linea.cola) : linea.cola, escribe ? punta : linea.largo)
      chicle(linea, COLOR[i], base, cola, punta, escribe ? ESTRECHO : 0)
      if (escribe) colores[i].classList.toggle('encendido', punta >= linea.muestra)
    })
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

  // Entera a la vista, o llenando la pantalla si es más alta. Es el final de
  // la página: no siempre alcanza a quedar centrada.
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
    escena.addEventListener('pointerenter', ({ pointerType }) => pointerType === 'mouse' && estado === 'hecha' && correr('pasa'))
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
