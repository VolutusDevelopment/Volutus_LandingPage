import { ANCHO } from './escena1.js'

// La flecha de quien juega con ratón, pixel a pixel: X borde, de `BORDE`, y W
// relleno, blanco. Es el personaje del combate
// (src/comportamiento/operacion-venganza/combate.js), el cursor de las escenas
// (src/comportamiento/operacion-venganza/operacion-venganza.js) y la que se ve
// en las pantallas de las tomas (scripts/operacion-venganza): la misma en todas
// partes.
export const FLECHA = [
  'X',
  'XX',
  'XWX',
  'XWWX',
  'XWWWX',
  'XWWWWX',
  'XWWWWWX',
  'XWWWWWWX',
  'XWWWWWWWX',
  'XWWWWWWWWX',
  'XWWWWWXXXXX',
  'XWWXWWX',
  'XWX XWWX',
  'XX  XWWX',
  'X    XWWX',
  '     XWWX',
  '      XX',
]
export const BORDE = '#0c0e12'

// La huella del dedo, con el mismo código: X los surcos y W la piel, sin
// borde, como en el dibujo de una huella. Arriba, arcos cortados; abajo, el
// lazo con su tallo y los surcos que bajan hasta la punta. Es el personaje
// del combate en las pantallas táctiles y quien juega con el dedo en las
// escenas.
export const HUELLA = [
  '    XXXXX    ',
  '   WWWWWWW   ',
  '   XXWXXXXXX ',
  '  WWWWWWWWWWX',
  ' XWWXXXXXXWWW',
  'XWWXWWWWWWWXW',
  'WWXWWXXXXXWWX',
  'WXWWXWWWWWWWW',
  'XWWXWWXXXWWXW',
  'XWXWWXWWWXWWX',
  'XWXWXWWXWWXWX',
  'WWXWXWXWXWXWX',
  'XWXWXWWXWWXWX',
  ' WXWXWWXWWXW ',
  ' WXWXWWXWXWW ',
  ' WWWWXWXWXWW ',
  '  WXWXWXWXW  ',
  '   XWXWXWW   ',
  '    WXWXW    ',
]

// Cuántos px de pantalla mide un pixel del juego en una vista de `ancho` ×
// `alto`: el de las cinemáticas, para que se vean igual de detallados, salvo
// que el lienzo pase de `TOPE` pixeles (lo que tarda en pintarse) o el pixel
// baje de 2 px (lo que se ve bajo el dedo).
const TOPE = 100000
export const escalaDe = (ancho, alto) => Math.max(2, Math.sqrt((ancho * alto) / TOPE), pixelDeLaEscena(ancho, alto))

// Cuántos px de pantalla mide un pixel del cuadro de las escenas, como lo
// dibuja el CSS (`.escena-cuadro`, `--banda-arriba` y `--banda-abajo`, en
// src/paginas/OperacionVenganza.css): en 21:9 entre dos bandas, que en un
// teléfono apaisado no van. Arriba, los botones; abajo, los renglones de los
// subtítulos, de 22 px, y el nombre, de 13.
function pixelDeLaEscena(ancho, alto) {
  const angosta = ancho < 600
  const renglones = ancho < 340 ? 5 : angosta ? 4 : 2
  const arriba = 16 + (angosta ? 2 : 1) * (44 + 8)
  const abajo = 8 + 1.5 * 13 + 8 + renglones * 1.35 * 22 + 16
  const bandas = ancho > alto && alto <= 500 ? 0 : arriba + abajo
  return Math.min(ancho, ((alto - bandas) * 21) / 9) / ANCHO
}

// Cuántos px de pantalla mide el pixel en que están escritas las velocidades
// de los guiones de los niveles (lib/operacion-venganza/nivel1.js y
// siguientes): el de un lienzo de unos 62 000 pixeles, en px enteros.
export const unidadDe = (ancho, alto) => Math.max(2, Math.ceil(Math.sqrt((ancho * alto) / 62000)))
