// El portaaviones de /nosotros (Nosotros.jsx, `Flota`): cuando llega
// (src/comportamiento/parvada.js le pone `.llega`), pulsarlo o tocarlo empieza
// el juego. El enlace va en el telón, debajo de las secciones de la página, que
// se llevan el clic; por eso aquí se escucha en toda la página y, si el clic da
// en el barco (con `DEDO` px de holgura, que de chico el barco no es un blanco
// de 44 px) y se ve, no lo tapa una tarjeta ni la sección siguiente, se pulsa
// el enlace. Con teclado y lectores, el enlace se usa solo. Con el cursor
// encima del barco, el cursor es una mano.
//
// Lo que se eligió al final de la escena 12 dura lo que la sesión: si se
// hundió, el barco ya está, partido en dos (`.hundido`, también con movimiento
// reducido); si se los dejó vivir, la flota ya está y zarpa entera cuando
// saldría la parvada (`.zarpa`, ver `zarpar`). Con movimiento reducido,
// esa flota no está.

import { elegido } from '../lib/operacion-venganza/final.js'
import { quieto } from '../lib/movimiento.js'

const DEDO = 22

export default function initFlota() {
  const flota = document.querySelector('.flota')
  if (!flota) return
  const final = elegido()
  if (final === 'vivir') {
    if (quieto()) return flota.remove()
    zarpar(flota)
  } else if (final === 'hundir') flota.classList.add('llega', 'hundido')
  else if (quieto()) return
  const barco = flota.querySelector('.barco')
  const telon = flota.parentElement

  const sobreElBarco = ({ clientX: x, clientY: y, target }) => {
    if (getComputedStyle(barco).visibility !== 'visible' || target.closest('a, button, .socio')) return false
    const caja = barco.getBoundingClientRect()
    return (
      x >= caja.left - DEDO &&
      x <= caja.right + DEDO &&
      y >= caja.top - DEDO &&
      y <= caja.bottom + DEDO &&
      document.elementsFromPoint(x, y).includes(telon)
    )
  }

  addEventListener('click', (evento) => sobreElBarco(evento) && barco.click())
  addEventListener(
    'pointermove',
    // Antes de que llegue, el cursor es de la parvada (parvada.js).
    (evento) => evento.pointerType === 'mouse' && flota.classList.contains('llega') && (document.body.style.cursor = sobreElBarco(evento) ? 'pointer' : ''),
    { passive: true },
  )
}

// La flota se queda quieta hasta que la pausa que sigue al último socio asoma,
// como la parvada (src/comportamiento/parvada.js); entonces `.llega` la echa a
// andar y se va entera.
function zarpar(flota) {
  flota.classList.add('zarpa')
  const salida = new IntersectionObserver(
    ([{ boundingClientRect, rootBounds }]) => {
      if (boundingClientRect.top > rootBounds.bottom) return
      salida.disconnect()
      flota.classList.add('llega')
    },
    { rootMargin: '0px 0px -15% 0px' },
  )
  salida.observe(document.querySelector('.atardecer-pausa'))
}
