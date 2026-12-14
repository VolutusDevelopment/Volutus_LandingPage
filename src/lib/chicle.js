/**
 * El chicle de color que corre por las líneas de la ola. Lo comparten el
 * logotipo, que se escribe en la barra y en el pie (comportamiento/ola.js), y
 * las tres líneas del cierre de /nosotros (comportamiento/lineas.js).
 */

// De la línea de afuera a la de adentro: el mar, el atardecer y el coral de la
// costa (DESIGN-BRIEF, decisión 56). No son los de las cards, que son hondos
// para llevar letras blancas: sobre la ola oscura no se veían, y sobre la
// blanca se destiñen al pastel. Encendidos, resaltan sobre las dos.
export const COLORES_DE_LA_OLA = ['#00b2f0', '#ff7a1a', '#ff4d40']
export const COLORES = COLORES_DE_LA_OLA.map((hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)))

// El chicle: su cola va donde estuvo la punta `CHICLE` ms antes, así que se
// estira con la rapidez y se recoge al frenar. Su color es pleno desde `PLENO`
// de largo y se destiñe parejo al recogerse, y donde se funde lo hace en tramos
// de `TRAMO`. Los dos en unidades de la rejilla de 64: crecen con la ola.
export const CHICLE = 170
export const PLENO = 24
export const TRAMO = 0.6

// Los colores por la ola: cada chicle sale de la cola y llega a la punta en
// `PASA` ms. La línea de arriba sale primero y cada una espera `CASCADA` ms
// más que la de encima. Hace la mitad del largo en el primer `CUARTO`,
// acelerando, y el resto frenando desde la rapidez que traía (`FRENO`).
export const PASA = 1200
export const CASCADA = 120
const FRENO = 6
const CUARTO = 1 / (1 + FRENO / 2)
export const empuje = (u) => (u <= CUARTO ? 0.5 * (u / CUARTO) ** 2 : 1 - 0.5 * (1 - (u - CUARTO) / (1 - CUARTO)) ** FRENO)

// La rapidez con que una línea que se escribe llega a su voluta, en unidades
// del logotipo por ms, desde `distancia`: `RAPIDEZ`, y si el borde queda más
// lejos que en el lienzo de Design (`REFERENCIA`, de él a la voluta), más, con
// la raíz de lo que sobra: así no se demoran en una pantalla ancha. La misma
// en la barra, el pie y /nosotros.
const RAPIDEZ = 2.4
const REFERENCIA = 855
export const rapidezHasta = (distancia) => RAPIDEZ * Math.sqrt(Math.max(1, distancia / REFERENCIA))

// Al escribirse, la línea del logotipo sale a `ARRANQUE` de esa rapidez y
// acelera parejo. Desde la voluta frena con un `REBOTE`: se pasa de
// la punta y vuelve. `rebote` es lo recorrido de la voluta, de 0 a 1 con el
// rebote encima, en el momento `v`, de -1 (llega) a 0 (se posa). Con
// `frena = (REBOTE + 3) * curva / rapidez` sigue a la misma rapidez con que
// llegó.
export const ARRANQUE = 0.3
export const REBOTE = 1.7
export const rebote = (v) => 1 + (REBOTE + 1) * v ** 3 + REBOTE * v ** 2

export const rgb = (color, alfa = 1) => `rgb(${color.join(' ')} / ${alfa})`
export const mezcla = (color, base, cuanto) => rgb(base.map((b, i) => b + (color[i] - b) * cuanto))

/** El color de un trazo SVG tal como se pinta, en [r, g, b]. */
export const colorDe = (trazo) => getComputedStyle(trazo).stroke.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number)
