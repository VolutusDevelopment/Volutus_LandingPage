/**
 * La marca de la bienvenida del home (Bienvenida.css): no se ve. Desde ella
 * el CSS alcanza la barra y la portada, y el script de la nube sabe que hay
 * que empezar mirando el cielo (nubes.js).
 */
export default function Bienvenida() {
  return <div className="bienvenida" aria-hidden="true" />
}
