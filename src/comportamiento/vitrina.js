/**
 * Las tarjetas de Proyectos reproducen su recorrido mientras el ratón o el
 * foco están en ellas. Hasta entonces, con movimiento reducido o si el
 * navegador no lo deja (el ahorro de batería de iOS), se ve su primer cuadro,
 * la imagen de abajo. `preload="none"`: nada se descarga antes de pedirlo.
 */
import { quieto } from '../lib/movimiento.js'

function reproducirAlMirar(video) {
  const obra = video.closest('.obra')
  video.muted = true
  video.addEventListener('playing', () => video.classList.add('vivo'), { once: true })
  const reproducir = () => video.play().catch(() => {})
  const pausar = () => video.pause()
  obra.addEventListener('pointerenter', reproducir)
  obra.addEventListener('pointerleave', pausar)
  obra.addEventListener('focusin', reproducir)
  obra.addEventListener('focusout', ({ relatedTarget }) => {
    if (!obra.contains(relatedTarget)) pausar()
  })
}

export default function initVitrina() {
  if (quieto()) return
  document.querySelectorAll('.vitrina-video').forEach(reproducirAlMirar)
}
