/**
 * Cómo se ven las armas de Operación Venganza, como las de verdad: lo usan el
 * combate (src/comportamiento/operacion-venganza/combate.js) y las escenas que
 * lo muestran (scripts/operacion-venganza/pilotos/proyectiles.mjs).
 *
 * Las trazadoras tienen la punta al blanco vivo, el cuerpo naranja y la cola
 * roja; las de Duky, prototipo, brillan lila y violeta, como su estela. Los
 * misiles y los cohetes son grises, con la ojiva oscura, y los guiados llevan
 * una banda roja y azul. Las bombas tienen forma de misil, en verde bosque. Las
 * bengalas arden al blanco con un halo naranja, y las esquirlas de lo que
 * revienta, al rojo.
 */

export const TRAZADORA = { punta: '#fff6d8', cuerpo: '#ffb347', cola: '#e8402a' }
export const TRAZADORA_DE_DUKY = { punta: '#f6f0ff', cuerpo: '#c9b5ff', cola: '#9a6cff' }
export const ESQUIRLA = { punta: '#ffe2a8', cuerpo: '#e0703a', cola: '#7a3a24' }
export const MISIL = { cuerpo: '#d9dce8', ojiva: '#4f5462', aletas: '#6f7584' }
export const BANDA = ['#d8262b', '#1f4fbf']
export const BOMBA = { luz: '#4cbf4c', cuerpo: '#228b22', sombra: '#145214', ojiva: '#145214', aletas: '#0f3d0f' }
export const LLAMA = ['#fff1a8', '#ffb347', '#ff6a2a']
export const BENGALA = { nucleo: '#ffffff', halo: ['#ffe7a8', '#ff9f5a'] }
export const RAILGUN = { nucleo: '#ffffff', borde: '#9a6cff', aviso: ['#c9b5ff', '#9a6cff'] }
// El humo, en «r g b», para mezclarlo con su opacidad.
export const HUMO = { claro: '240 240 248', oscuro: '70 62 66' }
