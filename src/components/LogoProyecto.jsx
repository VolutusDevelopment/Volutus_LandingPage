/**
 * El ícono de un proyecto sobre su mancha: la forma orgánica que propone el
 * issue #33 para presentar los productos, pintada con el fondo del ícono de
 * cada uno (`fondoIcono` en data/proyectos.js).
 *
 * PonleNota lleva su símbolo tal como lo dibuja su propia web (PonleNota-WEB,
 * src/components/home/Logo.jsx): la burbuja en azul marino y los cinco puntos
 * de la nota en ámbar. El de Statfish es una foto, la de Óscar, y no un dibujo:
 * su marca no lo redibuja. Un proyecto sin símbolo propio lleva su inicial.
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
      <path d="M9.06 22.69A15 15 0 1 0 38.94 22.69" fill="none" stroke="#172554" strokeWidth="5" strokeLinecap="round" />
      <path d="M11.28 31.95 6.02 41.37 15.61 36.44Z" fill="#172554" />
      {PUNTOS.map(([cx, cy]) => (
        <circle key={cx} cx={cx} cy={cy} r="2.5" fill="#fbbf24" />
      ))}
    </svg>
  ),
  // El rombo con el ojo, tal como lo dibuja su repositorio (docs/marca/simbolo.svg).
  barrioscopio: (
    <svg viewBox="0 0 64 64" focusable="false">
      <rect x="10.5" y="10.5" width="43" height="43" rx="9" transform="rotate(45 32 32)" fill="#ffd60a" />
      <circle cx="32" cy="32" r="11.5" fill="none" stroke="#141414" strokeWidth="6" />
      <circle cx="32" cy="32" r="3.6" fill="#141414" />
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
