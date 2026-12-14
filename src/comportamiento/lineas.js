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
// Cada línea es un chicle de su color y nada más, como una estela de viento:
// su cola va donde estuvo la punta `CHICLE` ms antes, así que se estira con la
// rapidez, y se afina de la punta, redonda y del grosor de la línea, a la cola,
// en punta. Dentro de la ola va sobre el trazo blanco que queda. Todo en
// colores sólidos, sin transparencias.
//
// Parte quieta del borde y acelera suave, como un chicle que se suelta, hasta
// llegar a la voluta con la rapidez del logotipo de la barra (ola.js); cruza
// la palabra por detrás, como una estrella fugaz, y ahí solo se ve a través
// de las letras, que son su máscara: en su franja, cada letra se pinta del
// color de la línea que pasa detrás, en la misma estela, y queda blanca a su
// paso; en la voluta se pasa de la punta y vuelve. Del recorrido solo queda
// el logotipo. A su paso se enciende la muestra de cada color.
//
// Después, con el ratón sobre el logotipo, las tres lo siguen por todo él, de
// la V a la voluta: cada punta va al punto de su línea más cerca del ratón,
// con el retraso de un chicle, la de arriba primero, y su estela se estira
// hacia donde viene, en las letras a través de la máscara. Quieto el ratón, o
// fuera, se recogen.
//
// Se escriben cuando la sección se ve entera, o cuando llena la pantalla si
// es más alta. Hasta entonces el logotipo espera escondido (`trazando` y
// `barriendo`, como en ola.js). Sin JavaScript, con movimiento reducido o al
// imprimir queda el logotipo quieto.

import { CASCADA, CHICLE, COLORES, REBOTE, colorDe, rapidezHasta, rebote, rgb } from '../lib/chicle.js'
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

// El arranque: lo recorrido hasta la voluta crece con el tiempo a la
// `SUAVE`, así que parte quieto y la rapidez sube sin saltos.
const SUAVE = 2.5
// El chicle se pinta en tramos de `PASO` px, cada uno más grueso hacia la
// punta.
const PASO = 3
// Al seguir al ratón, cada punta tarda `SIGUE` ms en recorrer dos tercios de
// lo que le falta, y cada línea un `CASCADA` más que la de encima. Las líneas
// se miden cada `MUESTRA` px para buscar su punto más cerca del ratón.
const SIGUE = 90
const MUESTRA = 3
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

// El punto a `s` de largo del recorrido.
function puntoEn(tramos, s) {
  let inicio = 0
  for (const [i, t] of tramos.entries()) {
    if (s <= inicio + t.largo || i === tramos.length - 1) {
      const a = Math.max(s - inicio, 0)
      if (!t.r) return t.a.map((v, j) => v + ((t.b[j] - v) * a) / t.largo)
      const angulo = t.desde + (t.sentido * a) / t.r
      return [t.c[0] + t.r * Math.cos(angulo), t.c[1] + t.r * Math.sin(angulo)]
    }
    inicio += t.largo
  }
}

// Cómo avanza la punta, en px: parte quieta y acelera suave hasta la voluta,
// donde llega a `rapidez` y rebota (lib/chicle.js), sin saltos.
function escritura(hastaLaVoluta, voluta, rapidez) {
  const llega = (SUAVE * hastaLaVoluta) / rapidez
  const frena = ((REBOTE + 3) * voluta) / rapidez
  const avance = (t) => {
    const u = Math.max(t, 0)
    if (u <= llega) return hastaLaVoluta * (u / llega) ** SUAVE
    return hastaLaVoluta + voluta * rebote(Math.min((u - llega) / frena, 1) - 1)
  }
  return { avance, dura: llega + frena }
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
    const hastaLaVoluta = hastaLaPalabra + cx - fin
    const largo = hastaLaVoluta + r * OLA.giro
    // Lo que el ratón puede recorrer: de la V a la punta de la voluta.
    const muestras = []
    for (let l = hastaLaPalabra; l <= largo; l += MUESTRA) muestras.push([l, ...puntoEn(tramos, l)])
    return {
      tramos,
      hastaLaPalabra,
      // Lo que queda: la ola, desde su cola.
      cola: hastaLaPalabra + aPx(OLA_DEL_LOGOTIPO.cola, 0)[0] - fin,
      largo,
      muestras,
      // Dónde pasa la punta junto al título de su color.
      muestra: tramos[0].largo + tramos[1].largo + Math.max(0, titulos[i] - entrada[1]),
      // A la voluta llega con la rapidez del logotipo de la barra, en sus
      // unidades.
      ...escritura(hastaLaVoluta, r * OLA.giro, rapidezHasta(hastaLaVoluta / s) * s),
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
  // quieta → escribe → hecha → sigue → hecha.
  let estado = 'quieta'
  let inicio = 0
  // Al seguir al ratón: dónde está, y por línea, a qué largo va, dónde está su
  // punta y por dónde pasó en los últimos `CHICLE` ms.
  let raton = null
  let siguiendo = []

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

  // El chicle de `cola` a `punta`, de un color parejo: una estela que se
  // afina hacia atrás, de la punta, redonda y del grosor de la línea, a la
  // cola, en punta. La cola puede ir delante en el recorrido, si la línea va
  // hacia atrás. Sobre la palabra, de la V a la cola de la ola, no se pinta:
  // ahí solo se ve a través de las letras, que son su máscara.
  function chicle(linea, color, cola, punta) {
    const largo = Math.abs(punta - cola)
    if (largo < 0.5) return
    const sentido = Math.sign(punta - cola)
    const tramos = Math.ceil(largo / PASO)
    // Corta, la estela es también más delgada: nunca más ancha que un cuarto
    // de su largo, así que al recogerse no queda una gota.
    const grosor = Math.min(medida.grosor, largo / 4)
    ctx.strokeStyle = rgb(color)
    for (let j = 0; j < tramos; j++) {
      const [desde, hasta] = [j, j + 1].map((n) => cola + (sentido * largo * n) / tramos).sort((a, b) => a - b)
      ctx.lineWidth = (grosor * (j + 1)) / tramos
      trazar(ctx, linea.tramos, desde, Math.min(hasta, linea.hastaLaPalabra))
      trazar(ctx, linea.tramos, Math.max(desde, linea.cola), hasta)
    }
  }

  // Las letras, en el sistema del logotipo: enteras, o por franjas mientras
  // pasan las líneas. La franja de cada línea va de la mitad entre ella y la
  // de encima a la mitad entre ella y la de abajo, y las de los extremos hasta
  // el borde de las letras, así que las tres las cubren. En cada una va la
  // estela, un triángulo de su color de la cola a la punta, que es redonda;
  // al escribirse, la letra se ve blanca solo hasta esa punta.
  function letras(base, puntas, escribiendo) {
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
    // Dónde va, en la palabra, un largo de la línea `i`, sin pasar de la voluta.
    const enLaPalabra = (i, largo) => (Math.min(fin + largo - lineas[i].hastaLaPalabra, cx) - origen[0]) / s
    const inicio = (fin - origen[0]) / s
    const franjas = ALTURAS.map((y, i) => {
      const arriba = i ? (y + ALTURAS[i - 1]) / 2 : bordes[0]
      const abajo = i < ALTURAS.length - 1 ? (y + ALTURAS[i + 1]) / 2 : bordes[1]
      return { color: COLOR[i], medio: (arriba + abajo) / 2, radio: (abajo - arriba) / 2 + TRASLAPO, cola: enLaPalabra(i, puntas[i][0]), punta: enLaPalabra(i, puntas[i][1]) }
    }).filter(({ punta }) => punta > inicio)
    // La nariz: media vuelta por delante de la punta, hacia donde va.
    const nariz = ({ medio, radio, punta }, atras = false) => ctx.arc(punta, medio, radio, -Math.PI / 2, Math.PI / 2, atras)
    // Lo blanco de las tres va en una sola figura: así sus bordes no marcan
    // las letras, tampoco en Safari.
    ctx.beginPath()
    if (escribiendo) {
      franjas.forEach((franja) => {
        const { medio, radio } = franja
        ctx.moveTo(inicio - 1, medio - radio)
        nariz(franja)
        ctx.lineTo(inicio - 1, medio + radio)
        ctx.closePath()
      })
    } else {
      ctx.rect(VX, bordes[0] - 1, VANCHO, bordes[1] - bordes[0] + 2)
    }
    ctx.fill()
    franjas.forEach((franja) => {
      const { color, medio, radio, cola, punta } = franja
      const largo = Math.abs(punta - cola)
      if (largo < 0.01) return
      ctx.fillStyle = rgb(color)
      ctx.beginPath()
      ctx.moveTo(cola, medio)
      // Corta, la estela es también más baja: al recogerse no queda una gota.
      nariz({ medio, punta, radio: Math.min(radio, largo / 4) }, punta < cola)
      ctx.closePath()
      ctx.fill()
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
      // La cola del chicle y su punta.
      if (escribe) {
        const u = t - i * CASCADA
        return [u - CHICLE > 0 ? linea.avance(u - CHICLE) : 0, linea.avance(u)]
      }
      if (estado === 'sigue') return [colaDe(siguiendo[i], t), siguiendo[i].punta]
      return [linea.largo, linea.largo]
    })
    // La ola, blanca desde su cola hasta la punta: el chicle va encima, y la
    // línea queda llena.
    ctx.lineWidth = grosor
    ctx.strokeStyle = rgb(base)
    lineas.forEach((linea, i) => trazar(ctx, linea.tramos, linea.cola, escribe ? puntas[i][1] : linea.largo))
    // Los chicles, y encima las letras, que los tapan y toman su color.
    lineas.forEach((linea, i) => chicle(linea, COLOR[i], puntas[i][0], puntas[i][1]))
    letras(base, estado !== 'hecha' && puntas, escribe)
    if (escribe) lineas.forEach((linea, i) => colores[i].classList.toggle('encendido', puntas[i][1] >= linea.muestra))
  }

  function correr(nuevo) {
    estado = nuevo
    inicio = performance.now()
    const dura = Math.max(...medida.lineas.map((l) => l.dura))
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

  // Al seguir al ratón: dónde estuvo la punta `CHICLE` ms antes de `t`.
  function colaDe({ paso }, t) {
    const antes = t - CHICLE
    const j = paso.findIndex(([cuando]) => cuando >= antes)
    if (j <= 0) return paso[Math.max(j, 0)][1]
    const [[t0, l0], [t1, l1]] = [paso[j - 1], paso[j]]
    return l0 + ((l1 - l0) * (antes - t0)) / (t1 - t0 || 1)
  }

  // El punto de la línea más cerca del ratón, en largo del recorrido.
  function cercaDelRaton(linea) {
    let mejor = linea.muestras[0]
    let distancia = Infinity
    for (const muestra of linea.muestras) {
      const d = (muestra[1] - raton[0]) ** 2 + (muestra[2] - raton[1]) ** 2
      if (d < distancia) [mejor, distancia] = [muestra, d]
    }
    return mejor[0]
  }

  // Cada punta va hacia el ratón con el retraso de un chicle. Cuando las tres
  // llegan y sus colas las alcanzan, el logotipo queda quieto.
  let andando = false
  function seguir() {
    if (andando) return
    andando = true
    let antes = performance.now()
    const cuadro = (ahora) => {
      if (estado !== 'sigue' || !medida) return (andando = false)
      const dt = Math.min(ahora - antes, 64)
      antes = ahora
      let quietas = true
      siguiendo.forEach((linea, i) => {
        if (raton) linea.objetivo = cercaDelRaton(medida.lineas[i])
        linea.punta += (linea.objetivo - linea.punta) * (1 - Math.exp(-dt / (SIGUE + i * CASCADA)))
        linea.paso.push([ahora, linea.punta])
        while (linea.paso.length > 2 && linea.paso[1][0] < ahora - CHICLE) linea.paso.shift()
        if (Math.abs(linea.objetivo - linea.punta) > 0.5 || Math.abs(colaDe(linea, ahora) - linea.punta) > 0.5) quietas = false
      })
      pintar(ahora)
      if (quietas) {
        andando = false
        if (!raton) {
          estado = 'hecha'
          pintar(0)
        }
        return
      }
      requestAnimationFrame(cuadro)
    }
    requestAnimationFrame(cuadro)
  }

  function alMoverElRaton({ pointerType, clientX, clientY }) {
    if (pointerType !== 'mouse' || !medida || (estado !== 'hecha' && estado !== 'sigue')) return
    const r = escena.getBoundingClientRect()
    raton = [clientX - r.left, clientY - r.top]
    if (estado === 'hecha') {
      // Salen de la V, como si llegaran del riel.
      const ahora = performance.now()
      siguiendo = medida.lineas.map((linea) => ({ punta: linea.hastaLaPalabra, objetivo: linea.hastaLaPalabra, paso: [[ahora, linea.hastaLaPalabra]] }))
      estado = 'sigue'
    }
    seguir()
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
    caja.addEventListener('pointermove', alMoverElRaton)
    caja.addEventListener('pointerleave', () => {
      raton = null
      if (estado === 'sigue') seguir()
    })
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
