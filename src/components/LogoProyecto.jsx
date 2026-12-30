/**
 * El ícono de un proyecto sobre su mancha: la forma orgánica que propone el
 * issue #33 para presentar los productos, pintada con el fondo del ícono de
 * cada uno (`fondoIcono` en data/proyectos.js). PonleNota y Statfish van sin
 * mancha, sueltos sobre su tarjeta y más grandes (Proyectos.css).
 *
 * PonleNota lleva su símbolo como lo dibuja su propia web (PonleNota-WEB,
 * src/components/home/Logo.jsx), con la burbuja en blanco porque va sobre su
 * azul marino y los cinco puntos de la nota en ámbar. El de Statfish es una
 * foto, la de Óscar sobre negro, y no un dibujo: su marca no lo redibuja. Un proyecto sin símbolo propio lleva su inicial.
 *
 * Es decorativo: el nombre del proyecto va siempre al lado, en texto.
 */

// La geometría del símbolo de PonleNota: un círculo de radio 15 centrado en
// (24, 24), con el arco por abajo y los puntos repartidos en el hueco de arriba.
const PUNTOS = [
  [11.87, 15.18],
  [17.19, 10.63],
  [24, 9],
  [30.81, 10.63],
  [36.14, 15.18],
]

const SIMBOLOS = {
  ponlenota: (
    <svg viewBox="0 0 48 48" focusable="false">
      <path d="M9.06 22.69A15 15 0 1 0 38.94 22.69" fill="none" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
      <path d="M11.28 31.95 6.02 41.37 15.61 36.44Z" fill="#ffffff" />
      {PUNTOS.map(([cx, cy]) => (
        <circle key={cx} cx={cx} cy={cy} r="2.5" fill="#fbbf24" />
      ))}
    </svg>
  ),
  // El rombo con el ojo, que mira a un lado y a otro y parpadea como en la
  // pantalla de carga de su app (dashboard/index.html de su repositorio). Va
  // en cajas y no en SVG para que se anime solo con `transform`, que el
  // navegador mueve aparte del resto de la página (Proyectos.css).
  barrioscopio: (
    <span className="ojo-marca">
      <span className="ojo-rombo" />
      <span className="ojo">
        <span className="ojo-iris">
          <span className="ojo-pupila" />
        </span>
      </span>
    </span>
  ),
  // El anillo con el nivel del agua, de su favicon.svg.
  mapocho: (
    <svg viewBox="0 0 32 32" focusable="false">
      <circle cx="16" cy="16" r="14" fill="none" stroke="#6b4423" strokeWidth="3" />
      <path d="M5.55 17q2.613-4.5 5.225 0t5.225 0t5.225 0t5.225 0A10.5 10.5 0 0 1 5.55 17Z" fill="#e0a100" />
    </svg>
  ),
  // Óscar, del sitio de Statfish (foto de Daniel Franco, licencia de Pexels).
  statfish: <img src="/image/proyectos/statfish-logo.webp" width="132" height="74" alt="" loading="lazy" decoding="async" />,
}

export default function LogoProyecto({ proyecto }) {
  return (
    <span className="mancha" style={{ '--fondo-icono': proyecto.fondoIcono }} aria-hidden="true">
      {SIMBOLOS[proyecto.id] ?? <span className="mancha-inicial">{proyecto.nombre[0]}</span>}
    </span>
  )
}
