import { BOCETOS } from '../src/lib/brief/bocetos.js'
import { BRIEF } from '../src/lib/brief/preguntas.js'
import {
  ARCHIVO_BRIEF,
  ESCALA,
  LIMITES_BRIEF,
  REACCIONES,
  SVG_CON_CODIGO,
  TELEFONO_VALIDO,
  TIEMPO_MINIMO,
  TURNSTILE_ACCION_BRIEF,
  campoBoceto,
  campoCelda,
  campoColor,
  campoEstrella,
  campoNotaBoceto,
  campoOtro,
  peso,
  respondibles,
  textoDeEscala,
  tipoDeArchivo,
} from '../src/lib/brief/reglas.js'
import { CORREO_DE_CONTACTO, CORREO_VALIDO, caracterInvalido, normalizarNombre } from '../src/lib/contacto.js'
import {
  CONTROL_SALVO_SALTOS,
  dentroDelLimite,
  enviarCorreo,
  esMismoOrigen,
  leerFormulario,
  limpiar,
  noPermitido,
  pasaTurnstile,
  responder,
} from './comun.js'

/**
 * `POST /api/brief`: el brief para clientes (src/paginas/Brief.jsx) llega a
 * contacto@volutus.cl, y la persona que lo llenó recibe una copia si la pidió.
 *
 * Recorre el mismo camino que el contacto (comun.js), con dos defensas más:
 * un límite por IP propio y más bajo (`LIMITE_BRIEF`), y el tiempo de llenado:
 * menos de `TIEMPO_MINIMO` entre abrir la página y enviar no lo hace una
 * persona, y se descarta en silencio, como la trampa.
 *
 * Cada respuesta se lee según su pregunta (lib/brief/preguntas.js): las opciones solo
 * valen si están en la lista, las de «elige hasta 3» se cortan en 3, y los
 * textos se recortan a su límite. Lo que no es una pregunta no se lee.
 *
 * La copia le escribe a una dirección que tecleó quien llenó el formulario, así
 * que solo sale si Turnstile se verificó de verdad (con su secreto) y después
 * de que el correo a Volutus salió: todo abuso pasa primero por la bandeja de
 * Volutus.
 *
 * Las respuestas viajan en un PDF adjunto (pdf-del-brief.js), el mismo en los
 * dos correos, que se lee mejor que un texto largo. Si el PDF no se pudiera
 * armar, el correo sale igual con las respuestas en el cuerpo.
 *
 * El logo que se sube viaja adjunto solo en el correo a Volutus, y solo si sus
 * bytes son de un formato aceptado (`tipoDeArchivo`) y, si es SVG, no trae
 * código. Ni la copia ni el PDF lo llevan: así el envío no sirve para
 * mandarle archivos a una dirección cualquiera.
 *
 * Al correo de Volutus se suma lo que identifica el envío: el número al azar
 * del navegador, su pantalla, zona horaria e idioma, la IP, el lugar y el
 * proveedor que informa Cloudflare, el navegador y el tiempo de llenado. La
 * copia no lleva nada de eso. Lo explica /privacidad.
 */

// Un brief entero a su máximo, con sus textos largos llenos, no llega a 64 KB;
// lo que pase no es una persona escribiendo. Encima, el logo y lo que suma el
// formato multipart.
const TOPE_CUERPO = 64 * 1024 + ARCHIVO_BRIEF.tope + 16 * 1024

// Más enlaces que esto en las respuestas es una señal (no una regla) de spam:
// va en el correo para que se mire con calma.
const MUCHOS_ENLACES = 5

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const MENSAJES = {
  invalido: 'Falta tu nombre o una forma de responderte (correo o WhatsApp). Revisa el primer paso y vuelve a enviarlo.',
  demasiados: 'Recibimos varios envíos seguidos. Espera un minuto y vuelve a intentarlo.',
  fallo: `No pudimos enviar tu brief. Vuelve a intentarlo en un momento o escríbenos a ${CORREO_DE_CONTACTO}.`,
  // El de la trampa y el del robot apurado: parece un éxito a propósito.
  silencio: 'Recibimos tu brief.',
  // Sin JavaScript no se mide el tiempo ni hay token de Turnstile: no es un
  // robot apurado, es una persona que tiene que saber que no llegó.
  sinJavascript: `No pudimos recibir tu brief: se envió sin JavaScript. Vuelve atrás, actívalo y envíalo de nuevo, o escríbenos a ${CORREO_DE_CONTACTO}.`,
}

// Lo respondido en una pregunta, en una o varias líneas. Vacío si no tiene.
// `archivos` dice, por pregunta, lo que llegó en cada archivo (`leerLogo`).
function respuestaDe(pregunta, datos, archivos) {
  const { id, tipo } = pregunta
  const texto = (nombre, tope = LIMITES_BRIEF.texto) => limpiar(datos.get(nombre), tope)

  switch (tipo) {
    case 'texto':
    case 'correo':
    case 'telefono':
      return texto(id, LIMITES_BRIEF[id] ?? LIMITES_BRIEF.texto)
    case 'parrafo':
      return limpiar(datos.get(id), LIMITES_BRIEF.parrafo, CONTROL_SALVO_SALTOS)
    case 'escala': {
      const n = Number(datos.get(id))
      return ESCALA.includes(n) ? `${n} de 5: ${textoDeEscala(n, pregunta.izquierda, pregunta.derecha)}` : ''
    }
    case 'una':
    case 'varias': {
      const { opciones, max, estrella, otro } = pregunta
      const elegidas = datos.getAll(id).slice(0, opciones.length)
      const tope = tipo === 'una' ? 1 : (max ?? opciones.length)
      const estrellas = estrella ? datos.getAll(campoEstrella(id)).slice(0, opciones.length) : []
      const partes = opciones
        .filter(({ v }) => elegidas.includes(v))
        .slice(0, tope)
        .map(({ v, l }) => l + (estrellas.includes(v) ? ' (imprescindible)' : ''))
      const libre = otro && texto(campoOtro(id))
      if (libre) partes.push(`Otro: ${libre}`)
      return partes.join(', ')
    }
    case 'tabla':
      return Array.from({ length: pregunta.filas }, (_, i) =>
        pregunta.columnas
          .map((columna) => {
            const valor = texto(campoCelda(id, i + 1, columna.id), LIMITES_BRIEF.celda)
            return valor && `${columna.etiqueta}: ${valor}`
          })
          .filter(Boolean)
          .join(' · ')
      )
        .filter(Boolean)
        .map((fila, i) => `${i + 1}. ${fila}`)
        .join('\n')
    case 'frase': {
      const huecos = pregunta.partes.filter((parte) => typeof parte !== 'string')
      if (!huecos.some((hueco) => texto(hueco.id))) return ''
      return pregunta.partes.map((parte) => (typeof parte === 'string' ? parte : texto(parte.id) || '___')).join('')
    }
    case 'colores':
      return pregunta.espacios
        .map((espacio, i) => {
          const valor = texto(campoColor(id, i + 1), LIMITES_BRIEF.color)
          return valor && `${espacio}: ${valor}`
        })
        .filter(Boolean)
        .join(', ')
    case 'bocetos': {
      // Los estilos que le gustan van primero, en una línea; después cada
      // estilo calificado, de «Me gusta» a «No me gusta» (REACCIONES va de
      // «no» a «sí»: se recorre al revés), con su nota, y al final los que
      // solo tienen nota.
      const calificados = BOCETOS.map((boceto) => ({
        ...boceto,
        reaccion: REACCIONES.find(([valor]) => valor === datos.get(campoBoceto(boceto.slug))),
        nota: texto(campoNotaBoceto(boceto.slug), LIMITES_BRIEF.nota),
      }))
        .filter(({ reaccion, nota }) => reaccion || nota)
        .sort((a, b) => REACCIONES.indexOf(b.reaccion) - REACCIONES.indexOf(a.reaccion))
      const gustan = calificados.filter(({ reaccion }) => reaccion?.[0] === 'si').map(({ titulo }) => titulo)
      return [
        gustan.length && `Le gustan: ${gustan.join(', ')}`,
        ...calificados.map(
          ({ titulo, nombre, reaccion, nota }) => `${titulo} (boceto ${nombre}): ${[reaccion?.[1], nota].filter(Boolean).join(' — ')}`
        ),
      ]
        .filter(Boolean)
        .join('\n')
    }
    case 'archivo':
      return archivos.get(id)?.texto ?? ''
    default:
      return ''
  }
}

// Las respuestas, por paso: su número, su título, su área y cada pregunta con
// lo respondido. Lo que quedó en blanco no va, ni los pasos sin nada. En el
// camino de quien ya tiene marca (`soloSitio`), tampoco lo que ese camino
// salta (`marcaNueva`), aunque haya llegado escrito: se numera como lo vio.
function respuestasPorPaso(datos, archivos, soloSitio) {
  const enElCamino = ({ marcaNueva }) => !(soloSitio && marcaNueva)
  return BRIEF.pasos
    .filter(enElCamino)
    .map((paso, i) => ({
      numero: i + 1,
      titulo: paso.titulo,
      area: paso.area,
      respuestas: respondibles(paso)
        .filter(enElCamino)
        .map((pregunta) => [pregunta.etiqueta, respuestaDe(pregunta, datos, archivos)])
        .filter(([, respuesta]) => respuesta),
    }))
    .filter(({ respuestas }) => respuestas.length)
}

// Las mismas respuestas en texto: de ahí se cuentan los enlaces, y es lo que
// va en el cuerpo del correo si el PDF no se pudo armar.
const pasosEnTexto = (pasos) =>
  pasos
    .map(
      ({ numero, titulo, respuestas }) =>
        `${String(numero).padStart(2, '0')} · ${titulo.toUpperCase()}\n\n${respuestas.map((par) => par.join('\n')).join('\n\n')}`
    )
    .join('\n\n\n')

// El brief en PDF (pdf-del-brief.js), o nada si falla: el correo sale igual,
// con las respuestas en texto. pdf-lib se carga recién aquí, así las otras
// rutas del Worker no lo evalúan.
async function adjuntoPdf(brief) {
  try {
    const { briefEnPdf } = await import('./pdf-del-brief.js')
    return { nombre: `brief-${brief.referencia}.pdf`, bytes: await briefEnPdf(brief) }
  } catch (error) {
    console.error('brief: falló el PDF', error)
    return null
  }
}

const duracion = (ms) => {
  const minutos = Math.round(ms / 60000)
  if (minutos < 1) return `${Math.round(ms / 1000)} s`
  if (minutos < 120) return `${minutos} min`
  const horas = Math.round(minutos / 60)
  return horas < 48 ? `${horas} h` : `${Math.round(horas / 24)} días`
}

// Lo que identifica el envío, para el correo de Volutus. Lo que manda el
// navegador se acepta solo con su forma esperada.
function envioYDispositivo(request, datos, { referencia, ip, transcurrido, verificado, copia, enlaces }) {
  const cf = request.cf ?? {}
  const conForma = (nombre, tope, forma) => {
    const valor = limpiar(datos.get(nombre), tope)
    return forma.test(valor) ? valor : ''
  }
  const plataforma = limpiar(request.headers.get('sec-ch-ua-platform'), 40).replaceAll('"', '')
  const movil = { '?1': 'móvil', '?0': 'escritorio' }[request.headers.get('sec-ch-ua-mobile')]
  const lineas = [
    ['Referencia', referencia],
    ['Fecha', new Intl.DateTimeFormat('es-CL', { dateStyle: 'long', timeStyle: 'short', timeZone: 'America/Santiago' }).format(Date.now())],
    ['Tiempo de llenado', duracion(transcurrido)],
    ['Turnstile', verificado ? 'verificado' : 'sin verificar (falta TURNSTILE_SECRET)'],
    ['Copia al cliente', copia ? 'pedida' : 'no pedida'],
    ['Enlaces en las respuestas', enlaces > MUCHOS_ENLACES ? `${enlaces}, revisar` : enlaces],
    ['Id del navegador', conForma('dispositivo', 36, UUID)],
    ['IP', ip],
    ['Lugar', [cf.city, cf.region, cf.country].filter(Boolean).join(', ')],
    ['Proveedor', cf.asOrganization],
    ['Navegador', limpiar(request.headers.get('user-agent'), 300)],
    ['Sistema', [plataforma, movil].filter(Boolean).join(', ')],
    ['Pantalla', conForma('pantalla', 30, /^\d{2,5}×\d{2,5}( · táctil)?$/)],
    ['Zona horaria', conForma('zona', 60, /^[\w/+-]+$/)],
    ['Idioma', conForma('idioma', 35, /^[a-z]{2,3}(-[a-z0-9]{1,8})*$/i)],
  ]
  return lineas
    .filter(([, valor]) => valor !== undefined && valor !== '')
    .map(([nombre, valor]) => `${nombre}: ${valor}`)
    .join('\n')
}

// El logo que se subió: lo que dice el correo y, si se acepta, el adjunto, con
// un nombre puesto aquí (el del archivo lo escribió quien lo subió).
async function leerLogo(archivo, referencia) {
  if (!(archivo instanceof File) || !archivo.size) return null
  const rechazo = { texto: 'Llegó un archivo que no pudimos leer: no es de un formato aceptado, pesa demasiado o trae código.' }
  if (archivo.size > ARCHIVO_BRIEF.tope) return rechazo
  const bytes = new Uint8Array(await archivo.arrayBuffer())
  const tipo = tipoDeArchivo(bytes)
  if (!tipo || (tipo.ext === 'svg' && SVG_CON_CODIGO.test(new TextDecoder().decode(bytes)))) return rechazo
  return {
    texto: `${tipo.ext.toUpperCase()} de ${peso(bytes.length)}, recibido`,
    adjunto: { nombre: `logo-${referencia}.${tipo.ext}`, bytes },
  }
}

export async function manejarBrief(request, env) {
  if (request.method !== 'POST') return noPermitido()
  if (!esMismoOrigen(request)) return responder(request, MENSAJES.fallo, 403)

  // `ip` también la usa Turnstile. En producción Cloudflare siempre manda la
  // cabecera; 'sin-ip' solo aparece en local.
  const ip = request.headers.get('cf-connecting-ip') ?? 'sin-ip'
  if (!(await dentroDelLimite(env.LIMITE_BRIEF, ip, 'brief'))) return responder(request, MENSAJES.demasiados, 429)

  const datos = await leerFormulario(request, TOPE_CUERPO)
  if (!datos) return responder(request, MENSAJES.invalido, 400)

  // Trampa y apuro: se acepta en silencio y no se manda nada. Decirle al
  // robot que falló solo le enseña a reintentar. Sin el tiempo, en cambio, el
  // brief se envió sin JavaScript (brief.js lo escribe), y se dice.
  if (limpiar(datos.get('hp_campo'), 200)) return responder(request, MENSAJES.silencio, 200)
  if (!limpiar(datos.get('transcurrido'), 20)) return responder(request, MENSAJES.sinJavascript, 400)
  const transcurrido = Number(datos.get('transcurrido'))
  if (!(transcurrido >= TIEMPO_MINIMO)) return responder(request, MENSAJES.silencio, 200)

  const nombre = normalizarNombre(limpiar(datos.get('nombre'), LIMITES_BRIEF.nombre))
  const correo = limpiar(datos.get('correo'), LIMITES_BRIEF.correo)
  const telefono = limpiar(datos.get('telefono'), LIMITES_BRIEF.telefono)
  const correoValido = !correo || CORREO_VALIDO.test(correo)
  const telefonoValido = !telefono || TELEFONO_VALIDO.test(telefono)
  if (!nombre || caracterInvalido(nombre) || !(correo || telefono) || !correoValido || !telefonoValido) {
    return responder(request, MENSAJES.invalido, 400)
  }

  if (!(await pasaTurnstile(limpiar(datos.get('cf-turnstile-response'), 4096), ip, env, TURNSTILE_ACCION_BRIEF))) {
    return responder(request, MENSAJES.fallo, 403)
  }
  // `pasaTurnstile` deja pasar sin secreto (en local). La copia no.
  const verificado = Boolean(env.TURNSTILE_SECRET)

  const empresa = limpiar(datos.get('empresa'), LIMITES_BRIEF.texto)
  const soloSitio = datos.get('recorrido') === 'sitio'
  const titulo = soloSitio ? BRIEF.nombreSoloSitio : BRIEF.nombre
  const quiereCopia = datos.get('copia') === 'si' && Boolean(correo)
  const referencia = `B-${new Date().toISOString().slice(2, 10).replaceAll('-', '')}-${crypto.randomUUID().slice(0, 4).toUpperCase()}`
  const logo = await leerLogo(datos.get('logo_archivo'), referencia)
  const pasos = respuestasPorPaso(datos, new Map(logo ? [['logo_archivo', logo]] : []), soloSitio)
  const respuestas = pasosEnTexto(pasos)
  const fecha = new Intl.DateTimeFormat('es-CL', { dateStyle: 'long', timeZone: 'America/Santiago' }).format(Date.now())
  const pdf = await adjuntoPdf({ titulo, nombre, empresa, correo, telefono, referencia, fecha, pasos })

  const llego = await enviarCorreo(
    env,
    {
      para: CORREO_DE_CONTACTO,
      // Responder al correo contesta a quien llenó el brief.
      responderA: correo,
      asunto: [titulo, nombre, empresa, referencia].filter(Boolean).join(' · '),
      texto: [
        `${titulo} de ${nombre}${empresa ? `, ${empresa}` : ''}`,
        [correo && `Correo: ${correo}`, telefono && `WhatsApp o teléfono: ${telefono}`].filter(Boolean).join('\n'),
        pdf ? 'Las respuestas van en el PDF adjunto.' : respuestas,
        `— ENVÍO Y DISPOSITIVO —\n${envioYDispositivo(request, datos, {
          referencia,
          ip,
          transcurrido,
          verificado,
          copia: quiereCopia,
          enlaces: (respuestas.match(/https?:\/\/|www\./gi) ?? []).length,
        })}`,
      ].join('\n\n\n'),
      adjuntos: [pdf, logo?.adjunto].filter(Boolean),
    },
    'brief'
  )
  if (!llego) return responder(request, MENSAJES.fallo, 502)

  const copia =
    quiereCopia &&
    verificado &&
    (await enviarCorreo(
      env,
      {
        para: correo,
        responderA: CORREO_DE_CONTACTO,
        asunto: `Tu ${titulo.toLowerCase()} para Volutus · ${referencia}`,
        texto: [
          `Hola, ${nombre}:`,
          `Esta es una copia de tu ${titulo.toLowerCase()} para Volutus (referencia ${referencia}). Lo leemos con calma y te escribimos para conversarlo. Si quieres sumar algo, responde este correo.`,
          'Si no llenaste este formulario, ignora este correo.',
          pdf ? 'Tus respuestas van en el PDF adjunto.' : respuestas,
          '—\nVolutus · volutus.cl',
        ].join('\n\n'),
        adjuntos: pdf ? [pdf] : [],
      },
      'brief'
    ))

  const mensaje = copia
    ? `Te mandamos una copia a ${correo}. Tu número de referencia es ${referencia}.`
    : quiereCopia
      ? `Tu brief nos llegó, pero no pudimos mandarte la copia por correo. Tu número de referencia es ${referencia}.`
      : `Tu número de referencia es ${referencia}.`
  // La referencia también va aparte: brief.js borra lo guardado solo si llega.
  return responder(request, mensaje, 200, { referencia })
}
