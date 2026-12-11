import { PROYECTOS } from '../data/proyectos.js'
import LogoProyecto from './LogoProyecto.jsx'
import Podio from './Podio.jsx'

/**
 * Índice de obra (DESIGN-BRIEF §4, bloque 2): una grilla de tarjetas, de a
 * tres desde L, que crece por filas a medida que entran proyectos. Va dentro
 * del encuadre donde cae la nube de la portada (`recortarPortada` en
 * nubes.js): desde M la nube queda detrás de toda la grilla; en el teléfono,
 * solo en la captura de la primera, que ocupa la fila entera (Portada.css).
 *
 * Cada tarjeta va entera en el estilo de su marca (`obra-<id>` en
 * Proyectos.css), con su captura, su nombre y dónde abrirla, etiquetado por lo
 * que es («En línea» o «Código público»), que es la regla para estar aquí.
 * Tocarla abre su cuadro completo, con el resumen. Los logros con
 * jurado externo suben a un podio en pixel art (Podio.jsx): es lo único
 * validado por un tercero.
 *
 * Un proyecto sin ningún enlace no llega hasta aquí: lo filtra el propio
 * archivo de datos, donde está explicada la regla.
 */

const TAMANO_TARJETA = '(min-width: 1024px) 23rem, (min-width: 640px) 30vw, 92vw'
const TAMANO_DETALLE = '(min-width: 1024px) 60rem, 100vw'

/**
 * El producto, en su primer cuadro, y encima su recorrido, que vitrina.js
 * reproduce mientras se mira (ratón o foco en la tarjeta, o el detalle
 * abierto). Va en su ventana, con la dirección arriba, y en su propia
 * proporción: el video se ve entero, sin cortes. Pasa bajo la barra con su
 * luz propia: la barra la lee en cada punto (`data-fondo`, ver `initLectura`
 * en barra.js).
 */
function Captura({ proyecto, sizes }) {
  const { captura, video, sitio } = proyecto
  return (
    <div className="obra-captura">
      <div className="obra-ventana">
        {sitio && (
          <span className="obra-ventana-direccion" aria-hidden="true">
            {new URL(sitio).host}
          </span>
        )}
        <div className="obra-pantalla" style={{ aspectRatio: `${captura.ancho} / ${captura.alto}` }}>
          <img
            data-fondo=""
            src={captura.src}
            srcSet={captura.srcSet}
            sizes={sizes}
            width={captura.ancho}
            height={captura.alto}
            alt={captura.alt}
            loading="lazy"
            decoding="async"
          />
          {video && (
            <video className="obra-video" src={video} data-fondo="" muted loop playsInline preload="none" aria-hidden="true" />
          )}
        </div>
      </div>
    </div>
  )
}

function SinCaptura({ proyecto }) {
  return (
    <div className="obra-captura obra-sin-captura">
      <LogoProyecto proyecto={proyecto} />
    </div>
  )
}

const PRUEBAS = [
  ['sitio', 'En línea'],
  ['repositorio', 'Código público'],
]

/**
 * Dónde se abre la obra, por lo que es: el producto en línea o su código, que
 * es la regla para estar aquí. En la tarjeta va la etiqueta, que cabe en la
 * del teléfono, y el lector oye de qué proyecto es; en el detalle, la
 * dirección entera.
 */
function Pruebas({ proyecto, completas = false }) {
  return (
    <ul className="obra-pruebas">
      {PRUEBAS.filter(([clave]) => proyecto[clave]).map(([clave, etiqueta]) => (
        <li key={clave}>
          {completas && <span className="obra-prueba-etiqueta">{etiqueta}</span>}
          <a href={proyecto[clave]} target="_blank" rel="noopener" className="obra-enlace">
            {completas ? proyecto[clave].replace(/^https:\/\//, '') : etiqueta}
            {!completas && <span className="solo-lectores">: {proyecto.nombre}</span>}
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M7 17 17 7M9 7h8v8" />
            </svg>
          </a>
        </li>
      ))}
    </ul>
  )
}

/**
 * El cuadro completo de un proyecto: la tarjeta crece hasta él (vitrina.js).
 * Lo cierra su botón, Escape o un toque fuera. Está en el HTML desde el
 * principio, así que el lector y los buscadores leen el resumen sin abrirlo.
 */
function Detalle({ proyecto }) {
  const { id, zona = 'plano', captura } = proyecto
  return (
    <dialog className={`obra-detalle obra-${id} zona-${zona}`} id={`detalle-${id}`} aria-labelledby={`detalle-${id}-nombre`}>
      <button type="button" className="obra-cerrar" aria-label="Cerrar">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
      {captura ? <Captura proyecto={proyecto} sizes={TAMANO_DETALLE} /> : <SinCaptura proyecto={proyecto} />}
      <div className="obra-detalle-texto">
        <div className="obra-nombre">
          <LogoProyecto proyecto={proyecto} />
          <p className="obra-detalle-nombre" id={`detalle-${id}-nombre`}>
            {proyecto.nombre}
          </p>
        </div>
        <p className="obra-resumen">{proyecto.resumen}</p>
        <Pruebas proyecto={proyecto} completas />
      </div>
    </dialog>
  )
}

/**
 * La tarjeta: el nombre es el botón que abre su detalle, y su `::before` se
 * estira sobre la tarjeta entera (`obra-abrir`): tocarla en cualquier punto la
 * abre. Los enlaces van por encima.
 */
function Obra({ proyecto, indice }) {
  const { id, zona = 'plano', captura } = proyecto
  return (
    <li className={`obra obra-${id} zona-${zona}`} id={id} style={{ '--i': indice % 3 }}>
      <div className="obra-nombre">
        <LogoProyecto proyecto={proyecto} />
        <h3>
          <button type="button" className="obra-abrir" aria-haspopup="dialog" data-detalle={`detalle-${id}`}>
            {proyecto.nombre}
          </button>
        </h3>
      </div>
      <Pruebas proyecto={proyecto} />
      {captura ? <Captura proyecto={proyecto} sizes={TAMANO_TARJETA} /> : <SinCaptura proyecto={proyecto} />}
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
        {/* Las filas que se ven en el encuadre, hasta tres: el ancho de la
            grilla se mide con ellas (Proyectos.css). */}
        <div className="obras-marco" style={{ '--filas': Math.min(3, Math.ceil(obras.length / 3)) }}>
          <ul className="obras">
            {obras.map((proyecto, i) => (
              <Obra key={proyecto.id} proyecto={proyecto} indice={i} />
            ))}
          </ul>
        </div>
        {obras.map((proyecto) => (
          <Detalle key={proyecto.id} proyecto={proyecto} />
        ))}

        {/* Los logros con jurado externo suben al podio (Podio.jsx). */}
        <Podio logros={destacados} />
      </div>
    </section>
  )
}
