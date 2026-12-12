/**
 * Todo lo de contacto en un solo lugar: cómo escribirle a Volutus, los textos
 * del formulario y sus reglas. Lo usan la página (Contacto, Pie, Privacidad),
 * `client.js`, el Worker y el prerender.
 *
 * El Worker vuelve a aplicar las reglas porque el endpoint es público. Una
 * sola copia para que nunca difieran: si el servidor recortara más que el
 * campo, se perdería texto sin aviso.
 *
 * `public/llms.txt` y `public/.well-known/security.txt` son estáticos y
 * repiten el correo a mano: si cambia, hay que cambiarlo también ahí. Lo
 * mismo la razón social y el RUT en `llms.txt`.
 */

// ---- quién responde ----

// Como figuran en el Registro de Empresas y Sociedades y en el SII: a quién se
// le paga y quién emite la factura. Los usan el pie, la política de
// privacidad, el artículo «Cómo trabajamos» y la Organization del prerender,
// que lleva también la fecha de constitución del Registro (AAAA-MM-DD).
export const RAZON_SOCIAL = 'Volutus SpA'
export const RUT = '78.473.668-7'
export const FECHA_DE_CONSTITUCION = '2026-07-22'

// ---- cómo escribirle a Volutus ----

export const CORREO_DE_CONTACTO = 'contacto@volutus.cl'

// Formato internacional sin «+» ni espacios, por ejemplo 56912345678. Mientras
// esté vacío, ni el pie ni el formulario ofrecen WhatsApp.
export const WHATSAPP_DE_CONTACTO = '56968695173'

// Lo que llega escrito al chat desde el pie.
export const SALUDO_DE_WHATSAPP = 'Hola, vi la página de Volutus y quiero conversar sobre un proyecto.'

// Lo que llega escrito al chat desde el formulario, con lo mismo que el correo
// que arma el Worker: quién escribe y su correo, qué necesita y su mensaje. Por
// WhatsApp el correo es opcional: si no lo dio, no va.
export const mensajeDeWhatsapp = ({ nombre, correo, servicios, proyecto }) =>
  `Hola, soy ${nombre}${correo ? ` (${correo})` : ''}.` + (servicios ? `\nNecesito: ${servicios}` : '') + `\n\n${proyecto}`

// El enlace que abre el chat con `texto` ya escrito.
export const enlaceDeWhatsapp = (texto) =>
  `https://wa.me/${WHATSAPP_DE_CONTACTO}?text=${encodeURIComponent(texto)}`

// ---- los textos del formulario ----

// El titular del contacto: una de estas frases, al azar cada vez que se carga
// la página (Contacto.jsx). Sin JavaScript, la primera. Cortas, porque van en
// mayúscula.
export const TITULOS_DEL_CONTACTO = [
  '¿Y en tu negocio, cómo sería?',
  'Cuéntanos, no pierdes nada',
  '¿Qué te quita más tiempo?',
  '¿Por dónde empezamos?',
  '¿Tienes una idea dando vueltas?',
  'Escríbenos sin compromiso',
]

export const PLACEHOLDERS = {
  nombre: 'Tu nombre',
  correo: 'tu@correo.cl',
  // Enseña QUÉ clase de respuesta sirve, que es la duda real de quien se
  // queda mirando un recuadro vacío.
  proyecto: 'El problema, en tus palabras.',
}

// Los avisos de cada campo: salen de §5 y dicen qué hacer, no qué falló. El
// HTML servido trae los de campo vacío; `client.js` escribe el que toque.
// Todos cortos: la reserva bajo el campo es de una línea, y un aviso de dos
// empuja el botón justo cuando el dedo va hacia él. El más angosto es el
// nombre en L (158 px): ningún aviso pasa de unos 110 px.
export const ERRORES = {
  nombre: 'Falta tu nombre.',
  // Dice cuál sobra: «Usa solo letras» no se entendía con un guion o un punto.
  nombreInvalido: (caracter) => `No uses «${caracter}».`,
  correo: 'Falta tu correo.',
  correoInvalido: 'Revisa tu correo.',
  proyecto: 'Falta el problema.',
}

// ---- las reglas ----

export const LIMITES = { nombre: 60, correo: 100, proyecto: 2000 }

// Sin espacios ni separadores de direcciones (`,` `;` `<>` `"`...): el correo
// termina en `reply_to`, y una coma ahí lo convertiría en varios destinatarios.
export const CORREO_VALIDO = /^[^\s@,;:<>"()[\]\\]+@[^\s@,;:<>"()[\]\\]+\.[^\s@,;:<>"()[\]\\]+$/

// El apóstrofo curvo vale lo mismo que el recto: iOS cambia uno por otro solo
// (Smart Punctuation), y en un iPhone no pasaba ni «O'Higgins».
export const normalizarNombre = (nombre) => nombre.replace(/[’‘ʼ]/g, "'")

// Lo que vale en un nombre: letras de cualquier idioma, dígitos, espacios,
// apóstrofo, punto, guion y «&» (Jean-Baptiste, Ma. José, Taller 2 Ruedas,
// Pinturas & Más). Lo de más (`@`, `/`, `<`…) es casi siempre un correo o un
// enlace en el campo equivocado. Los caracteres de control los quita el Worker
// (`limpiar`).
const LETRA_DE_NOMBRE = /[\p{L}\p{M}\p{N}' .&-]/u

// El primer carácter que no vale en un nombre, o `undefined` si todos valen.
export const caracterInvalido = (nombre) => [...normalizarNombre(nombre)].find((caracter) => !LETRA_DE_NOMBRE.test(caracter))

// Clave pública del widget de Turnstile: va en el HTML de todas formas, no es
// un secreto. El que sí lo es, `TURNSTILE_SECRET`, vive solo en el Worker.
export const TURNSTILE_SITEKEY = '0x4AAAAAAFNL4PmSlH4OWPEc'

// La acción que el widget sella en su token y el Worker exige de vuelta: un
// token sacado de otro formulario con la misma clave no sirve aquí.
export const TURNSTILE_ACCION = 'contacto'
