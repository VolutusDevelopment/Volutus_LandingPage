// Las pantallas de carga del juego, cada una en su página para verla sola.
// `tira` son los cuadros de lado a lado, de `LADO` px (los pinta
// scripts/operacion-venganza/cargas/sprites.mjs); en el juego, que carga una
// sola vez, camina uno de ellos al azar. `escenas`, las escenas cuyas tiras
// baja su página para llenar la barra. Los marineros, en cambio, cruzan la
// pantalla: cada uno con su oficio, su toma, su altura (`alto`, en fracción
// de la vista), lo que tarda en cruzar (`s`), su desfase y su sentido. `paso`
// es lo que dura un ciclo de la tira, en segundos (0,8 si no lo dice), y
// `destellos`, dónde brillan alrededor de la cara: [x, y] en porcentaje de la
// caja.
//
// Al empezar, quien camina se detiene, mira a quien juega (su tira `mira`,
// hablando de frente) y le hace la `PREGUNTA`. Responda lo que responda, lo
// celebra (su tira `celebra`, de `FESTEJO` cuadros) antes de seguir. Con
// sonido, sus `pasos` suenan dos por ciclo de la tira, y su `adorno` (las
// medallas de duck-one, que se mueven mientras camina; o, cada tantos
// segundos, los destellos de Duke y el chirrido de Duky); al voltearse suena
// su `gira`.

export const LADO = 72

export const PREGUNTA = 'Este juego se disfruta mejor con sonido. ¿Aceptas?'
// La tira de una `pose` de quien camina: `mira` o `celebra`.
export const rutaDe = (tira, pose) => tira.replace(/\.png$/, `-${pose}.png`)
export const CUADROS = 8
export const FESTEJO = 16

const marinero = (k, datos) => ({ tira: `/operacion-venganza/cargas/marinero-${k}.png`, pasos: 'carrera-marinero', ...datos })

export const CARGAS = {
  '/operacion-venganza/carga-duck-one': {
    nombre: 'duck-one camina',
    quien: 'Duck-One',
    tira: '/operacion-venganza/cargas/duck-one.png',
    escenas: [1, 2, 3],
    pasos: 'paso-duck-one',
    adorno: ['medallas'],
    gira: 'duck-one-gira',
  },
  '/operacion-venganza/carga-duke': {
    nombre: 'Duke camina',
    quien: 'Duke SkyDucker',
    tira: '/operacion-venganza/cargas/duke.png',
    escenas: [4, 5],
    pasos: 'paso-duke',
    adorno: ['destello', 3.6],
    destellos: [
      [30, 12],
      [76, 8],
      [26, 40],
      [78, 24],
      [54, 0],
    ],
  },
  '/operacion-venganza/carga-moby-duck': { nombre: 'Moby camina', quien: 'Moby-Duck', tira: '/operacion-venganza/cargas/moby-duck.png', pasos: 'paso-moby' },
  '/operacion-venganza/carga-duky': {
    nombre: 'Duky, quieto',
    quien: 'Duky',
    tira: '/operacion-venganza/cargas/duky.png',
    quieto: true,
    escenas: [6, 7, 8, 9],
    adorno: ['chirrido-duky', 4],
  },
  '/operacion-venganza/carga-almirante': {
    nombre: 'El almirante camina',
    quien: 'Almirante',
    tira: '/operacion-venganza/cargas/almirante.png',
    paso: 1.8,
    escenas: [10, 11, 12],
    pasos: 'paso-almirante',
  },
  '/operacion-venganza/carga-marineros': {
    nombre: 'Los marineros corren',
    corredores: [
      marinero(1, { oficio: 'amarillo', giro: 90, altura: 0, alto: 0.12, s: 5.2, demora: 0, derecha: true }),
      marinero(2, { oficio: 'rojo', giro: -40, altura: 8, alto: 0.3, s: 4.4, demora: 1.6, derecha: false }),
      marinero(3, { oficio: 'verde', giro: 40, altura: 8, alto: 0.6, s: 3.8, demora: 0.8, derecha: true }),
      marinero(4, { oficio: 'morado', giro: -90, altura: 0, alto: 0.76, s: 4.8, demora: 2.4, derecha: false }),
      marinero(5, { oficio: 'amarillo', giro: -30, altura: 8, alto: 0.44, s: 6, demora: 3.2, derecha: false }),
    ],
  },
}
