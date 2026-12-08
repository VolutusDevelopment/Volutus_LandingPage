/**
 * Lo que suena en las escenas de Operación Venganza, toma por toma, como lo
 * dice el manifiesto (scripts/operacion-venganza/mezcla.mjs, que lo saca de
 * los sonidos.mjs de cada escena). El reproductor
 * (operacion-venganza.js) avisa cuándo empieza cada toma, y aquí se programa
 * todo desde ese momento, en el reloj del audio:
 *
 * - Los fondos (el ruido del lugar, el ambiente, los motores) siguen sin corte
 *   mientras estén en la toma que viene, y pasan a cómo suenan en ella en
 *   `entra` segundos; los que ya no están se funden.
 * - Los efectos empiezan en su `cuadro` o en cada uno de sus `cuadros`, y con
 *   `cada` se repiten hasta `hasta` o el fin de la toma. Uno que suena llega
 *   entero aunque la toma cambie; uno que no empezó, o que se repite, se
 *   calla al cambiar.
 * - Los detalles de un fondo (una gaviota, una silla) vuelven cada tanto, al
 *   azar.
 * - La música de la toma, si la tiene; si no, se apaga.
 *
 * `lejos` y `tono` pueden ser una curva, [[cuadro, valor], …].
 *
 * Sin sonido todavía (el navegador lo deja tras un gesto), no se baja ni el
 * manifiesto, y la toma que corre suena desde que suene, si sigue.
 */

import { cuandoSuene, despierto, hablar, leerManifiesto, precargar, soltar, sonar, tocarMusica } from '../../lib/audio.js'

export const MANIFIESTO = '/operacion-venganza/sonidos.json'
const FUNDIDO = 0.6

// El valor al empezar (el de su primer cuadro, si es una curva) y, si es una
// curva, sus otros puntos, en segundos desde la toma.
const inicial = (valor) => (Array.isArray(valor) ? valor[0][1] : valor)
const tramosDe = (valor, segundo) => (Array.isArray(valor) ? valor.slice(1).map(([cuadro, v]) => [cuadro * segundo, v]) : [])

export function bandaSonora() {
  let escenas = null
  let fondos = new Map()
  let detalles = new Map()
  let efectos = []
  let relojes = []
  let escena
  let actual

  const clavesDe = (numero) => Object.values(escenas[numero] ?? {}).flatMap(({ s = [], m }) => [...s.map((x) => x.s), ...(m ? [m] : [])])

  // Las curvas de una voz: cada punto, a su hora.
  const seguir = (voz, x, segundo) => {
    for (const [nombre, valor] of [
      ['lejos', x.lejos],
      ['tono', x.tono],
    ])
      for (const [cuando, v] of tramosDe(valor, segundo)) relojes.push(setTimeout(() => voz.ajustar({ [nombre]: v }, 0.3), cuando * 1000))
  }
  const opcionesDe = (x) => ({ lejos: inicial(x.lejos) ?? 0, tono: inicial(x.tono) ?? 1, adentro: x.adentro })

  // Lo de la toma anterior que no sigue: los efectos por empezar y los que
  // se repiten, y los relojes de las curvas y las repeticiones.
  const cortar = () => {
    relojes.forEach(clearTimeout)
    relojes = []
    for (const voz of efectos) if (voz && (voz.bucle || voz.pendiente)) voz.parar(0.15)
    efectos = []
  }

  const efecto = (x, en, opciones) => {
    const voz = sonar(x.s, { en, bucle: x.b, ...opciones })
    efectos.push(voz)
    return voz
  }

  return {
    // Empieza la toma `toma` de la escena `numero`.
    toma(numero, toma) {
      cortar()
      actual = toma
      if (!despierto()) return cuandoSuene(() => actual === toma && this.toma(numero, toma))
      if (!escenas)
        return leerManifiesto(MANIFIESTO).then((manifiesto) => {
          escenas = manifiesto.escenas
          if (actual === toma) this.toma(numero, toma)
        })
      const segundo = toma.ms / 1000
      const { s: senales = [], m } = escenas[numero]?.[toma.id] ?? {}
      if (numero !== escena) {
        escena = numero
        const claves = [...clavesDe(numero), ...clavesDe(numero + 1)]
        soltar(claves)
        precargar(claves)
      }
      tocarMusica(m ?? null)

      const nuevos = new Map()
      const azar = new Map()
      for (const x of senales) {
        const opciones = opcionesDe(x)
        const en = (x.c ?? 0) * segundo
        if (x.f) {
          const voz = fondos.get(x.s)
          if (voz) voz.ajustar(opciones, x.entra ?? 1)
          nuevos.set(x.s, voz ?? sonar(x.s, { bus: 'fondo', bucle: true, desde: 'azar', en, entra: x.entra ?? FUNDIDO, ...opciones }))
          seguir(nuevos.get(x.s), x, segundo)
        } else if (x.a) azar.set(x.s, x)
        else if (x.cs) for (const cuadro of x.cs) efecto(x, cuadro * segundo, opciones)
        else if (x.cada) {
          const hasta = x.hasta === undefined ? Infinity : x.hasta * segundo
          const repetir = (t) => {
            if (t > hasta) return
            efecto(x, 0, opciones)
            relojes.push(setTimeout(() => repetir(t + x.cada), x.cada * 1000))
          }
          relojes.push(setTimeout(() => repetir(en), en * 1000))
        } else {
          const voz = efecto(x, en, opciones)
          if (voz && x.b && x.hasta !== undefined) voz.parar(0.15, x.hasta * segundo)
          if (voz) seguir(voz, x, segundo)
        }
      }
      for (const [clave, voz] of fondos) if (!nuevos.has(clave)) voz?.parar(FUNDIDO)
      fondos = nuevos

      // Los detalles que siguen en esta toma no vuelven a empezar. Cada vez que
      // uno suena, su próximo reloj va a `detalles`, el de la toma que corre:
      // en el de la toma en que empezó nadie podría pararlo, y sonaría toda la
      // partida, también en los niveles.
      for (const [clave, reloj] of detalles) if (!azar.has(clave)) clearTimeout(reloj)
      const quedan = new Map()
      for (const [clave, x] of azar) {
        if (detalles.has(clave)) {
          quedan.set(clave, detalles.get(clave))
          continue
        }
        const [menos, mas] = x.a
        const otro = () => {
          sonar(clave, opcionesDe(x))
          detalles.set(clave, setTimeout(otro, (menos + Math.random() * (mas - menos)) * 1000))
        }
        quedan.set(clave, setTimeout(otro, (menos + Math.random() * (mas - menos)) * 1000))
      }
      detalles = quedan
    },
    // La voz grabada de la línea `i` (desde 0) de la toma, si la hay.
    linea(numero, toma, i, modo) {
      const clave = `escena${numero}/${toma.id}-${i + 1}`
      hablar(typeof toma.lineas[i]?.texto === 'string' ? clave : `${clave}-${modo}`)
    },
    // Al terminar las escenas, todo se funde, y lo que esperaba a que hubiera
    // sonido o manifiesto ya no empieza.
    parar() {
      cortar()
      actual = undefined
      for (const voz of fondos.values()) voz?.parar(FUNDIDO)
      fondos = new Map()
      for (const reloj of detalles.values()) clearTimeout(reloj)
      detalles = new Map()
      escena = undefined
    },
  }
}
