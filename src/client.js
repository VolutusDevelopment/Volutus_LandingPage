// Comportamiento del sitio en el navegador.
//
// El HTML llega prerenderizado (scripts/prerender.mjs), así que aquí solo se
// engancha lo que necesita el DOM que ya existe. Vanilla a propósito: React no
// se envía al cliente (ver src/main.js), y el presupuesto de DESIGN-BRIEF §8 es
// de 15 KB de JavaScript para toda la página.
//
// Lo principal es el formulario: valida mientras se escribe, monta Turnstile
// (sin su token el Worker rechaza el envío) y evita la recarga.

import initTitularRotativo from './comportamiento/titular-rotativo.js'
import initPieza from './comportamiento/pieza.js'
import initVitrina from './comportamiento/vitrina.js'
import initPodio from './comportamiento/podio.js'
import initBarra from './comportamiento/barra.js'
import initNubes from './comportamiento/nubes.js'
import initCopiar from './comportamiento/copiar.js'
import initBandaDeIas from './comportamiento/banda-de-ias.js'
import initSocios from './comportamiento/socios.js'
import initBienvenida from './comportamiento/bienvenida.js'
import initOla from './comportamiento/ola.js'
import initLineas from './comportamiento/lineas.js'
import initFlota from './comportamiento/flota.js'
import initParvada from './comportamiento/parvada.js'
import initChat from './comportamiento/chat.js'
import initEstimado from './comportamiento/estimado.js'
import initMapa from './comportamiento/mapa.js'
import initMenuServicios from './comportamiento/menu-servicios.js'
import initServicios from './comportamiento/servicios.js'
import initEncaje from './comportamiento/encaje.js'
import initPreguntas from './comportamiento/preguntas.js'
import initTienda from './comportamiento/tienda.js'
import initTitularDelContacto from './comportamiento/titular-del-contacto.js'
import initFondoDelMar from './comportamiento/fondo-del-mar.js'
import initVolverAlBrief from './comportamiento/brief/volver-al-brief.js'
import { quieto } from './lib/movimiento.js'
import { desbloqueado } from './lib/odio.js'
import {
  CORREO_VALIDO,
  ERRORES,
  LIMITES,
  caracterInvalido,
  TURNSTILE_ACCION,
  enlaceDeWhatsapp,
  mensajeDeWhatsapp,
} from './lib/contacto.js'
import { montarTurnstile } from './lib/turnstile.js'

// Título y texto del toast con el resultado del envío. El del fallo no lleva
// el correo en el texto: va debajo, como enlace (ver Contacto.jsx). La marca
// (✓ o !) la pone el CSS según el estado.
const TOAST = {
  ok: ['¡Gracias por escribirnos!', 'Te responderemos pronto.'],
  error: ['No pudimos enviar tu mensaje', 'Escríbenos directamente a:'],
}

/**
 * Marca o limpia el error de un campo.
 *
 * Toca tres cosas y las tres hacen falta (regla 3 de §7): `aria-invalid` para
 * quien usa lector de pantalla, el texto para quien no distingue el rojo, y el
 * borde para el resto. El color nunca va solo.
 */
function marcarError(campo, mensaje) {
  const error = document.getElementById(`error-${campo.name}`)
  campo.setAttribute('aria-invalid', mensaje ? 'true' : 'false')
  if (!error) return
  if (mensaje) error.textContent = mensaje
  error.hidden = !mensaje
  if (mensaje) campo.setAttribute('aria-describedby', error.id)
  else campo.removeAttribute('aria-describedby')
}

function validar(campo) {
  const valor = campo.value.trim()

  // Vacío solo es error si el campo se pide: el correo, por WhatsApp, no.
  if (!valor) {
    marcarError(campo, campo.required ? ERRORES[campo.name] : '')
    return !campo.required
  }

  const sobra = campo.name === 'nombre' && caracterInvalido(valor)
  if (sobra) {
    marcarError(campo, ERRORES.nombreInvalido(sobra))
    return false
  }

  if (campo.name === 'correo' && !CORREO_VALIDO.test(valor)) {
    marcarError(campo, ERRORES.correoInvalido)
    return false
  }

  marcarError(campo, '')
  return true
}

function initFormulario() {
  const form = document.querySelector('.formulario')
  if (!form) return

  const toast = form.parentElement.querySelector('.contacto-toast')
  const boton = form.querySelector('.formulario-enviar')
  const campos = [form.elements.nombre, form.elements.correo, form.elements.proyecto]

  // El contador de caracteres del mensaje. El tope lo impone `maxLength`; aquí
  // solo se dibuja cuántos van, y se tiñe al acercarse al límite.
  const cuenta = form.querySelector('.campo-cuenta-n')
  const actualizarCuenta = () => {
    const usados = form.elements.proyecto.value.length
    cuenta.textContent = usados
    cuenta.parentElement.classList.toggle('campo-cuenta--cerca', usados >= LIMITES.proyecto * 0.9)
  }
  form.elements.proyecto.addEventListener('input', actualizarCuenta)
  actualizarCuenta()

  // El toast del resultado: sube desde abajo y baja al cerrarlo. El éxito se
  // retira solo a los 5 s; el fallo se queda, porque trae el correo para
  // escribir directo y hay que darle tiempo a usarlo. Tras bajar se vuelve a
  // ocultar con `hidden` —a los 300 ms, haya o no transición— para que no
  // quede en el árbol de accesibilidad.
  let retirar
  const cerrarToast = () => {
    clearTimeout(retirar)
    toast.classList.remove('visible')
    retirar = setTimeout(() => (toast.hidden = true), 300)
  }
  toast.querySelector('.contacto-toast-cerrar').addEventListener('click', cerrarToast)

  // `detalle` reemplaza el texto cuando el Worker explica qué corregir. Siempre
  // como `textContent`: lo que llega de la red nunca se lee como HTML. El
  // texto se escribe con el toast ya visible: escrito estando oculto, el
  // lector de pantalla no siempre lo anuncia.
  const [titulo, texto] = toast.querySelectorAll('p')
  const mostrarToast = (estado, detalle) => {
    clearTimeout(retirar)
    toast.dataset.estado = estado
    toast.hidden = false
    requestAnimationFrame(() => {
      titulo.textContent = TOAST[estado][0]
      texto.textContent = detalle || TOAST[estado][1]
      // Medirlo fija el punto de partida (abajo y transparente). Sin esto,
      // salir de `hidden` y ganar `visible` caen en el mismo cálculo de estilo
      // y el toast aparece sin subir.
      toast.getBoundingClientRect()
      toast.classList.add('visible')
    })
    if (estado === 'ok') retirar = setTimeout(cerrarToast, 5000)
  }

  // Nombre y correo avisan de un error de tipeo mientras se escribe. Vacío no
  // se marca: eso es ir en orden, no equivocarse, y lo cubre el envío.
  // La descripción, en cambio, solo se revisa al salir para LIMPIAR un error
  // que ya estaba.
  const { nombre, correo, proyecto } = form.elements
  ;[nombre, correo].forEach((campo) => {
    campo.addEventListener('input', () => {
      if (campo.value.trim()) validar(campo)
      else marcarError(campo, '')
    })
  })
  proyecto.addEventListener('blur', () => {
    if (proyecto.getAttribute('aria-invalid') === 'true') validar(proyecto)
  })

  // Por WhatsApp el correo es opcional: deja de pedirse y, si ya avisaba que
  // faltaba, el aviso se va (Contacto.css muestra «Opcional» en su lugar). Se
  // revisa también al cargar, por si el navegador restauró WhatsApp al volver.
  const elegirCanal = () => {
    correo.required = form.elements.canal?.value !== 'whatsapp'
    if (!correo.value.trim()) marcarError(correo, '')
  }
  form.addEventListener('change', (evento) => {
    if (evento.target.name === 'canal') elegirCanal()
  })
  elegirCanal()

  // El formulario busca el centro al bajar (Contacto.css), pero solo si cabe
  // entero bajo la barra. Se mide al cargar y cuando el formulario cambia de
  // tamaño (al girar el teléfono, por ejemplo), nunca al cambiar solo el alto
  // de la ventana: Brave y otros navegadores de iOS achican la página al
  // mostrar su barra, y el formulario saltaba hasta 24 px a mitad del scroll.
  // clientHeight, y no innerHeight, porque en Safari no cambia con sus barras.
  const barra = document.querySelector('.barra')
  new ResizeObserver(() =>
    form.classList.toggle('formulario-cabe', form.offsetHeight + barra.offsetHeight <= document.documentElement.clientHeight)
  ).observe(form)

  // Turnstile se descarga al primer contacto con el formulario
  // (lib/turnstile.js).
  const turnstile = montarTurnstile(form, TURNSTILE_ACCION)

  form.addEventListener('submit', async (evento) => {
    evento.preventDefault()

    // Se validan TODOS, no se corta en el primero: quien rellenó mal dos
    // campos merece verlo de una vez y no descubrirlo de a uno.
    const valido = campos.map(validar).every(Boolean)
    if (!valido) {
      campos.find((c) => c.getAttribute('aria-invalid') === 'true')?.focus()
      return
    }

    // Antes de cualquier `await`: así Safari lo cuenta como gesto de la
    // persona y no bloquea la pestaña nueva. El formulario queda como estaba,
    // por si vuelve.
    if (form.elements.canal?.value === 'whatsapp') {
      const texto = mensajeDeWhatsapp({
        nombre: nombre.value.trim(),
        correo: correo.value.trim(),
        servicios: new FormData(form).getAll('servicio').join(' · '),
        proyecto: proyecto.value.trim(),
      })
      window.open(enlaceDeWhatsapp(texto), '_blank', 'noopener')
      return
    }

    // Regla 4 de §7: el botón no desaparece. Cambia el texto y se desactiva
    // conservando su ancho, que lo reserva el CSS.
    //
    // Desactivar es inmediato —es lo que impide un segundo envío—, pero el
    // TEXTO espera 150 ms. Sin esa espera, una respuesta rápida hace que
    // «Enviando…» aparezca y desaparezca en menos de lo que dura un parpadeo,
    // y eso no se lee como «está trabajando»: se lee como un defecto. Si la
    // respuesta llega antes, la persona no ve ningún estado intermedio, que es
    // exactamente lo correcto cuando algo fue instantáneo.
    boton.disabled = true
    const avisarQueEnvia = setTimeout(() => {
      boton.textContent = 'Enviando…'
    }, 150)

    try {
      // Si el token de Turnstile todavía no llega, se espera aquí, con el botón
      // ya desactivado (lib/turnstile.js).
      await turnstile.token()
      const respuesta = await fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form),
        // Sin tope, una red colgada dejaría el botón desactivado para siempre.
        signal: AbortSignal.timeout(15000),
      })
      // El Worker dice qué pasó. Con un 4xx (datos inválidos, demasiados
      // envíos) su frase dice qué corregir y va en el toast; con un 5xx o sin
      // respuesta vale el texto genérico, que lleva al correo.
      const { mensaje } = await respuesta.json().catch(() => ({}))
      if (!respuesta.ok) {
        mostrarToast('error', respuesta.status < 500 && mensaje)
        return
      }

      // El formulario se vacía y queda a la vista; el agradecimiento sube
      // desde abajo y se retira solo.
      form.reset()
      actualizarCuenta()
      mostrarToast('ok')
    } catch {
      mostrarToast('error')
    } finally {
      turnstile.reiniciar()
      clearTimeout(avisarQueEnvia)
      boton.disabled = false
      boton.textContent = 'Enviar mensaje'
    }
  })
}

/**
 * El juego de las páginas de error y de /patos (src/comportamiento/patos.js).
 * Casi nadie lo abre, así que no pesa en la carga: se descarga al pulsar
 * «Jugar», y cada pulsación lo empieza o lo termina. Sin JavaScript el botón no
 * sirve, por eso llega oculto.
 */
function initPatos() {
  const boton = document.querySelector('.jugar')
  if (!boton) return
  boton.hidden = false
  const alternar = () => import('./comportamiento/patos.js').then((juego) => juego.alternar(boton))
  boton.addEventListener('click', alternar)
  const odio = document.querySelector('.odio')
  odio.hidden = !desbloqueado()
  odio.addEventListener('click', () => {
    odio.classList.add('desarmado')
    import('./comportamiento/patos.js').then((juego) => setTimeout(() => juego.odio(boton), 600))
  })
  if (boton.dataset.empieza && !quieto()) empezarSolo(boton, alternar)
}

/**
 * En /patos la partida empieza sola: llegar desde el pato del mar ya es pedirla.
 * Espera a que la nube pinte (`vivo`, ver nubes.js), porque antes no escucha
 * los cambios de forma del juego. Si la persona pulsa antes, manda ella. Sin
 * WebGL la nube nunca pinta, y queda «Jugar».
 */
function empezarSolo(boton, alternar) {
  const nube = boton.closest('.pagina-error').querySelector('.nubes')
  if (nube.classList.contains('vivo')) return alternar()
  nube.addEventListener('vivo', alternar, { once: true })
  boton.addEventListener('click', () => nube.removeEventListener('vivo', alternar), { once: true })
}

// El brief para clientes (paginas/Brief.jsx) baja su código solo en su
// página: el resto del sitio no paga por un formulario de 80 preguntas.
function initBrief() {
  const form = document.querySelector('.brief')
  if (form) import('./comportamiento/brief/brief.js').then((modulo) => modulo.default(form))
}

// Operación Venganza baja su código solo en sus páginas; el combate lo baja
// el juego mientras carga. El índice no baja nada.
function initOperacionVenganza() {
  const raiz = document.querySelector('.venganza')
  if (!raiz || 'indice' in raiz.dataset) return
  import('./comportamiento/operacion-venganza/operacion-venganza.js').then((modulo) => modulo.default(raiz))
}

// Cada parte arranca por su cuenta: si una falla en algún navegador, las demás
// siguen. En fila, un error en la primera apagaba todas las que venían después.
export default function init() {
  for (const iniciar of [
    initFormulario,
    initPatos,
    initTitularRotativo,
    initPieza,
    initVitrina,
    initPodio,
    initBarra,
    initNubes,
    initCopiar,
    initBandaDeIas,
    initSocios,
    // Antes que la ola: si la bienvenida ya se fue, que no la monte.
    initBienvenida,
    initOla,
    initLineas,
    initParvada,
    initFlota,
    initChat,
    initEstimado,
    initMapa,
    initMenuServicios,
    initServicios,
    initEncaje,
    initPreguntas,
    initTienda,
    initTitularDelContacto,
    initFondoDelMar,
    initBrief,
    initVolverAlBrief,
    initOperacionVenganza,
  ]) {
    try {
      iniciar()
    } catch (error) {
      console.error(error)
    }
  }
}
