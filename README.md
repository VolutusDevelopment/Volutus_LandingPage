# Volutus — Landing Page

Landing page de Volutus, construida con React y Vite, con pre-renderizado estático para SEO y rendimiento.


## Stack

- React 19 — solo en build: se usa como motor de plantillas para el prerender.
- Vite 7
- CSS puro (tokens y componentes en [DESIGN.md](DESIGN.md); decisiones en [DESIGN-BRIEF.md](DESIGN-BRIEF.md))
- JavaScript vanilla en el cliente ([src/client.js](src/client.js))
- Cloudflare Workers: sirve `dist/` y atiende el formulario ([worker/index.js](worker/index.js))

## Arquitectura

En producción **React no se envía al navegador**. El script de build:

1. `vite build` — genera el bundle cliente en `dist/`.
2. `vite build --ssr src/entry-server.jsx --outDir .prerender` — genera el bundle SSR en `.prerender/`.
3. `node scripts/prerender.mjs` — usa `dist/index.html` como plantilla y escribe
   un HTML por cada página de [src/lib/meta.js](src/lib/meta.js), con su
   `<head>`, el HTML de React y el CSS incrustado. Genera también `sitemap.xml`,
   `_headers` y `_redirects`.

Las páginas son `/`, `/nosotros`, `/privacidad`, `/ley21719` (la Ley 21.719
explicada para un negocio), las de error —la 404 y la de los 5xx, en `/500`— y
`/patos`, el juego al que lleva el pato que sale a nadar en el mar del pie al
minuto de visita. `/404` y `/500` llevan `noindex`; `/patos` es indexable y
aparece en el sitemap. `/brief-web` es el brief de marca y sitio web que Volutus
le manda por link a un cliente y al que lleva «Cuéntanos tu proyecto» en la
página de desarrollo web: lleva `noindex` y no va al sitemap. En las páginas de error el juego se carga al pulsar
«Jugar»; en `/patos` comienza automáticamente. La portada se compone de
Portada, Servicios, Proyectos y Contacto; no tiene sección de métricas. Agregar
una página es una entrada en `PAGINAS` (meta.js) y otra en `COMPONENTES`
(paginas/rutas.js).

Los servicios tienen su índice en `/servicios`
([src/paginas/IndiceDeServicios.jsx](src/paginas/IndiceDeServicios.jsx)), bajo
la nube, con cada servicio en el color de su card, su glifo, su nombre y su
titular, y cada servicio con `ruta` en
[src/lib/servicios.js](src/lib/servicios.js) tiene su página bajo él
(`/servicios/desarrollo-web`, `/servicios/tiendas-online`,
`/servicios/desarrollo-software-a-medida`, `/servicios/agentes-ia`,
`/servicios/automatizacion-procesos`, `/servicios/sistemas-de-gestion` y
`/servicios/prospeccion-de-clientes`). Las direcciones viejas, en la raíz,
redirigen con un 301 (`_redirects`, que escribe el prerender), igual que toda
dirección con barra final (`/privacidad/`) a la misma sin ella. El marco es uno,
[src/paginas/Servicio.jsx](src/paginas/Servicio.jsx), con la escena de su
cabecera en [src/components/Pieza.jsx](src/components/Pieza.jsx); lo de en medio
es de cada servicio, en [src/paginas/servicios/](src/paginas/servicios/), que
cuenta lo que incluye con la forma de lo que entrega y ordena a su manera las
piezas que comparten (`Bloques.jsx`). El contenido va en
[src/data/paginas-de-servicio.js](src/data/paginas-de-servicio.js). Lleva el
color de su servicio y termina en el formulario, con el servicio ya
marcado.

Las guías viven en `/articulos/…`, las firma Volutus y tienen su índice en
`/articulos`. Las opiniones, que firma un socio, son otra sección: su índice
es `/opiniones` y cada una vive en `/opiniones/…`. Publicar una de las dos es: su entrada en `PAGINAS` con
`publicada` (y `servicios`, para sugerir una guía en esas páginas de servicio,
o `autor`, si es una opinión), su cuerpo en `src/paginas/articulos/` envuelto
en `<Articulo>`, su línea en `COMPONENTES`, su tarjeta con `pnpm og` y su
enlace en `public/llms.txt`. El índice, el sitemap y los datos estructurados
salen solos.

**La página de los 5xx no se sirve todavía.** Cloudflare sirve el sitio y el
Worker solo atiende `/api/*`, así que un 5xx que vea un visitante lo genera
Cloudflare, y solo Cloudflare puede reemplazar su página: con una
[Custom Error Rule](https://developers.cloudflare.com/rules/custom-errors/), que
pide plan Pro (la zona está en Free). Al pasar a Pro: en Rules → Custom Errors,
crear un asset desde `https://volutus.cl/500` y una regla que lo sirva cuando el
código de respuesta sea 500 o mayor. Cloudflare incrusta el CSS y el JS en el
asset; el texto y el cielo se ven igual, pero hay que comprobar que la nube y
el juego arranquen, porque el juego se descarga con una ruta relativa.

El JS del cliente engancha sobre el HTML prerenderizado: valida y envía el
formulario, rota el titular, marca el servicio que se ve, abre las fichas de
proyectos, actualiza la barra al desplazarse y mueve los lienzos de nube y mar.
En las páginas de error, «Jugar» descarga el juego de los patos
([src/comportamiento/patos.js](src/comportamiento/patos.js)) al pulsarlo y deshace la volutus en cúmulos
mientras se juega; en `/patos` la partida empieza automáticamente. El formulario
envía a
`POST /api/contacto`, que el Worker reenvía por correo con Resend. El endpoint
acepta cinco envíos por minuto por IP (binding `LIMITE_CONTACTO` en
[wrangler.jsonc](wrangler.jsonc)); el sexto recibe 429 con el correo directo.

El brief ([src/paginas/Brief.jsx](src/paginas/Brief.jsx), preguntas en
[src/lib/brief/](src/lib/brief/)) es un solo formulario partido en pantallas
por ancla (`#paso-1`…): el CSS muestra la del ancla con `:target`, así que el
«atrás» del navegador retrocede un paso. [src/comportamiento/brief/brief.js](src/comportamiento/brief/brief.js), que solo
baja en esa página, guarda las respuestas en el navegador mientras se llenan,
pide nombre y un contacto, arma la revisión y envía a `POST /api/brief`
([worker/brief.js](worker/brief.js)). El Worker valida cada respuesta según su
pregunta, manda el brief a contacto@volutus.cl con los datos del envío (IP,
lugar, navegador, pantalla, id al azar del navegador y tiempo de llenado), con
el logo que se subió adjunto si sus bytes son de un formato aceptado (hasta 5
MB, y un SVG sin código), y, si se pidió y Turnstile se verificó, una copia al
cliente, sin el adjunto. Los bocetos de cada estilo se abren en un visor dentro
del brief, un iframe del mismo sitio (por eso la política permite `frame-src`
y `frame-ancestors` a `'self'`). Defensas: Turnstile
con su propia acción, trampa, menos de 8 s descarta en silencio y dos envíos
por minuto por IP (`LIMITE_BRIEF`). Lo que comparten los dos formularios del
Worker vive en [worker/comun.js](worker/comun.js).

Las cabeceras de seguridad viven en [src/lib/seguridad.js](src/lib/seguridad.js):
el prerender las escribe en `dist/_headers` y el Worker las pone en sus
respuestas.

En desarrollo el root llega vacío y React monta la portada en el navegador
(`src/dev.jsx`); Vite elimina ese bloque del bundle de producción.

## Comandos

```bash
pnpm install                    # instalar dependencias
pnpm dev                        # servidor de desarrollo (todas las páginas)
pnpm build                      # build de producción + pre-render
pnpm preview                    # vista previa del build de dist/
pnpm og                         # generar tarjetas Open Graph
pnpm iconos                     # generar iconos
npx wrangler dev                # sitio construido con el Worker, en :8787
pnpm verificar                  # medidas, enlaces, foco y WebMCP contra tests/referencia.json
```

`pnpm preview` requiere un build previo. `wrangler dev` sirve el sitio construido y atiende el Worker en :8787. `pnpm verificar` necesita Chromium y WebKit de Playwright y `wrangler dev` corriendo.

## Estructura

```
index.html              # plantilla de todas las páginas
scripts/
  prerender.mjs         # un HTML por página, sitemap.xml y _headers
  verificar.mjs         # verificación con Playwright
src/
  main.js, client.js    # entrada en el navegador y arranque de cada comportamiento
  dev.jsx               # React en el navegador, solo en desarrollo
  entry-server.jsx      # el render del prerender
  comportamiento/       # el JavaScript del navegador, uno por pieza (barra, nubes, ola…)
    brief/              # el brief, su visor de bocetos, su logo y el aviso para volver
    operacion-venganza/ # el juego y su combate
  paginas/              # Inicio, Nosotros, Privacidad, Ley21719, Servicio, Articulos y las de error (404 y 5xx)
    articulos/          # el cuerpo de cada artículo
    servicios/          # el cuerpo de cada página de servicio, con su CSS
  components/           # secciones con su CSS
  data/                 # proyectos y contenido de las páginas de servicio
  lib/                  # lo que comparten el prerender, el Worker y los scripts: metadatos, servicios, seguridad, marca
    brief/              # preguntas, reglas y bocetos del brief
    operacion-venganza/ # escenas, niveles, cazas y pantallas de carga del juego
  styles/               # tokens y base (index.css) + orden de la cascada (main.css)
worker/
  index.js              # POST /api/contacto y el enrutado
  brief.js              # POST /api/brief
  comun.js              # lo que comparten los dos formularios
public/
  fonts/                # Geist, Geist Mono, Archivo itálica y las del brief y sus bocetos
  image/                # og/, socios/, proyectos/, articulos/, nosotros/, iconos/, brief/ y bocetos/
  grabados/             # la nube y el mar en video
  brief/                # los bocetos del brief y sus muestras
  operacion-venganza/   # los sprites del juego: escenaN/, combate/ y cargas/
  robots.txt, llms.txt, .well-known/security.txt
```

## SEO

- HTML completo prerenderizado (sin depender de JS para indexar).
- Meta description, canonical, Open Graph, Twitter Card y JSON-LD por página,
  desde [src/lib/meta.js](src/lib/meta.js): cada servicio es un `Service` con
  su `FAQPage`, y cada artículo un `Article` con su `BreadcrumbList`.
- `sitemap.xml` contiene las páginas indexables; `/404`, `/500` y `/brief-web` llevan `noindex`, mientras que `/patos` es indexable y aparece en el sitemap.
  Cada URL lleva `<lastmod>` desde `actualizada` en meta.js: hay que moverla
  al cambiar el contenido de la página.
- `robots.txt` deja leer, citar y entrenar a buscadores y agentes de IA
  (`Content-Signal: search=yes, ai-input=yes, ai-train=yes`) y solo cierra
  `/api/`. Cloudflare sigue la misma política: AI Crawl Control no bloquea a
  ningún rastreador y el `robots.txt` gestionado está apagado, así que se sirve
  el del repo.
- Imágenes con `srcset`, dimensiones explícitas y `loading="lazy"` fuera del
  viewport inicial.
