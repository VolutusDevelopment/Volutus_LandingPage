import { PROYECTOS } from '../data/proyectos.js'
import LogoProyecto from './LogoProyecto.jsx'
import Podio from './Podio.jsx'

/**
 * Índice de obra (DESIGN-BRIEF §4, bloque 2). La página sigue en blanco y el
 * color vive en las tarjetas: cada proyecto va entero en el estilo de su marca
 * (`obra-<id>` en Proyectos.css), con un escenario propio detrás de su
 * captura, y los logros con jurado externo suben a un podio en pixel art
 * (Podio.jsx): es lo único validado por un tercero.
 *
 * Todas las tarjetas tienen la misma forma: el producto en su ventana, el
 * nombre, qué es, el resumen y dónde abrirlo. Cada proyecto pinta solo los
 * enlaces que tiene; uno sin ninguno no llega hasta aquí (lo filtra el
 * archivo de datos, donde está la regla).
 */

const TAMANO_CAPTURA = '(min-width: 1680px) 460px, (min-width: 1280px) 28vw, (min-width: 640px) 45vw, 90vw'

/**
 * El producto en una ventana de navegador, con su dirección arriba. El video
 * va encima de la captura, que es su primer cuadro, y corre mientras el ratón
 * o el foco están en la tarjeta (vitrina.js). Pasan bajo la barra con su luz
 * propia: la barra la lee en cada punto (`data-fondo`, ver barra.js).
 */
function Vitrina({ captura, video, sitio }) {
  return (
    <div className="vitrina">
      <div className="vitrina-ventana">
        <span className="vitrina-direccion" aria-hidden="true">
          <i />
          {sitio && new URL(sitio).host}
        </span>
        <div className="vitrina-pantalla">
          <img
            data-fondo=""
            src={captura.src}
            srcSet={captura.srcSet}
            sizes={TAMANO_CAPTURA}
            width={captura.ancho}
            height={captura.alto}
            alt={captura.alt}
            loading="lazy"
            decoding="async"
          />
          {video && (
            <video className="vitrina-video" src={video} data-fondo="" muted loop playsInline preload="none" aria-hidden="true" />
          )}
        </div>
      </div>
    </div>
  )
}

const ICONOS = {
  sitio: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3Z" />
    </>
  ),
  repositorio: <path d="m8 7-5 5 5 5M16 7l5 5-5 5" />,
}

const TEXTOS = {
  sitio: 'Visitar sitio',
  repositorio: 'Ver código',
}

/**
 * Dónde se abre la obra, con el mismo formato en todas las tarjetas: una
 * píldora por enlace, con su ícono, en una sola línea y con el mismo texto
 * (la dirección del sitio ya va en la barra de su ventana). El enlace al sitio,
 * además, estira su `::after` sobre la tarjeta entera (`obra-abrir`):
 * tocarla en cualquier punto abre el producto.
 */
function Enlaces({ proyecto }) {
  return (
    <ul className="obra-enlaces">
      {['sitio', 'repositorio']
        .filter((clave) => proyecto[clave])
        .map((clave) => (
          <li key={clave}>
            <a
              href={proyecto[clave]}
              target="_blank"
              rel="noopener"
              className={`obra-enlace${clave === 'sitio' ? ' obra-abrir' : ''}`}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">{ICONOS[clave]}</svg>
              {TEXTOS[clave]}
              <svg className="obra-flecha" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 17 17 7M9 7h8v8" />
              </svg>
            </a>
          </li>
        ))}
    </ul>
  )
}

/** Las fotos sin fondo que van sobre la tarjeta. Son adorno. */
function Recortes({ proyecto }) {
  return proyecto.recortes.map(({ id, ancho, alto, chica }) => {
    const archivo = `/image/proyectos/${proyecto.id}-${id}`
    return (
      <img
        key={id}
        className={`recorte recorte-${id}`}
        src={`${archivo}-chica.webp`}
        srcSet={`${archivo}-chica.webp ${chica}w, ${archivo}-grande.webp ${ancho}w`}
        sizes={`(min-width: 1280px) ${Math.round(ancho / 3)}px, ${chica / 3}px`}
        width={ancho}
        height={alto}
        alt=""
        loading="lazy"
        decoding="async"
      />
    )
  })
}

function Obra({ proyecto }) {
  const { id, zona = 'plano', captura } = proyecto
  return (
    <li className={`obra obra-${id} zona-${zona} entra`} id={id}>
      {captura && <Vitrina captura={captura} video={proyecto.video} sitio={proyecto.sitio} />}
      <div className="obra-texto">
        <div className="obra-nombre">
          <LogoProyecto proyecto={proyecto} />
          <div>
            <h3>{proyecto.nombre}</h3>
            {proyecto.tipo && <p className="obra-tipo">{proyecto.tipo}</p>}
          </div>
        </div>
        <p className="obra-resumen">{proyecto.resumen}</p>
        <Enlaces proyecto={proyecto} />
      </div>
      {proyecto.recortes && <Recortes proyecto={proyecto} />}
    </li>
  )
}

export default function Proyectos() {
  const destacados = PROYECTOS.filter((p) => p.destacado)
  const obras = PROYECTOS.filter((p) => !p.destacado)

  return (
    <section id="proyectos" className="seccion zona-cielo proyectos">
      <div className="contenedor">
        <h2 className="titular entra">Proyectos y logros</h2>
        <ul className="obras">
          {obras.map((proyecto) => (
            <Obra key={proyecto.id} proyecto={proyecto} />
          ))}
        </ul>

        {/* Los logros con jurado externo suben al podio (Podio.jsx). */}
        <Podio logros={destacados} />
      </div>
    </section>
  )
}
