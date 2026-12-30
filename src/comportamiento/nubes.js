/**
 * Las nubes y el mar: la trama del logotipo, viva.
 *
 * Este archivo es solo la mitad de la página. El dibujo —el shader, WebGL, el
 * bucle de fotogramas— vive en un Web Worker (`nubes-lienzo.js`) con un
 * OffscreenCanvas, así que el hilo principal nunca espera a la GPU. Aquí solo
 * se mide, se leen los colores y se avisa de lo que cambia.
 *
 * Cada `canvas.nubes` dice qué mira con `data-vista`: `cielo` (las nubes),
 * `mar` (el agua bajo ellas) o `atardecer` (el sol que se pone en el mar, en
 * /nosotros). El cielo dice además desde dónde se mira la nube, con
 * `data-perspectiva`: la cámara de su página en lib/volutus.js (`aire` si no
 * lo dice). El color lo toma de `--nubes-luz`, `--nubes-sombra`,
 * `--nubes-alfa` y, en el mar, `--nubes-borde`, que el CSS resuelve según la
 * zona. Tienen que ser hex: aquí se leen tal cual. El atardecer lleva su
 * paleta en su shader (lib/atardecer.js). El lado de la celda de la trama, en
 * px CSS, lo da `--nubes-celda` (ver `rejilla`).
 *
 * En la portada el cielo queda fijo detrás de la página hasta que lo tapa la
 * sección que dice `data-recorrido`, y al bajar hacia ella la cámara baja con
 * el scroll (ver `recorrer`). En /nosotros el atardecer queda fijo detrás de
 * su sección y el sol se pone con el scroll hasta la mitad (ver `ponerSol`).
 *
 * El cielo escucha al cursor, o al dedo: le cuenta al pintor por dónde pasa
 * sobre su sección, y el pintor lo vuelve viento. El que dice `data-calma` (la
 * portada) no: su aire no se simula. Lo mismo con lo que la página haga pasar
 * por la nube —los patos de la 404—, que lo avisa con un evento `soplo` en el
 * lienzo. Y el juego de la 404 cambia la forma de la nube con un evento
 * `forma`, que aquí solo se reenvía al pintor (ver patos.js).
 * Cuando un lienzo ya pinta, recibe la clase y el evento `vivo`: el juego de
 * /patos lo espera para empezar.
 *
 * Y el mar tiene un pato. Sale a nadar en cuanto el mar asoma —lo pinta y lo
 * mueve el pintor, con la física del agua— y es un enlace a /patos, que aquí
 * sigue al pato que se ve.
 *
 * Qué NO hace, a propósito:
 *
 *   - Nada antes del LCP. Arranca después de `load`, cuando el navegador está
 *     ocioso, y el lienzo aparece con un fundido cuando ya tiene fotograma.
 *   - Nada que no vaya a verse. Cada lienzo se monta cuando está a una pantalla
 *     de asomar, y el pintor nace con el primero: si nadie baja hasta el pie,
 *     el mar no se compila, y en un artículo el pintor ni se descarga.
 *   - Nada en vivo sin GPU de verdad. Si el pintor dibuja por software, o con
 *     una GPU igual de lenta, deja la escena quieta, como con movimiento
 *     reducido (`software`, ver `conectar` en nubes-lienzo.js). Sin WebGL, sin
 *     OffscreenCanvas o sin pintor, el lienzo queda transparente y se deja de
 *     escucharlo (`sin-gl`). En todos esos casos, si la escena está grabada,
 *     encima va su video (ver `grabado`), y la página sigue entera. También si
 *     el pintor se queda callado (`vigilar`).
 *   - Nada que trabe la página. Cada escena tiene un presupuesto: si un
 *     fotograma suyo pasa de 11 ms (un teléfono), el pintor deja de calcularla.
 *     La grabada la pinta desde su campo grabado, un video que esta página le
 *     pasa cuadro a cuadro (`grabarCampo`); las demás quedan quietas
 *     (`PRESUPUESTO` en nubes-lienzo.js).
 *   - Nada fuera de pantalla. Se para al salir del viewport, al quedar tapado
 *     (la nube fija de la portada) y con la pestaña oculta.
 *   - Nada interactivo con movimiento reducido. Pinta un solo fotograma,
 *     quieto, el cursor no lo mueve y el pato no sale; donde la escena está
 *     grabada, encima va su video.
 */

import { CAMPOS, campoPara } from '../lib/campos.js'
import { quieto } from '../lib/movimiento.js'
import { arrastrar } from '../lib/resorte.js'

// Tope de densidad de píxeles del mar: por encima de 1.5 sus puntos no se ven
// mejor y el costo sigue creciendo.
const DPR_MAXIMO = 1.5

// Dónde va el horizonte del atardecer, en altos del telón: el `HORIZONTE` de
// lib/atardecer.js, que no se importa aquí para no traer sus shaders.
const HORIZONTE = 0.62

// La rejilla del cielo: el lado del punto en px CSS (`lado`, de
// `--nubes-celda`), cuántos px del lienzo mide (`celda`) y cuántos px del
// lienzo hay por px CSS (`densidad`). El lienzo se pinta a la densidad real de
// la pantalla, hasta 3, un píxel del lienzo por píxel del aparato: a 1.5, el
// teléfono lo estiraba y la trama se veía borrosa. La celda es un número
// entero de esos píxeles, así que el punto mide `lado` px CSS, redondeado al
// píxel del aparato, y nunca menos de 3: con 2, en una pantalla común, cada
// punto llenaba su celda sin hueco y la trama desaparecía. Los patos de la
// 404 (patos.js) caen en la misma rejilla.
export function rejilla(lienzo) {
  const lado = parseFloat(getComputedStyle(lienzo).getPropertyValue('--nubes-celda'))
  const densidad = Math.min(devicePixelRatio, 3)
  return { lado, celda: Math.max(3, Math.round(lado * densidad)), densidad }
}

// Cuánto se espera a que una escena a la vista pinte antes de mostrar su
// respaldo: más de lo que tarda en enlazar (`PLAZO` en nubes-lienzo.js).
const ESPERA = 4000

// El enlace de cada pato del mar, por lienzo.
const patos = new Map()

// El video del campo grabado de cada lienzo que lo pinta (ver `grabarCampo`),
// y la cámara y la densidad de cada lienzo, que lo eligen (`medir`).
const campos = new Map()
const densidades = new Map()

const rgb = (hex) => {
  const n = parseInt(hex.trim().slice(1), 16)
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

// Una sola vez, cuando el lienzo asoma a medias: así se ve lo que pasa.
function alAsomar(lienzo, hacer) {
  const asomo = new IntersectionObserver(
    ([entrada]) => {
      if (!entrada.isIntersecting) return
      asomo.disconnect()
      hacer()
    },
    { threshold: 0.5 },
  )
  asomo.observe(lienzo)
  return asomo
}

// Monta un lienzo en el pintor y devuelve con qué soltarlo: si el pintor no lo
// va a pintar (`sin-gl`), se dejan de escuchar el cursor, su tamaño y su
// visibilidad, y nadie le vuelve a escribir.
function montar(pintor, lienzo, id) {
  const mar = lienzo.dataset.vista === 'mar'
  const atardecer = lienzo.dataset.vista === 'atardecer'
  // La sección que tapa la nube fija de la portada.
  const tapa = lienzo.dataset.recorrido && document.querySelector(lienzo.dataset.recorrido)
  // Un cielo en calma no escucha al cursor, y el pintor no le arma el aire.
  const calma = 'calma' in lienzo.dataset
  const control = new AbortController()
  const { signal } = control
  const observadores = []
  let visible = false
  // Píxeles del pintor por píxel CSS (ver `medir`).
  let escala = 1

  // El cielo va con su `rejilla`, y el mar y el atardecer, a la densidad de
  // siempre.
  function medir() {
    const dpr = Math.min(devicePixelRatio, DPR_MAXIMO)
    let { lado, celda, densidad } = rejilla(lienzo)
    if (mar || atardecer) {
      celda = Math.round(lado * dpr)
      densidad = dpr
    }
    escala = densidad
    const ancho = Math.round(lienzo.clientWidth * densidad)
    const alto = Math.round(lienzo.clientHeight * densidad)
    pintor.postMessage({ tipo: 'medir', id, ancho, alto, celda, lado, densidad })
    // La cámara y la densidad del lienzo dicen qué campo grabado se ve como él
    // (lib/campos.js): al girar el teléfono, la nube cambia de cámara.
    const camara = mar ? 'mar' : ancho > alto ? 'apaisado' : 'vertical'
    densidades.set(id, { camara, filas: Math.max(alto, ancho / CAMPOS[camara].proporcion) / celda })
    if (campos.has(id)) elegirCampo(pintor, id)
  }

  // `--nubes-borde` es del mar: la nube no tiene borde.
  function colorear() {
    const estilo = getComputedStyle(lienzo)
    const valor = (nombre) => estilo.getPropertyValue(nombre)
    pintor.postMessage({
      tipo: 'colores',
      id,
      luz: rgb(valor('--nubes-luz')),
      sombra: rgb(valor('--nubes-sombra')),
      borde: valor('--nubes-borde') && rgb(valor('--nubes-borde')),
      alfa: parseFloat(valor('--nubes-alfa')),
    })
  }

  // /nosotros: el sol baja del día mientras pasan los socios y toca el mar
  // cuando lo que dice `data-ocaso` (la pausa tras el último) llega arriba,
  // con la escena sola. Después, mientras la sección siguiente empieza a
  // subir, se pone hasta la mitad, y ahí se queda: no baja mientras la escena
  // se recorta en la lámina que queda sobre su título (`recortar`), ni cuando
  // la lámina se va con el texto. Al volver, sale con la escena mientras deja
  // de recortarse: si esperara a que quede sola, subiría cuando el scroll ya
  // frena y llegaría tarde. Aquí solo se mide cuánto pasó, de 0 a 2 (ver
  // `sol` en lib/atardecer.js); el pintor lo lleva tras el scroll con su
  // resorte. Con movimiento reducido el sol no se mueve, tocando el mar; el
  // recorte sí, porque va con el scroll, como la sección que sube.
  function ponerSol() {
    const seccion = lienzo.closest('section')
    const pausa = seccion.querySelector(lienzo.dataset.ocaso)
    const hoja = seccion.nextElementSibling
    const entre = (valor) => Math.min(1, Math.max(0, valor))
    let antes = 0
    let subiendo = false
    const enviar = () => {
      const arriba = seccion.getBoundingClientRect().top
      const bajado = -arriba
      const sola = pausa.getBoundingClientRect().top - arriba
      const desde = sola + 0.3 * innerHeight
      const toca = hoja.getBoundingClientRect().top - arriba
      const lamina = entre((bajado - desde) / (toca - desde))
      if (bajado !== antes) [subiendo, antes] = [bajado < antes, bajado]
      const puesta = subiendo ? lamina : entre((bajado - sola) / (desde - sola))
      pintor.postMessage({ tipo: 'ocaso', id, sol: quieto() ? 1 : bajado < sola ? entre(bajado / sola) : 1 + puesta })
      // La lámina es 55 % cielo y 45 % mar, como la parvada
      // (`--cielo-de-la-lamina` en Nosotros.css).
      recortar(hoja, hoja.querySelector('.lamina'), lamina, (alto, lugar) => HORIZONTE * alto - 0.55 * lugar.height)
    }
    addEventListener('scroll', enviar, { passive: true, signal })
    addEventListener('resize', enviar, { signal })
    enviar()
  }

  // La portada: la nube no se tapa, cae en la vitrina de la primera obra de
  // Proyectos, la sección que sigue al viaje (Inicio.jsx), y el producto sube
  // sobre ella. Se recorta en el último 70 % de pantalla antes de que la
  // sección toque arriba, y se queda con la franja del medio del cielo. Si la
  // vitrina queda más arriba que el medio (en el teléfono y la tablet), con
  // la franja de su propia altura: así el telón nunca sube, y su borde de
  // abajo no deja una raya del fondo bajo la vitrina mientras llega.
  function recortarPortada() {
    const hueco = tapa.querySelector('.obra-con-vitrina .vitrina')
    if (!hueco) return
    const franja = (alto, lugar) => Math.min((alto - lugar.height) / 2, lugar.top - tapa.getBoundingClientRect().top)
    const tramo = () => 0.7 * innerHeight
    const delScroll = () => Math.min(1, Math.max(0, 1 - tapa.getBoundingClientRect().top / tramo()))
    // El recorte sigue al scroll con un resorte, como un imán: cuando el
    // encaje se detiene, la nube todavía cae y se asienta en la vitrina un
    // poco después, sin frenazo.
    let iman = { x: delScroll(), v: 0 }
    let meta = iman.x
    let cuando
    let pendiente = null
    const asentar = (ahora) => {
      const dt = Math.min((ahora - (cuando ?? ahora)) / 1000, 0.1)
      cuando = ahora
      iman = arrastrar(iman, meta, dt, 0.35)
      if (Math.abs(iman.x - meta) < 1e-4 && Math.abs(iman.v) < 1e-3) {
        iman = { x: meta, v: 0 }
        cuando = undefined
        pendiente = null
      } else pendiente = requestAnimationFrame(asentar)
      // Lo que el imán cree que le falta a la sección para tocar arriba: el
      // tope de lo que la franja la alcanza (ver `recortar`).
      recortar(tapa, hueco, iman.x, franja, { tope: (1 - iman.x) * tramo(), ligado: true })
      // El producto sube con ella (ver «la llegada» en Proyectos.css).
      hueco.style.setProperty('--asiento', iman.x.toFixed(4))
    }
    const enviar = () => {
      meta = delScroll()
      pendiente ??= requestAnimationFrame(asentar)
    }
    addEventListener('scroll', enviar, { passive: true, signal })
    addEventListener('resize', enviar, { signal })
    // La vitrina también cambia de medida sin que cambie la ventana: cuando
    // aparece o se va una barra de scroll, el ancho cambia unos 15 px, y en
    // 16:9 la vitrina crece o se achica unos 8. Con el recorte de antes,
    // debajo de la nube quedaba una franja del fondo.
    const observador = new ResizeObserver(enviar)
    observador.observe(hueco)
    signal.addEventListener('abort', () => observador.disconnect())
    enviar()
  }

  // La lámina: el telón se recorta a una franja del alto del hueco que la
  // espera en la sección siguiente (`hueco`), que empieza en `franja(alto,
  // lugar)` px de su borde de arriba, y sube hasta él. Con `k` en 1 la sección
  // toca arriba y la franja está en el hueco, con su ancho y su radio: desde
  // ahí el telón se suelta y se va con ella. Sin escalar, para que los puntos
  // sigan nítidos.
  //
  // `falta` es lo que le queda a la sección para tocar arriba mientras el telón
  // sigue pegado, y vale cero en cuanto se suelta. Si el scroll se detiene
  // unos px antes del encaje, el hueco queda esos px más abajo de donde lo
  // espera la franja, y bajo la nube asomaba una raya del fondo blanco. La
  // franja lo alcanza en el último décimo de `k`, por una curva sin golpe:
  // antes, la caída es la misma. Nunca más que `tope`, lo que el resorte cree
  // que falta: al subir, el resorte va detrás del scroll, y sin tope la nube
  // perseguía a la caja hacia abajo y volvía de golpe.
  //
  // Con `ligado`, el borde de abajo de la franja va pegado al del hueco donde
  // está, no donde va a quedar: lo que llega debajo del hueco (el texto de la
  // obra, en la portada) empuja a la nube desde que asoma, y entre los dos no
  // queda fondo a la vista. Hasta que `k` llega a 1 va más abajo que el
  // hueco, tapado por lo que llega, nunca más arriba. Al subir, el hueco baja
  // más rápido de lo que esto alcanza a medirlo, y en el fotograma que llega
  // tarde asomaba el fondo: la franja baja de más lo que el hueco bajó desde
  // la vez anterior (`ventaja`), que queda tapado.
  let recorte
  let corrido = 0
  let abajoAntes
  function recortar(hoja, hueco, k, franjaDe, { tope = 0, ligado = false } = {}) {
    const telon = lienzo.parentElement
    const caja = telon.getBoundingClientRect()
    const lugar = hueco.getBoundingClientRect()
    const alto = telon.offsetHeight
    const arriba = hoja.getBoundingClientRect().top
    // Dónde estaría el telón sin correrlo.
    const sinCorrer = caja.top - corrido
    const falta = Math.min(tope, Math.max(0, Math.round(arriba - sinCorrer)))
    const medida = `${k} ${caja.width} ${alto} ${lugar.left} ${lugar.width} ${lugar.height} ${falta} ${ligado && lugar.top}`
    if (medida === recorte) return
    recorte = medida
    const ventaja = Math.min(Math.max(0, lugar.bottom - (abajoAntes ?? lugar.bottom)), alto / 4)
    abajoAntes = lugar.bottom
    telon.classList.toggle('recortado', k > 0)
    if (!k) {
      corrido = 0
      telon.style.transform = telon.style.clipPath = ''
      return
    }
    const destino = lugar.top - arriba
    const franja = Math.round(franjaDe(alto, lugar))
    // Las cuatro esquinas del hueco, que pueden no ser iguales.
    const estilo = getComputedStyle(hueco)
    const radios = ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'].map(
      (esquina) => `${parseFloat(estilo[`border${esquina}Radius`]) * k}px`,
    )
    const final = Math.max(0, (k - 0.9) / 0.1)
    const exacto = (destino - franja) * k + falta * final * final * (3 - 2 * final)
    corrido = Math.round(exacto)
    // Lo que el redondeo corrió el telón lo devuelve la franja: calza con el
    // hueco al medio px, sin una raya de fondo abajo.
    const resto = exacto - corrido
    const abajo = ligado
      ? Math.max(0, sinCorrer + corrido + alto - lugar.bottom - ventaja)
      : alto - franja - lugar.height - resto
    const lados = [franja + resto, caja.right - lugar.right, abajo, lugar.left - caja.left]
    telon.style.transform = `translateY(${corrido}px)`
    telon.style.clipPath = `inset(${lados.map((lado) => `${lado * k}px`).join(' ')} round ${radios.join(' ')})`
  }

  // Un pintor puede quedarse callado sin dar un error: el navegador no devuelve
  // un contexto perdido, o la GPU no responde. En un iPhone la nube y el mar
  // quedaban en blanco, sin su grabación. Si la escena lleva `ESPERA` ms a la
  // vista sin pintar, va su respaldo; si después pinta, se quita (`contratar`).
  let espera
  function vigilar(activa) {
    clearTimeout(espera)
    if (activa) espera = setTimeout(() => lienzo.classList.contains('vivo') || respaldar(lienzo), ESPERA)
  }
  signal.addEventListener('abort', () => clearTimeout(espera))
  lienzo.addEventListener('perdida', () => activar(), { signal })

  // El video del campo grabado se reproduce solo mientras la escena se pinta.
  function activar() {
    const activa = visible && !document.hidden
    vigilar(activa)
    pintor.postMessage({ tipo: 'activa', id, valor: activa })
    reproducir(campos.get(id), activa && !quieto())
  }

  // El pintor lleva un solo trazo de viento, y no solo lo sopla el cursor: un
  // pato de la 404 que cae también, con un evento `soplo` en el lienzo. Mientras
  // cae, el viento es suyo y el cursor calla; si no, el pintor uniría los
  // puntos de los dos en una ráfaga de uno al otro. Al cambiar de dueño se
  // corta el trazo y se calla 50 ms, lo que tarda el pintor (a 30 fps) en
  // llevarse lo que quedaba del anterior.
  let ajeno = false
  let callado = 0

  function ceder(aAjeno) {
    ajeno = aAjeno
    callado = performance.now() + 50
    pintor.postMessage({ tipo: 'cursor', id, fuera: true })
  }

  // Un punto del cursor, en coordenadas de la ventana: el pintor lo quiere en
  // píxeles de su lienzo.
  function apuntar(x, y) {
    if (!visible || quieto() || performance.now() < callado) return
    const caja = lienzo.getBoundingClientRect()
    pintor.postMessage({ tipo: 'cursor', id, x: (x - caja.left) * escala, y: (y - caja.top) * escala })
  }

  // Ratón y lápiz por `pointermove`; el dedo por `touchmove`, que sigue
  // llegando mientras la página se desplaza (`pointermove` se cancela en
  // cuanto empieza el scroll). Nada impide desplazar. Como mucho un aviso por
  // fotograma, y la caja del lienzo se lee en ese fotograma, no en cada evento.
  // Se escucha en su sección, no en el lienzo, que no recibe el puntero.
  function seguirCursor() {
    const zona = lienzo.closest('section')
    let cursor = null
    const apuntarCursor = () => {
      if (cursor && !ajeno) apuntar(cursor.x, cursor.y)
      cursor = null
    }
    const seguir = ({ clientX, clientY }) => {
      if (!cursor) requestAnimationFrame(apuntarCursor)
      cursor = { x: clientX, y: clientY }
    }
    // Al soltar se descarta el punto que esperaba su fotograma: llegaría
    // después del aviso y el pintor lo uniría con el primero del gesto
    // siguiente, en una ráfaga de uno al otro.
    const soltar = () => {
      cursor = null
      if (!ajeno) pintor.postMessage({ tipo: 'cursor', id, fuera: true })
    }
    const pasivo = { passive: true, signal }
    zona.addEventListener('pointermove', (evento) => evento.pointerType !== 'touch' && seguir(evento), pasivo)
    zona.addEventListener('touchmove', (evento) => seguir(evento.touches[0]), pasivo)
    zona.addEventListener('pointerleave', soltar, { signal })
    zona.addEventListener('touchend', soltar, pasivo)
  }

  // La portada: mientras se baja hasta el último servicio, cuando a Proyectos
  // le falta una pantalla para tocar arriba, la cámara baja con el scroll, y
  // ahí se queda, también en Proyectos. Aquí solo se mide cuánto se bajó, de 0
  // a 1. La cámara la pone el pintor, que la lleva tras el scroll como un
  // cuerpo con masa, sin frenazos (`bajar` en lib/volutus.js y `arrastrar` en
  // lib/resorte.js).
  // El navegador da como mucho un `scroll` por fotograma. Con movimiento
  // reducido se queda en la portada.
  function recorrer() {
    if (quieto()) return
    const enviar = () => {
      const t = scrollY / (tapa.offsetTop - innerHeight)
      pintor.postMessage({ tipo: 'bajada', id, t: Math.min(1, Math.max(0, t)) })
    }
    addEventListener('scroll', enviar, { passive: true, signal })
    enviar()
  }

  // La bienvenida del home (Bienvenida.css): la cámara empieza mirando el
  // cielo, con la cabeza levantada, y la baja hacia la nube cuando el
  // logotipo parte a la barra (`bienvenida-mira`, bienvenida.js). Cuánto y con
  // qué resorte lo dice el CSS. Si ya la bajó, no se levanta.
  function mirarDesdeArriba() {
    const bienvenida = document.querySelector('.bienvenida')
    if (quieto() || !bienvenida || 'mira' in bienvenida.dataset) return
    const estilo = getComputedStyle(document.documentElement)
    const valor = (nombre) => parseFloat(estilo.getPropertyValue(nombre))
    const mirar = (grados) =>
      pintor.postMessage({
        tipo: 'mirada',
        id,
        grados,
        arrastre: valor('--bv-arrastre'),
        amortiguacion: valor('--bv-amortiguacion'),
      })
    mirar(valor('--bv-mirada'))
    document.addEventListener('bienvenida-mira', () => mirar(0), { once: true, signal })
  }

  // La barra lee qué tan clara pinta la nube bajo sus letras (barra.js): le
  // pasa al pintor su franja, de px de la pantalla a px del lienzo, y el
  // pintor responde (`linea`). Se pide de nuevo al montar: la barra la avisó
  // antes de que hubiera lienzo.
  function prestarLinea() {
    document.addEventListener(
      'barra-linea',
      ({ detail: { x, y, ancho, alto, columna } }) => {
        const caja = lienzo.getBoundingClientRect()
        const px = (n) => n * escala
        pintor.postMessage({
          tipo: 'linea',
          id,
          x: px(x - caja.left),
          y: px(y - caja.top),
          ancho: px(ancho),
          alto: px(alto),
          columna: px(columna),
          densidad: escala,
        })
      },
      { signal },
    )
    document.dispatchEvent(new Event('nube-lista'))
  }

  const offscreen = lienzo.transferControlToOffscreen()
  const { perspectiva } = lienzo.dataset
  // `juego`: los cúmulos del juego de la 404 solo se compilan donde se juega.
  const juego = 'juego' in lienzo.dataset
  // `campo`: tiene grabación y esta página puede pasarle su campo grabado (ver
  // `grabarCampo`).
  const campo = Boolean(grabacion(lienzo)) && 'requestVideoFrameCallback' in HTMLVideoElement.prototype
  pintor.postMessage({ tipo: 'montar', id, lienzo: offscreen, mar, atardecer, perspectiva, juego, calma, campo }, [offscreen])
  if (!atardecer) colorear()
  medir()
  if (mar) {
    // El pato sale a flote cuando el mar asoma: así se le ve salir.
    observadores.push(
      alAsomar(lienzo, () => {
        if (!quieto()) soltarPato(pintor, lienzo, id)
      }),
    )
  } else {
    if (!calma) seguirCursor()
    if (tapa) {
      recorrer()
      mirarDesdeArriba()
      prestarLinea()
      recortarPortada()
    }
    if (atardecer) ponerSol()
    lienzo.addEventListener(
      'soplo',
      ({ detail: { x, y, fuera } }) => {
        if (fuera) {
          if (ajeno) ceder(false)
          return
        }
        if (!ajeno) ceder(true)
        apuntar(x, y)
      },
      { signal },
    )
    lienzo.addEventListener('forma', ({ detail }) => pintor.postMessage({ tipo: 'forma', id, ...detail }), { signal })
  }

  const tamano = new ResizeObserver(medir)
  tamano.observe(lienzo)
  // Se pinta mientras se ve. La nube pegada de la portada está siempre en
  // pantalla: lo que dice si se ve son las secciones que la dejan ver, de la
  // suya a la anterior a la que la tapa, con una pantalla de margen arriba para
  // el borde fundido de esa (Portada.css).
  const vistas = new Set()
  const enPantalla = new IntersectionObserver(
    (entradas) => {
      for (const { target, isIntersecting } of entradas) {
        if (isIntersecting) vistas.add(target)
        else vistas.delete(target)
      }
      visible = vistas.size > 0
      activar()
    },
    tapa ? { rootMargin: '100% 0px 0px 0px' } : {},
  )
  for (const visto of tapa ? dejanVer(lienzo.parentElement.nextElementSibling, tapa) : [lienzo]) enPantalla.observe(visto)
  observadores.push(tamano, enPantalla)
  document.addEventListener('visibilitychange', activar, { signal })
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', activar, { signal })

  return () => {
    control.abort()
    observadores.forEach((observador) => observador.disconnect())
  }
}

// Las secciones desde `desde` hasta la anterior a `tapa`.
function dejanVer(desde, tapa) {
  const secciones = []
  for (let seccion = desde; seccion && seccion !== tapa; seccion = seccion.nextElementSibling) secciones.push(seccion)
  return secciones
}

// El pato del mar es del pintor, que lo hace nadar y salir a flote; aquí va su
// enlace a /patos, que llega oculto y lo sigue (`seguirPato`).
function soltarPato(pintor, lienzo, id) {
  const enlace = document.createElement('a')
  enlace.className = 'pato-del-mar'
  enlace.href = '/patos'
  enlace.setAttribute('aria-label', 'Seguir al pato')
  enlace.hidden = true
  lienzo.after(enlace)
  patos.set(id, enlace)
  pintor.postMessage({ tipo: 'pato', id })
}

// El pintor avisa dónde pintó al pato, en px de su lienzo, y si ya salió a
// flote: solo entonces se puede seguir.
function seguirPato(enlace, { x, y, visible }) {
  const dpr = Math.min(devicePixelRatio, DPR_MAXIMO)
  enlace.style.transform = `translate(${x / dpr}px, ${y / dpr}px)`
  if (enlace.hidden === visible) enlace.hidden = !visible
}

// Donde el pintor no puede mover una escena —sin GPU, o ni grabada cabe en su
// presupuesto— y con movimiento reducido, encima va la misma escena grabada:
// un video en bucle, que decodificar cuesta mucho menos que pintarla y no
// responde al cursor. Hay del mar y de la nube de la portada; los cielos con
// otra cámara quedan quietos, o transparentes sin WebGL. El video se pide
// recién aquí: con GPU y sin movimiento reducido no se descarga, y con ahorro
// de datos tampoco. El navegador lo pausa fuera de pantalla. Ojo: su primer
// fotograma cuenta para el LCP, así que tiene que llegar pronto. Safari lo
// pide por partes: lo sirve el Worker (`porPartes`, worker/index.js).
const GRABADOS = { mar: '/grabados/mar-sin-gpu.mp4', cielo: '/grabados/nube-sin-gpu.mp4' }
const grabados = new Map()

// El video de un lienzo, si tiene y se puede pedir.
const grabacion = (lienzo) =>
  !lienzo.dataset.perspectiva && !navigator.connection?.saveData && GRABADOS[lienzo.dataset.vista]

function grabado(lienzo) {
  const src = grabacion(lienzo)
  if (!src || grabados.has(lienzo)) return
  const video = document.createElement('video')
  video.className = 'nubes grabado'
  video.src = src
  video.muted = video.loop = video.autoplay = video.playsInline = true
  video.setAttribute('aria-hidden', 'true')
  video.addEventListener('playing', () => video.classList.add('vivo'), { once: true })
  grabados.set(lienzo, video)
  lienzo.after(video)
}

function quitarGrabado(lienzo) {
  grabados.get(lienzo)?.remove()
  grabados.delete(lienzo)
}

// Lo que se ve de una escena que no se pinta: su grabación o, en el atardecer,
// que no tiene, su foto, que pone el CSS (`sin-pintar` en Nosotros.css).
function respaldar(lienzo) {
  lienzo.parentElement.classList.add('sin-pintar')
  grabado(lienzo)
}

// La escena que en vivo no cabe en su presupuesto pasa a su campo grabado
// (`lenta`, ver `aliviar` en nubes-lienzo.js): un video gris con el tono y la
// cobertura de cada celda, que el pintor vuelve puntos a la medida de esta
// pantalla (lib/campos.js). Aquí solo se reproduce y se le pasa cada cuadro.
// Va en la página, de 1 px y transparente: iOS no reproduce un video oculto,
// y así no compite por el LCP. Si no se puede reproducir, la escena queda
// quieta con su grabación (`sin-campo`).
function grabarCampo(pintor, lienzo, id) {
  const video = document.createElement('video')
  video.className = 'campo-grabado'
  video.muted = video.loop = video.autoplay = video.playsInline = true
  video.setAttribute('aria-hidden', 'true')
  const enviar = () => {
    if (campos.get(id) !== video) return
    createImageBitmap(video).then(
      (cuadro) => (campos.get(id) === video ? pintor.postMessage({ tipo: 'campo', id, cuadro }, [cuadro]) : cuadro.close()),
      () => {},
    )
    video.requestVideoFrameCallback(enviar)
  }
  video.requestVideoFrameCallback(enviar)
  video.addEventListener('error', () => pintor.postMessage({ tipo: 'sin-campo', id }), { once: true })
  campos.set(id, video)
  lienzo.after(video)
  elegirCampo(pintor, id)
}

// El campo de la cámara y la densidad del lienzo. Si ninguno se ve como él,
// la escena queda quieta con su grabación (`sin-campo`). La rapidez la dice el
// pintor (`rapidez`).
function elegirCampo(pintor, id) {
  const { camara, filas } = densidades.get(id)
  const src = campoPara(camara, filas)
  const video = campos.get(id)
  if (!src) pintor.postMessage({ tipo: 'sin-campo', id })
  else if (video.getAttribute('src') !== src) video.src = src
}

function quitarCampo(id) {
  campos.get(id)?.remove()
  campos.delete(id)
}

const reproducir = (video, si) => video && (si ? video.play().catch(() => {}) : video.pause())

export default function initNubes() {
  const lienzos = [...document.querySelectorAll('canvas.nubes')]
  if (!lienzos.length) return

  let pintor = null
  // Sin OffscreenCanvas no hay pintor, y sin WebGL (`sin-gpu`) no vale la pena
  // montar otro lienzo: los que asoman van directo a su grabación.
  let sinPintor = !('transferControlToOffscreen' in HTMLCanvasElement.prototype)
  // Los lienzos que faltan por montar, con qué se suelta cada uno montado y los
  // que el pintor deja quietos por software.
  const pendientes = new Set(lienzos)
  const montados = new Map()
  const porSoftware = new Set()

  // Cada lienzo se monta cuando está a una pantalla de asomar.
  const cerca = new IntersectionObserver(
    (entradas) => {
      for (const { target, isIntersecting } of entradas) {
        if (!isIntersecting) continue
        cerca.unobserve(target)
        pendientes.delete(target)
        if (sinPintor) {
          respaldar(target)
          continue
        }
        pintor ??= contratar()
        const id = lienzos.indexOf(target)
        montados.set(id, montar(pintor, target, id))
        if (quieto()) grabado(target)
      }
    },
    { rootMargin: '100% 0px' },
  )

  // Si el movimiento reducido cambia con la página abierta, la grabación va y
  // viene en los lienzos que el pintor mueve en vivo; donde pinta por software
  // se queda.
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => {
    for (const id of montados.keys()) {
      if (quieto()) grabado(lienzos[id])
      else if (!porSoftware.has(id)) quitarGrabado(lienzos[id])
    }
  })

  // Un lienzo que el pintor no va a pintar se suelta y queda su grabación. Si es
  // por el equipo (`sin-gpu`), los que faltan tampoco se montan; sin nada que
  // pintar, el pintor termina.
  function soltar(id, motivo) {
    montados.get(id)?.()
    montados.delete(id)
    patos.get(id)?.remove()
    patos.delete(id)
    quitarCampo(id)
    respaldar(lienzos[id])
    if (motivo === 'sin-gpu') sinPintor = true
    if (pintor && !montados.size && (sinPintor || !pendientes.size)) {
      pintor.terminate()
      pintor = null
    }
  }

  function contratar() {
    const nuevo = new Worker(new URL('./nubes-lienzo.js', import.meta.url), { type: 'module' })
    let hablo = false
    nuevo.onmessage = ({ data }) => {
      hablo = true
      if (data.tipo === 'linea') return document.dispatchEvent(new CustomEvent('nube-linea', { detail: data.luz }))
      // Si el cielo de la portada deja de pintar, la barra ya no sabe qué nube
      // tiene detrás: lo que se ve es la grabación, o nada.
      if (['software', 'sin-gl', 'perdida'].includes(data.tipo) && lienzos[data.id]?.dataset.recorrido) {
        document.dispatchEvent(new CustomEvent('nube-linea', { detail: null }))
      }
      if (data.tipo === 'sin-gl') return soltar(data.id, data.motivo)
      if (data.tipo === 'software') {
        porSoftware.add(data.id)
        quitarCampo(data.id)
        return grabado(lienzos[data.id])
      }
      if (data.tipo === 'lenta') return grabarCampo(nuevo, lienzos[data.id], data.id)
      if (data.tipo === 'rapidez') {
        const video = campos.get(data.id)
        if (video) video.defaultPlaybackRate = video.playbackRate = data.valor
        return
      }
      if (data.tipo === 'pato') {
        const enlace = patos.get(data.id)
        return enlace && seguirPato(enlace, data)
      }
      if (data.tipo === 'arriba') return document.documentElement.style.setProperty('--fondo-de-arriba', data.color)
      const lienzo = lienzos[data.id]
      lienzo.classList.toggle('vivo', data.tipo === 'vivo')
      if (data.tipo === 'vivo') {
        lienzo.parentElement.classList.remove('sin-pintar')
        if (!quieto() && !porSoftware.has(data.id)) quitarGrabado(lienzo)
      }
      lienzo.dispatchEvent(new Event(data.tipo))
    }
    // Si el pintor no llega a cargar (la red, una extensión que lo bloquea), no
    // hay quién pinte: los lienzos quedan como sin GPU.
    nuevo.onerror = () => {
      if (hablo) return
      ;[...montados.keys()].forEach((id) => soltar(id, 'sin-gpu'))
    }
    const avisarQuieto = () => nuevo.postMessage({ tipo: 'quieto', valor: quieto() })
    avisarQuieto()
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', avisarQuieto)
    return nuevo
  }

  const empezar = () => lienzos.forEach((lienzo) => cerca.observe(lienzo))
  const ocioso = window.requestIdleCallback ?? ((f) => setTimeout(f, 1))
  if (document.readyState === 'complete') ocioso(empezar)
  else addEventListener('load', () => ocioso(empezar), { once: true })
}
