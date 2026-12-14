// La bienvenida del home (Bienvenida.css). El CSS lleva su reloj y sin script
// corre igual. Aquí se le dice cuándo terminó de escribirse el logotipo
// (ola.js), para que la cámara baje tras su pausa y no antes ni después, y se
// avisa a la nube (nubes.js) cuando el logotipo parte, para que baje la
// cabeza con él. Si la cámara ya partió, el reloj no se toca.
const VIAJE = 2400 // --bv-viaje

export default function initBienvenida() {
  const bienvenida = document.querySelector('.bienvenida')
  const marca = document.querySelector('.bienvenida ~ .barra .barra-marca')
  if (!bienvenida || !marca) return
  marca.addEventListener('animationstart', ({ animationName }) => {
    if (animationName !== 'bienvenida-x') return
    bienvenida.dataset.mira = ''
    document.dispatchEvent(new Event('bienvenida-mira'))
  })
  marca.firstElementChild.addEventListener(
    'escrito',
    () => {
      const ahora = document.timeline.currentTime
      for (const animacion of document.getAnimations()) {
        if (!animacion.animationName?.startsWith('bienvenida-')) continue
        if (ahora < animacion.startTime + VIAJE) animacion.startTime = ahora - VIAJE
      }
    },
    { once: true },
  )
}
