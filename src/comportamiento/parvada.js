// La parvada de /nosotros (Nosotros.jsx): quince patos que cruzan una vez,
// lejos, sobre el mar del atardecer, apenas se deja el último socio: salen
// cuando la pausa que lo sigue (`.atardecer-pausa`) asoma un poco desde abajo,
// a un 15 % de la pantalla, o ya quedó atrás (un salto, una recarga con la
// página a medio camino): basta con que su borde de arriba esté sobre esa
// línea. Vuelan en el telón, así que si la escena se recorta en la lámina
// mientras cruzan, siguen adentro. Al que se le hace clic queda cazado, como
// en el Duck Hunt: se pasma y cae al mar, al tiro y sin esperar entre uno y
// otro. Con el dedo se caza tocando, no arrastrando: arrastrar es desplazarse,
// y el navegador lo cancela (`pointercancel`) antes de soltar. El pato mide
// 12 px en el teléfono, así que el toque vale hasta `DEDO` px fuera de él (y
// el clic, `RATON`), y cae el más cercano. Pueden caer todos: entonces llega
// el portaaviones (`.flota`, ver flota.js).
//
// Cada pato cazado grita, cae gritando y se zambulle lejos, cada uno con su
// voz: versiones distintas de cada grito, y un tono suyo. Cuando llega la
// flota, se oyen el mar, sus motores, su bocina y su música, que se alejan
// mientras se baja la página: desde que el barco pasa la mitad de la
// pantalla hasta el final de la página, donde se oyen bajos y opacos, pero se
// oyen: el mar, los motores y la música no paran. El sonido (src/lib/audio.js) baja cuando la parvada sale a
// volar, y suena desde el primer clic o toque, que es cuando el navegador lo
// deja.
// El vuelo y la caída los lleva el CSS (Nosotros.css); aquí se les da la salida
// y se mira si el puntero da en un pato que se vea: fuera de la lámina,
// recortado, o detrás de las tarjetas de los socios, no se caza. La sección
// siguiente se monta sobre la lámina, así que el puntero se escucha en toda la
// página mientras vuelan. El cruce corre solo mientras la parvada está a la
// vista (`.lejos` lo detiene): así nadie se lo pierde por irse de la lámina
// antes. Una vez cruzada, se quita: no vuelve hasta recargar. Con movimiento
// reducido no está, ni si ya se eligió un final en la escena 12 de Operación
// Venganza: los quince patos ya cayeron (src/comportamiento/flota.js).

import { elegido } from '../lib/operacion-venganza/final.js'
import { quieto } from '../lib/movimiento.js'

const DEDO = 16
const RATON = 4
const SONIDOS = '/sonidos/nosotros/sonidos.json'
// Lo que tarda el pato en pasmarse y en caer al mar (Nosotros.css, `.cazado`).
const PASMO = 0.35
const CAIDA = 2.2

export default function initParvada() {
  const parvada = document.querySelector('.parvada')
  if (!parvada || quieto()) return
  if (elegido()) return parvada.remove()
  const telon = parvada.parentElement
  const patos = [...parvada.querySelectorAll('.pato')]
  const caza = new AbortController()
  const vista = new IntersectionObserver(([{ isIntersecting }]) => parvada.classList.toggle('lejos', !isIntersecting))

  // El pato que se ve más cerca de (x, y), a lo más a `holgura` px.
  const apuntado = ({ clientX: x, clientY: y, target }, holgura) => {
    if (target.closest('.socio')) return
    let pato
    for (const candidato of patos) {
      const caja = candidato.getBoundingClientRect()
      const distancia = Math.hypot(Math.max(caja.left - x, 0, x - caja.right), Math.max(caja.top - y, 0, y - caja.bottom))
      if (distancia <= holgura) [pato, holgura] = [candidato, distancia]
    }
    return pato && document.elementsFromPoint(x, y).includes(telon) ? pato : undefined
  }

  const cazar = (evento, holgura) => {
    const pato = apuntado(evento, holgura)
    if (!pato) return
    const x = evento.clientX
    pato.classList.add('cazado')
    patos.splice(patos.indexOf(pato), 1)
    gritar(x)
    if (patos.length) return
    caza.abort()
    document.body.style.cursor = ''
    document.querySelector('.flota')?.classList.add('llega')
    llegar()
  }

  // El audio, despierto en el mismo clic que caza: después ya no se puede.
  let audio
  const gritar = (x) => {
    if (!audio?.despertar()) return
    const voz = { tono: 0.85 + Math.random() * 0.3, pan: audio.panDe(x, innerWidth) }
    audio.tocar('cuac', voz)
    audio.tocar('wuaa', { ...voz, en: PASMO })
    audio.tocar('chapuzon', { ...voz, en: PASMO + CAIDA, lejos: 0.6 })
  }
  const llegar = () => {
    if (!audio?.despierto()) return
    audio.tocar('mar', { entra: 3 })
    audio.tocar('flota', { entra: 20 })
    audio.tocar('bocina', { en: 4, lejos: 0.7 })
    audio.tocarMusica('llegada')
    const barco = document.querySelector('.flota .barco')
    const alejar = () => {
      const { top, height } = barco.getBoundingClientRect()
      const subido = innerHeight / 2 - top - height / 2
      const falta = document.documentElement.scrollHeight - innerHeight - scrollY
      audio.alejar(Math.min(1, Math.max(0, subido / (subido + falta))))
    }
    addEventListener('scroll', alejar, { passive: true })
    alejar()
  }

  const salida = new IntersectionObserver(
    ([{ boundingClientRect, rootBounds }]) => {
      if (boundingClientRect.top > rootBounds.bottom) return
      salida.disconnect()
      parvada.classList.add('vuela')
      vista.observe(parvada)
      import('../lib/audio.js').then((modulo) => modulo.leerManifiesto(SONIDOS).then(() => (audio = modulo)))
      const opciones = { passive: true, signal: caza.signal }
      addEventListener('pointerdown', (evento) => evento.pointerType === 'mouse' && cazar(evento, RATON), opciones)
      // Sobre un pato, el cursor es una mira.
      addEventListener('pointermove', (evento) => evento.pointerType === 'mouse' && (document.body.style.cursor = apuntado(evento, RATON) ? 'crosshair' : ''), opciones)
      addEventListener('pointerup', (evento) => evento.pointerType !== 'mouse' && cazar(evento, DEDO), opciones)
    },
    { rootMargin: '0px 0px -15% 0px' },
  )
  salida.observe(document.querySelector('.atardecer-pausa'))

  parvada.addEventListener('animationend', ({ animationName }) => {
    if (animationName !== 'cruzar') return
    vista.disconnect()
    parvada.remove()
    caza.abort()
    document.body.style.cursor = ''
  })
}
