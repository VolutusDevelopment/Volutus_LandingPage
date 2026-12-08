// Prerender: convierte cada página declarada en src/lib/meta.js en un HTML
// completo dentro de dist/. Corre después de `vite build --ssr src/entry-server.jsx`
// (ver el script "build" en package.json), que deja el bundle SSR en .prerender/.
//
// Todas las páginas salen de la misma plantilla, el `dist/index.html` que
// construye Vite: llevan el mismo JavaScript y el mismo CSS, así que una sola
// plantilla basta y agregar una página es declararla en PAGINAS y darle su
// componente en entry-server.jsx.
//
// Hace tres cosas por página, y las tres existen para que el navegador reciba
// una sola respuesta con todo dentro:
//
//   1. Inyecta el <head> a partir de PAGINAS, que es la única fuente de los
//      títulos y las descripciones.
//   2. Mete el HTML de React dentro de #root.
//   3. Incrusta el CSS, porque un <link rel="stylesheet"> bloquea el primer
//      pintado con una petición extra.
//
// Escribe también lo que sale de esas fuentes: el favicon de cada servicio,
// desde lib/servicios.js, y al final el sitemap, desde PAGINAS; `_headers`,
// desde lib/seguridad.js, y `_redirects`, desde lib/servicios.js.
import { mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  OPINIONES,
  ORIGEN,
  PAGINAS,
  PAGINAS_DEL_INDICE,
  articulosDePagina,
  canonicalDe,
  inicioDePagina,
  rutaDePagina,
  tarjetaDe,
  tituloCorto,
} from '../src/lib/meta.js'
import { CABECERAS } from '../src/lib/seguridad.js'
import {
  CORREO_DE_CONTACTO,
  FECHA_DE_CONSTITUCION,
  RAZON_SOCIAL,
  RUT,
  WHATSAPP_DE_CONTACTO,
} from '../src/lib/contacto.js'
import { SERVICIOS } from '../src/lib/servicios.js'
import { PAGINAS_DE_SERVICIO } from '../src/data/paginas-de-servicio.js'
import { PROYECTOS } from '../src/data/proyectos.js'
import { SOCIOS, socioDe } from '../src/data/socios.js'
import { ESTIMADOS, desde } from '../src/lib/precios.js'
import { NIVELES, PAGINAS as PARTES_DEL_JUEGO, esDelJuego } from '../src/lib/operacion-venganza/juego.js'
import { ICONO } from '../src/lib/operacion-venganza/cargas.js'

const root = fileURLToPath(new URL('..', import.meta.url))
const dist = `${root}dist/`

const { render, faviconDe } = await import(new URL('../.prerender/entry-server.js', import.meta.url))

const ORGANIZACION = `${ORIGEN}/#organizacion`
// Con su tipo y su nombre donde se la nombra fuera de la portada: un `@id`
// solo se lee como `Thing`, y un buscador no lo sigue hasta otra página.
const VOLUTUS = { '@type': 'Organization', '@id': ORGANIZACION, name: 'Volutus' }

// Un servicio con página la tiene que tener de verdad: si no, la rueda y el
// pie enlazarían a la 404.
for (const { id, ruta } of SERVICIOS) {
  if (ruta && !(PAGINAS[ruta] && PAGINAS_DE_SERVICIO[id])) throw new Error(`prerender: falta la página de ${ruta}`)
}

/** El servicio como entidad: uno solo, que nombran la portada y su página. */
const idDeServicio = (ruta) => `${canonicalDe(ruta)}#servicio`

/**
 * Cada socio es una `Person` con el ancla de su tarjeta en /nosotros: ese es
 * su `@id` y su `url`. Allí se declara entera; la portada (sus fundadores) y
 * los artículos (su autor) la nombran con `firmaDe`, que lleva el nombre
 * porque un buscador no sigue un `@id` hasta otra página.
 */
const idDePersona = (id) => `${canonicalDe('/nosotros')}#${id}`

const nombreDe = ({ nombre, apellidos }) => `${nombre} ${apellidos}`

function firmaDe(socio) {
  return { '@type': 'Person', '@id': idDePersona(socio.id), name: nombreDe(socio), url: idDePersona(socio.id) }
}

/**
 * El autor de un artículo, con lo que un buscador necesita para reconocerlo
 * sin salir de la página: quién es, qué hace y dónde más aparece. Es la misma
 * persona que declara /nosotros (`personaDe`), así que comparte su `@id`.
 */
function autorDeArticulo(socio) {
  const { titulo, rol, foto, perfiles } = socio
  return {
    ...firmaDe(socio),
    image: `${ORIGEN}${foto}`,
    jobTitle: rol,
    description: titulo,
    worksFor: VOLUTUS,
    sameAs: Object.values(perfiles),
  }
}

/** El socio que firma una página, o ninguno: sin `autor`, firma Volutus. */
function autorDe(ruta, { autor }) {
  if (!autor) return null
  const socio = socioDe(autor)
  if (!socio) throw new Error(`prerender: ${ruta} la firma «${autor}», que no está en data/socios.js`)
  return socio
}

/** Los premios de un socio, con el texto de su credencial (data/proyectos.js). */
function premiosDe({ premios }) {
  return premios.map((id) => {
    const { titulo, evento } = PROYECTOS.find((proyecto) => proyecto.id === id).credencial
    return `${titulo}, ${evento}`
  })
}

function personaDe(socio) {
  const { nombre, apellidos, institucion, rol, foto, perfiles } = socio
  return {
    ...firmaDe(socio),
    givenName: nombre,
    familyName: apellidos,
    image: `${ORIGEN}${foto}`,
    jobTitle: rol,
    worksFor: VOLUTUS,
    alumniOf: { '@type': 'CollegeOrUniversity', name: institucion.nombre, url: institucion.url },
    award: premiosDe(socio),
    sameAs: Object.values(perfiles),
  }
}

/** Escapa lo que va dentro de un atributo HTML. */
function atributo(texto) {
  return texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
}

/**
 * El precio de partida del estimado de un servicio (lib/precios.js), en UF,
 * cuyo código ISO 4217 es CLF. Sin IVA, y dice que es un estimado.
 */
function ofertaDe(id) {
  return {
    '@type': 'Offer',
    description: 'Estimado: el precio final depende de lo que necesites y se confirma en la cotización.',
    priceSpecification: {
      '@type': 'PriceSpecification',
      minPrice: desde(ESTIMADOS[id]),
      priceCurrency: 'CLF',
      valueAddedTaxIncluded: false,
    },
  }
}

/**
 * Operación Venganza (lib/operacion-venganza/juego.js) se declara en su primera
 * página como un `VideoGame`, con los pilotos de sus niveles, y cada escena y
 * nivel dice que es parte de él. Solo `VideoGame`: Google no le da resultado
 * enriquecido, y con otro tipo de app pediría valoraciones, que el juego no
 * tiene.
 */
const JUEGO = '/operacion-venganza'
const VIDEOJUEGO = { '@type': 'VideoGame', '@id': `${canonicalDe(JUEGO)}#juego`, name: 'Operación Venganza', url: canonicalDe(JUEGO) }

/** Una escena o un nivel como se nombra en el índice del juego: «Nivel 1: Duck-One». */
const nombreDeParte = ({ numero, nivel, nombre }) => `${nivel ? `Nivel ${nivel}` : `Escena ${numero}`}: ${nombre}`

function videojuego() {
  return {
    ...VIDEOJUEGO,
    description:
      'Un juego de Volutus para el navegador: doce escenas en pixel art y tres niveles en que no se dispara, solo se esquivan los ataques de los pilotos de una armada de patos. Gratis y sin instalar nada, con ratón, teclado o el dedo.',
    image: `${ORIGEN}${tarjetaDe(PAGINAS[JUEGO].archivo)}`,
    inLanguage: 'es-CL',
    genre: 'Bullet hell',
    gamePlatform: 'Navegador web',
    playMode: 'SinglePlayer',
    isAccessibleForFree: true,
    author: VOLUTUS,
    character: Object.values(NIVELES).flatMap(({ FICHAS }) =>
      FICHAS.map(({ quien, papel, caza, personalidad }) => ({
        '@type': 'Person',
        name: quien,
        description: `${papel}, en un ${caza}. ${personalidad}`,
      }))
    ),
    hasPart: Object.entries(PARTES_DEL_JUEGO).map(([ruta, parte]) => ({
      '@type': 'WebPage',
      name: nombreDeParte(parte),
      url: canonicalDe(ruta),
    })),
  }
}

/**
 * La Organization se declara una sola vez, en la portada, y el resto de las
 * páginas la nombran por su `@id`. Repetirla entera en cada URL no la refuerza:
 * obliga a mantener el mismo bloque en varios sitios. Lo mismo cada servicio:
 * su página lo declara y la portada lo nombra.
 *
 * Una página de servicio es su FAQPage, porque sus preguntas van en el HTML,
 * y un artículo, su Article; los dos con la ruta para volver a su índice.
 */
function datosEstructurados(ruta, canonical, datos) {
  const { titulo, descripcion, archivo, publicada, actualizada } = datos
  const pagina = { name: titulo, url: canonical, inLanguage: 'es-CL' }
  const servicio = SERVICIOS.find((s) => s.ruta === ruta)
  if (servicio) {
    const { tipo, preguntas } = PAGINAS_DE_SERVICIO[servicio.id]
    return ldJson([
      {
        '@type': 'Service',
        '@id': idDeServicio(ruta),
        name: tipo,
        serviceType: tipo,
        description: descripcion,
        url: canonical,
        provider: { '@id': ORGANIZACION },
        areaServed: { '@type': 'Country', name: 'Chile' },
        offers: ofertaDe(servicio.id),
      },
      {
        '@type': 'FAQPage',
        ...pagina,
        about: { '@id': idDeServicio(ruta) },
        mainEntity: preguntas.map(({ pregunta, respuesta }) => ({
          '@type': 'Question',
          name: pregunta,
          acceptedAnswer: { '@type': 'Answer', text: respuesta },
        })),
      },
      migas([
        ['Inicio', '/'],
        ['Servicios', '/servicios'],
        [servicio.nombre, ruta],
      ]),
    ])
  }
  if (publicada) {
    const autor = autorDe(ruta, datos)
    return ldJson([
      {
        '@type': 'Article',
        headline: tituloCorto(titulo),
        description: descripcion,
        url: canonical,
        mainEntityOfPage: canonical,
        image: `${ORIGEN}${tarjetaDe(archivo)}`,
        inLanguage: 'es-CL',
        datePublished: publicada,
        dateModified: actualizada,
        author: autor ? autorDeArticulo(autor) : { '@id': ORGANIZACION },
        publisher: { '@id': ORGANIZACION },
      },
      migas([
        ['Inicio', '/'],
        autor ? ['Opiniones', '/opiniones'] : ['Artículos', '/articulos'],
        [tituloCorto(titulo), ruta],
      ]),
    ])
  }
  const parte = PARTES_DEL_JUEGO[ruta]
  if (ruta === JUEGO) return ldJson([videojuego(), { '@type': 'WebPage', ...pagina, mainEntity: { '@id': VIDEOJUEGO['@id'] } }])
  if (parte) {
    return ldJson([
      { '@type': 'WebPage', ...pagina, isPartOf: VIDEOJUEGO },
      migas([
        ['Inicio', '/'],
        ['Operación Venganza', JUEGO],
        [nombreDeParte(parte), ruta],
      ]),
    ])
  }
  // Cada página del índice de artículos lista sus guías, con su lugar en el
  // índice entero.
  const indice = Array.from({ length: PAGINAS_DEL_INDICE }, (_, i) => i + 1).find((n) => rutaDePagina(n) === ruta)
  if (indice) {
    return ldJson([
      { '@type': 'CollectionPage', ...pagina, mainEntity: listaDe(articulosDePagina(indice), inicioDePagina(indice)) },
    ])
  }
  const grafo = {
    '/': [
      { '@type': 'WebSite', name: 'Volutus', url: `${ORIGEN}/`, inLanguage: 'es-CL' },
      {
        // ProfessionalService dice que esto se contrata; el catálogo nombra los
        // mismos servicios que la sección de la página.
        '@type': ['Organization', 'ProfessionalService'],
        '@id': ORGANIZACION,
        name: 'Volutus',
        legalName: RAZON_SOCIAL,
        taxID: RUT,
        url: `${ORIGEN}/`,
        logo: `${ORIGEN}/apple-touch-icon.png`,
        description: 'Empresa de desarrollo de software en Chile.',
        foundingDate: FECHA_DE_CONSTITUCION,
        founder: SOCIOS.map(firmaDe),
        email: CORREO_DE_CONTACTO,
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'customer service',
          email: CORREO_DE_CONTACTO,
          ...(WHATSAPP_DE_CONTACTO && { telephone: `+${WHATSAPP_DE_CONTACTO}` }),
          areaServed: 'CL',
          availableLanguage: 'es',
        },
        // La ciudad y no la calle: el domicilio legal es una casa particular.
        address: { '@type': 'PostalAddress', addressLocality: 'Santiago', addressCountry: 'CL' },
        areaServed: 'CL',
        sameAs: ['https://github.com/VolutusDevelopment'],
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Servicios',
          itemListElement: SERVICIOS.map(({ nombre, texto, ruta: enlace }) => ({
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              ...(enlace && { '@id': idDeServicio(enlace), url: canonicalDe(enlace) }),
              name: nombre.replace(/­/g, ''),
              description: texto,
            },
          })),
        },
      },
    ],
    '/nosotros': [{ '@type': 'AboutPage', ...pagina, about: { '@id': ORGANIZACION } }, ...SOCIOS.map(personaDe)],
    '/opiniones': [
      { '@type': 'CollectionPage', ...pagina, mainEntity: listaDe(OPINIONES) },
      migas([
        ['Inicio', '/'],
        ['Opiniones', '/opiniones'],
      ]),
    ],
    '/servicios': [
      {
        '@type': 'CollectionPage',
        ...pagina,
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: SERVICIOS.map(({ nombre, ruta: destino, enlace }, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: nombre,
            url: canonicalDe(destino ?? enlace),
          })),
        },
      },
    ],
  }[ruta] ?? [{ '@type': 'WebPage', ...pagina }]

  return ldJson(grafo)
}

/** El camino desde la portada hasta la página, como `[nombre, ruta]`. */
function migas(camino) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: camino.map(([name, destino], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: canonicalDe(destino),
    })),
  }
}

/** Unos artículos como lista, numerada desde `desde + 1`. */
function listaDe(articulos, desde = 0) {
  return {
    '@type': 'ItemList',
    itemListElement: articulos.map((articulo, i) => ({
      '@type': 'ListItem',
      position: desde + i + 1,
      name: tituloCorto(articulo.titulo),
      url: canonicalDe(articulo.ruta),
    })),
  }
}

function ldJson(grafo) {
  return `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': grafo,
  })}</script>`
}

function cabecera(ruta, pagina) {
  const { titulo, descripcion, publicada, actualizada, indexar = true } = pagina
  const t = atributo(titulo)
  const d = atributo(descripcion)
  const basicas = [`<title>${t}</title>`, `<meta name="description" content="${d}" />`]

  // Las páginas de error no tienen URL propia ni vida en buscadores: título,
  // descripción y la orden de no indexarlas. Sin canonical, sin tarjeta para
  // compartir.
  if (!indexar) return [...basicas, `<meta name="robots" content="noindex" />`].join('\n    ')

  const canonical = canonicalDe(ruta)
  const conTarjeta = PAGINAS[pagina.tarjeta] ?? pagina
  const imagen = `${ORIGEN}${tarjetaDe(conTarjeta.archivo)}`
  const alt = atributo(conTarjeta.tarjetaAlt ?? `El logotipo de Volutus sobre fondo blanco y el título «${tituloCorto(conTarjeta.titulo)}».`)
  // Una página con `publicada` es un artículo también para quien la comparte:
  // con sus fechas y, si la firma un socio, su autor.
  const autor = publicada && autorDe(ruta, pagina)
  const tipo = publicada
    ? [
        `<meta property="og:type" content="article" />`,
        `<meta property="article:published_time" content="${publicada}" />`,
        `<meta property="article:modified_time" content="${actualizada}" />`,
        ...(autor
          ? [
              `<meta name="author" content="${atributo(nombreDe(autor))}" />`,
              `<meta property="article:author" content="${idDePersona(autor.id)}" />`,
              `<meta name="twitter:label1" content="Escrito por" />`,
              `<meta name="twitter:data1" content="${atributo(nombreDe(autor))}" />`,
            ]
          : []),
      ]
    : [`<meta property="og:type" content="website" />`]
  return [
    ...basicas,
    `<link rel="canonical" href="${canonical}" />`,
    ...tipo,
    `<meta property="og:site_name" content="Volutus" />`,
    `<meta property="og:title" content="${t}" />`,
    `<meta property="og:description" content="${d}" />`,
    `<meta property="og:url" content="${canonical}" />`,
    `<meta property="og:locale" content="es_CL" />`,
    `<meta property="og:image" content="${imagen}" />`,
    `<meta property="og:image:type" content="image/jpeg" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${alt}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${t}" />`,
    `<meta name="twitter:description" content="${d}" />`,
    `<meta name="twitter:image" content="${imagen}" />`,
    `<meta name="twitter:image:alt" content="${alt}" />`,
    datosEstructurados(ruta, canonical, pagina),
  ].join('\n    ')
}

const plantilla = readFileSync(`${dist}index.html`, 'utf8')
for (const marcador of ['<!--meta-->', '<div id="root"></div>']) {
  if (!plantilla.includes(marcador)) throw new Error(`prerender: falta ${marcador} en index.html`)
}

// El CSS es el mismo archivo para todas las páginas, así que se lee una vez y
// se borra al final: incrustarlo en cada una y dejar además el archivo suelto
// sería servir los mismos bytes dos veces.
const enlace = plantilla.match(/<link rel="stylesheet"[^>]*href="\/(assets\/[^"]+\.css)"[^>]*>/)
if (!enlace) throw new Error('prerender: no se encontró el <link rel="stylesheet"> en index.html')
const css = readFileSync(`${dist}${enlace[1]}`, 'utf8').trim()

// Cada página de servicio lleva en la pestaña el glifo de su card sobre su
// color (`faviconDe`), en vez de la ola. El ICO y el ícono del iPhone siguen
// siendo los del sitio. Las de Operación Venganza llevan a Duky en pixeles
// (`ICONO`): un PNG en lugar del ICO y del SVG, para que Safari también lo
// muestre.
const ICO = '<link rel="icon" href="/favicon.ico" sizes="32x32" />'
const FAVICON = '<link rel="icon" href="/favicon.svg" type="image/svg+xml" />'
if (!plantilla.includes(ICO) || !plantilla.includes(FAVICON)) throw new Error('prerender: falta el favicon ICO o SVG en index.html')
const servicioDeRuta = new Map(SERVICIOS.filter(({ ruta }) => ruta).map((servicio) => [servicio.ruta, servicio]))
mkdirSync(`${dist}iconos`, { recursive: true })
for (const servicio of servicioDeRuta.values()) writeFileSync(`${dist}iconos/${servicio.id}.svg`, faviconDe(servicio))

const ico = (ruta) => (esDelJuego(ruta) ? `<link rel="icon" href="${ICONO.ruta}" sizes="${ICONO.lado}x${ICONO.lado}" type="image/png" />` : ICO)

function favicon(ruta) {
  if (esDelJuego(ruta)) return ''
  const servicio = servicioDeRuta.get(ruta)
  return servicio ? `<link rel="icon" href="/iconos/${servicio.id}.svg" type="image/svg+xml" />` : FAVICON
}

// Y el fondo del documento y `theme-color` en su color, el de su cabecera: es
// lo que se ve al rebotar el scroll arriba y lo que Safari pinta bajo la hora
// cuando no tiene la página detrás (ver `html` en index.css).
const RAIZ = '<html lang="es-CL">'
const CIELO = '<meta name="theme-color" content="#1976cc" />'
if (!plantilla.includes(RAIZ) || !plantilla.includes(CIELO)) throw new Error('prerender: falta <html> o theme-color en index.html')

function raiz(ruta) {
  const servicio = servicioDeRuta.get(ruta)
  return servicio ? `<html lang="es-CL" style="--fondo-de-arriba: ${servicio.color}">` : RAIZ
}

function cielo(ruta) {
  const color = servicioDeRuta.get(ruta)?.color ?? PAGINAS[ruta].fondo
  return color ? `<meta name="theme-color" content="${color}" />` : CIELO
}

// Los reemplazos van como función para que el texto entre literal: como cadena,
// un `$&` o un `$'` dentro del CSS o del HTML se interpretaría como patrón.
for (const [ruta, pagina] of Object.entries(PAGINAS)) {
  const html = plantilla
    .replace('<!--meta-->', () => cabecera(ruta, pagina))
    .replace(ICO, () => ico(ruta))
    .replace(FAVICON, () => favicon(ruta))
    .replace(RAIZ, () => raiz(ruta))
    .replace(CIELO, () => cielo(ruta))
    .replace('<div id="root"></div>', () => `<div id="root">${render(ruta)}</div>`)
    .replace(enlace[0], () => `<style>${css}</style>`)

  mkdirSync(dirname(`${dist}${pagina.archivo}`), { recursive: true })
  writeFileSync(`${dist}${pagina.archivo}`, html)
  console.log(`prerender: ${pagina.archivo} (${ruta})`)
}

const urls = Object.entries(PAGINAS)
  .filter(([, { indexar = true }]) => indexar)
  .map(([ruta, { actualizada }]) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(actualizada ?? '')) throw new Error(`prerender: ${ruta} necesita actualizada (AAAA-MM-DD)`)
    return `  <url><loc>${canonicalDe(ruta)}</loc><lastmod>${actualizada}</lastmod></url>`
  })
writeFileSync(
  `${dist}sitemap.xml`,
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
)

// Cloudflare lee `_headers` de la raíz de los assets y no lo sirve como archivo.
// Lo que va en /assets/ lleva el hash de su contenido en el nombre, así que
// puede quedarse en caché para siempre: si cambia, cambia de nombre.
// llms.txt lleva tildes y Cloudflare lo sirve como `text/plain` sin charset,
// que algunos clientes (`requests` de Python) leen como Latin-1.
// Los bocetos del brief (public/brief/bocetos/) son páginas sueltas, fuera del
// prerender: su `noindex` va también en la cabecera, por si un buscador llega
// a ellas por un enlace compartido.
const reglas = Object.entries(CABECERAS).map(([nombre, valor]) => `  ${nombre}: ${valor}`)
writeFileSync(
  `${dist}_headers`,
  `/*\n${reglas.join('\n')}\n\n/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n\n/llms.txt\n  Content-Type: text/plain; charset=utf-8\n\n/brief/bocetos/*\n  X-Robots-Tag: noindex, nofollow\n`
)

// Las páginas de servicio vivían en la raíz (/desarrollo-web) hasta que
// pasaron bajo /servicios: el enlace viejo, guardado o compartido, sigue
// llegando a su página, y el buscador le traspasa lo ganado a la nueva.
const traslados = SERVICIOS.filter(({ ruta }) => ruta).map(
  ({ ruta }) => `${ruta.replace(/^\/servicios/, '')} ${ruta} 301`
)
// Las opiniones vivían bajo /articulos y pasaron a /opiniones. La primera la
// reemplazó otra, con su propia dirección: quien llegue por el enlace viejo
// cae en la que tomó su lugar.
traslados.push(
  '/articulos/opiniones /opiniones 301',
  '/articulos/ia-en-la-formula-1 /opiniones/ia-en-la-formula-1 301',
  '/articulos/lo-que-la-ia-cambia /opiniones/ia-en-la-formula-1 301'
)
// El brief para clientes se llamaba /brief: el link que ya se mandó sigue
// llegando al formulario.
traslados.push('/brief /brief-web 301')
// Las escenas de Operación Venganza iban por número, con huecos donde van los
// niveles (/escena-2 … /escena-16). Ahora van del 1 al 12 y su página lleva
// el nombre de la escena.
traslados.push(
  '/operacion-venganza/escena-2 /operacion-venganza/patoon-4 301',
  '/operacion-venganza/escena-3 /operacion-venganza/despegue 301',
  '/operacion-venganza/escena-5 /operacion-venganza/regreso 301',
  '/operacion-venganza/escena-6 /operacion-venganza/entrada 301',
  '/operacion-venganza/escena-9 /operacion-venganza/retirada 301',
  '/operacion-venganza/escena-10 /operacion-venganza/la-ultima-opcion 301',
  '/operacion-venganza/escena-11 /operacion-venganza/preparativos 301',
  '/operacion-venganza/escena-13 /operacion-venganza/la-sala-de-mando 301',
  '/operacion-venganza/escena-14 /operacion-venganza/ultimo-ataque 301',
  '/operacion-venganza/escena-15 /operacion-venganza/el-regreso-del-fantasma 301',
  '/operacion-venganza/escena-16 /operacion-venganza/desolacion 301'
)
// Las fotos iban sueltas en /image y ahora van por tema. Las que un buscador
// pudo indexar (socios, proyectos, artículos y la de Nosotros) llevan a su
// lugar nuevo. Llevan comodín, así que van después de las reglas fijas.
traslados.push(
  ...['Diego', 'Rodrigo'].map((nombre) => `/image/${nombre}* /image/socios/${nombre}:splat 301`),
  '/image/ponlenota* /image/proyectos/ponlenota:splat 301',
  ...['antonelli-mexico-2026', 'fw14b-1992', 'limites-de-pista', 'monaco-'].map(
    (nombre) => `/image/${nombre}* /image/articulos/${nombre}:splat 301`
  ),
  '/image/morning-glory* /image/nosotros/morning-glory:splat 301'
)
// La dirección canónica no lleva barra final. Cloudflare ya manda /privacidad/
// a /privacidad, pero con un 307, que es temporal y el buscador no consolida;
// `_redirects` corre antes y lo hace con un 301. Va al final porque Cloudflare
// pide las reglas con comodín después de las fijas.
writeFileSync(`${dist}_redirects`, `${traslados.join('\n')}\n/*/ /:splat 301\n`)

rmSync(`${dist}${enlace[1]}`)
rmSync(`${root}.prerender`, { recursive: true, force: true })
