import { SERVICIOS } from '../lib/servicios.js'
import Icono from './Icono.jsx'

// En los que nos enfocamos, los primeros de la lista, van de a uno; el resto,
// juntos en la última parada.
const ENFOQUE = SERVICIOS.slice(0, 3)
const RESTO = SERVICIOS.slice(ENFOQUE.length)

function Servicio({ servicio }) {
  return (
    <>
      <Icono id={servicio.id} className="servicio-icono" papel />
      <h3 className="servicio-nombre">
        <a href={servicio.ruta ?? servicio.enlace}>{servicio.nombre}</a>
      </h3>
      <p className="servicio-texto">{servicio.texto}</p>
    </>
  )
}

/**
 * Servicios: cuatro paradas sobre la nube fija de la portada, que se ve
 * detrás y entre una y otra mientras la cámara baja (nubes.js). Cada scroll
 * cae en una, al centro de la pantalla (Servicios.css): los tres del enfoque,
 * de a uno, y los demás en una sola pantalla. Sin tarjetas: su glifo, en el
 * color de su servicio (lib/servicios.js), el mismo de su página, va como una
 * calcomanía (Servicios.css), su nombre lleva a su página y, en XL, su frase dice
 * qué es (en pantallas menores no cabía).
 *
 * El título y el índice quedan al pie de la pantalla mientras pasan, con una
 * marca por parada y la de la pantalla encendida (servicios.js). El índice es
 * solo para la vista: el lector de pantalla y el teclado ya recorren la lista.
 */
export default function Servicios() {
  return (
    <section id="servicios" className="seccion zona-cielo servicios" data-barra="hora-dia">
      <div className="contenedor">
        <div className="servicios-cabeza">
          <h2 className="titular entra">Nuestros servicios</h2>
          <ol className="servicios-indice" aria-hidden="true">
            {ENFOQUE.map((servicio, i) => (
              <li key={servicio.id} style={{ '--servicio': servicio.color }}>
                <a href={`#servicio-${servicio.id}`} tabIndex={-1} className={i === 0 ? 'actual' : undefined}>
                  <Icono id={servicio.id} className="servicios-indice-icono" papel />
                </a>
              </li>
            ))}
            <li>
              <a href="#servicio-resto" tabIndex={-1}>
                <svg className="servicios-indice-icono" viewBox="0 0 24 24" focusable="false">
                  <text className="servicios-indice-mas" x="12" y="18" textAnchor="middle">
                    +{RESTO.length}
                  </text>
                </svg>
              </a>
            </li>
          </ol>
        </div>
        <ol className="servicios-lista">
          {ENFOQUE.map((servicio) => (
            <li
              key={servicio.id}
              id={`servicio-${servicio.id}`}
              className="servicio"
              style={{ '--servicio': servicio.color }}
            >
              <Servicio servicio={servicio} />
            </li>
          ))}
          <li id="servicio-resto" className="servicio">
            <ul className="servicios-resto">
              {RESTO.map((servicio) => (
                <li key={servicio.id} style={{ '--servicio': servicio.color }}>
                  <Servicio servicio={servicio} />
                </li>
              ))}
            </ul>
          </li>
        </ol>
      </div>
    </section>
  )
}
