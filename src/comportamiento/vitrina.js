/**
 * Las tarjetas de Proyectos y su cuadro completo.
 *
 * Tocar una tarjeta abre su detalle (`dialog`): la tarjeta crece hasta él con
 * una View Transition y, al cerrar, vuelve a su lugar. Donde no la hay
 * (Safari antes de la 18), el cuadro entra con su animación de CSS
 * (Proyectos.css); con movimiento reducido, sin animar.
 *
 * Los videos corren solo mientras se miran: en la tarjeta, con el ratón o el
 * foco encima, y en el detalle, mientras está abierto; nunca con movimiento
 * reducido. Hasta entonces se ve su primer cuadro, la imagen de abajo, y nada
 * se descarga (`preload="none"`). El video se muestra cuando ya corre, así
 * que el cambio no se nota; si el navegador no lo deja, sigue la imagen.
 */
import { quieto } from '../lib/movimiento.js'

function correr(video) {
  if (video && !quieto()) video.play().catch(() => {})
}

// La tarjeta y su cuadro comparten el nombre de la transición, uno antes del
// cambio y el otro después: el navegador anima de una caja a la otra.
function crecer(desde, hasta, cambio) {
  if (!document.startViewTransition || quieto()) return cambio()
  desde.style.viewTransitionName = 'obra'
  const transicion = document.startViewTransition(() => {
    desde.style.viewTransitionName = ''
    hasta.style.viewTransitionName = 'obra'
    cambio()
  })
  transicion.finished.finally(() => {
    hasta.style.viewTransitionName = ''
  })
}

function initDetalle(boton) {
  const tarjeta = boton.closest('.obra')
  const dialogo = document.getElementById(boton.dataset.detalle)
  const video = dialogo.querySelector('.obra-video')
  const cerrar = () => {
    video?.pause()
    crecer(dialogo, tarjeta, () => dialogo.close())
  }
  boton.addEventListener('click', () => {
    crecer(tarjeta, dialogo, () => dialogo.showModal())
    correr(video)
  })
  dialogo.querySelector('.obra-cerrar').addEventListener('click', cerrar)
  // Escape y el toque fuera del cuadro (en el velo, que es del `dialog`).
  dialogo.addEventListener('cancel', (evento) => {
    evento.preventDefault()
    cerrar()
  })
  dialogo.addEventListener('click', (evento) => {
    if (evento.target === dialogo) cerrar()
  })
}

export default function initVitrina() {
  document.querySelectorAll('.obra-video').forEach((video) => {
    video.muted = true
    video.addEventListener('playing', () => video.classList.add('vivo'), { once: true })
  })
  document.querySelectorAll('[data-detalle]').forEach(initDetalle)

  if (!matchMedia('(hover: hover)').matches) return
  document.querySelectorAll('.obras > .obra').forEach((tarjeta) => {
    const video = tarjeta.querySelector('.obra-video')
    if (!video) return
    tarjeta.addEventListener('pointerenter', () => correr(video))
    tarjeta.addEventListener('pointerleave', () => video.pause())
    tarjeta.addEventListener('focusin', () => correr(video))
    tarjeta.addEventListener('focusout', () => video.pause())
  })
}
