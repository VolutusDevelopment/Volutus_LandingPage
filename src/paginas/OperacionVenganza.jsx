import { ALTO, ANCHO } from '../lib/operacion-venganza/escena1.js'
import { FINALES } from '../lib/operacion-venganza/escena12.js'
import { CARGAS, PREGUNTA, rutaDe } from '../lib/operacion-venganza/cargas.js'
import { NIVELES, PAGINAS, siguienteDe } from '../lib/operacion-venganza/juego.js'
import { BORDE, FLECHA, HUELLA } from '../lib/operacion-venganza/flecha.js'
import { CUADROS_DE_RETRATO, RETRATOS, rutaDeRetratos } from '../lib/operacion-venganza/cazas.js'

const INDICE = '/operacion-venganza/indice'

// Los que caminan en la pantalla de carga del juego: uno al azar, que elige
// operacion-venganza.js.
const CAMINANTES = Object.values(CARGAS).filter(({ tira }) => tira)

/**
 * Operación Venganza, el juego al que lleva el portaaviones de /nosotros. Cada
 * escena y cada nivel (lib/operacion-venganza/juego.js) tiene su página, y en
 * todas está el juego entero, que empieza en ella: la pantalla de carga, con
 * uno de los personajes caminando mientras se llena la barra con todo lo del
 * juego, las escenas y los niveles. Ya cargado, corre de una página a otra sin
 * volver a cargar, hasta la 12, que lleva a Nosotros. Todo lo mueve
 * src/comportamiento/operacion-venganza/operacion-venganza.js, que empieza en
 * `data-desde`; aquí está el HTML que espera.
 *
 * Es una sola pantalla, sin barra ni pie: el juego ocupa la vista. Las
 * pantallas de carga (lib/operacion-venganza/cargas.js) tienen también su
 * página, para verlas solas, y desde ella se llega al índice de todo.
 */
export default function OperacionVenganza({ ruta }) {
  if (ruta === INDICE) return <Indice />
  const carga = CARGAS[ruta]
  if (carga) return <PantallaDeCarga ruta={ruta} {...carga} />
  return <Juego ruta={ruta} />
}

/**
 * Una pantalla de carga sola, para verla desde el índice: la barra se llena
 * con las tiras de sus escenas y queda llena hasta que se pide el índice.
 * La tira va en `--tira`; los marineros, cada uno en su fila, cruzan la vista.
 */
function PantallaDeCarga({ ruta, nombre, tira, quieto, paso, destellos, corredores }) {
  return (
    <main id="contenido" className="venganza" data-carga={ruta}>
      <h1 className="venganza-titulo">{`Operación Venganza, pantalla de carga: ${nombre}`}</h1>
      <Carga
        titulo={`Pantalla de carga: ${nombre}`}
        salir={
          <button className="escena-boton carga-salir" type="button">
            Ver el índice
          </button>
        }
      >
        {corredores?.map(({ tira, alto, s, demora, derecha }, k) => (
          <div
            key={tira}
            className={`carga-pato carga-cruza${derecha ? '' : ' carga-izquierda'}`}
            style={{
              '--tira': `url('${tira}')`,
              '--columna': k / (corredores.length - 1),
              top: `${alto * 100}%`,
              animationDuration: `0.8s, ${s}s`,
              animationDelay: `0s, -${demora}s`,
            }}
            aria-hidden="true"
          />
        ))}
        {tira && <Pato tira={tira} quieto={quieto} paso={paso} destellos={destellos} />}
      </Carga>
      <Fin ruta={ruta} titulo="Fin de la pantalla de carga" />
    </main>
  )
}

// Empieza mirando a quien juega, con la pregunta (`Pregunta`); al responder,
// operacion-venganza.js lo celebra (`carga-celebra`) y después camina.
function Pato({ tira, quieto, paso, destellos, escondido }) {
  return (
    <div
      className={`carga-pato carga-mira${quieto ? ' carga-quieto' : ''}`}
      style={{ '--tira': `url('${tira}')`, '--mira': `url('${rutaDe(tira, 'mira')}')`, '--celebra': `url('${rutaDe(tira, 'celebra')}')`, '--paso': paso && `${paso}s` }}
      hidden={escondido}
    >
      {destellos?.map(([x, y], k) => (
        <span key={k} className="carga-destello" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `-${(k * 0.37).toFixed(2)}s` }} />
      ))}
    </div>
  )
}

// El juego desde `ruta`. En la carga están todos los que caminan, escondidos,
// en una caja de su tamaño: el JS muestra uno y nada se mueve. Después, la
// sección de las escenas y la de cada nivel, escondidas, se turnan.
function Juego({ ruta }) {
  const { numero, nivel, nombre } = PAGINAS[ruta]
  return (
    <main id="contenido" className="venganza" data-desde={ruta}>
      <h1 className="venganza-titulo">{`Operación Venganza, ${nivel ? `nivel ${nivel}` : `escena ${numero}`}: ${nombre}`}</h1>

      <Carga titulo="Cargando Operación Venganza">
        <div className="carga-caminantes">
          {CAMINANTES.map((carga) => (
            <Pato key={carga.tira} {...carga} escondido />
          ))}
        </div>
      </Carga>

      <Escenas />
      {Object.entries(PAGINAS)
        .filter(([, pagina]) => pagina.nivel)
        .map(([enlace, pagina]) => (
          <Nivel key={enlace} enlace={enlace} {...pagina} />
        ))}
    </main>
  )
}

// Las escenas, en un lienzo. Los finales de la 12, un menú sobre el cuadro.
function Escenas() {
  return (
    <section className="escena" aria-label="Escenas" hidden>
      <canvas className="escena-cuadro" width={ANCHO} height={ALTO} aria-hidden="true" />
      <div className="escena-linea" aria-live="polite">
        <p className="escena-quien" />
        <p className="escena-texto" />
      </div>
      <p className="escena-mandos">
        <button className="escena-boton escena-saltar" type="button">
          Saltar escena
        </button>
        <BotonDeSonido />
        <button className="escena-boton escena-siguiente" type="button">
          Siguiente
        </button>
      </p>
      <div className="escena-eleccion juego-ventana juego-menu" role="group" aria-label="El destino del Sitting Ducks" hidden>
        {Object.entries(FINALES).map(([final, { boton }]) => (
          <button key={final} className="juego-opcion" type="button" data-final={final}>
            {boton}
          </button>
        ))}
      </div>
    </section>
  )
}

// Una figura de pixeles de lib/operacion-venganza/flecha.js, como la que se
// mueve en el nivel, a dos px por pixel: un trazo por color, X el borde y W el
// relleno.
function Pixeles({ mapa }) {
  const ancho = Math.max(...mapa.map((fila) => fila.length))
  const trazo = (letra) => mapa.flatMap((fila, y) => [...fila].flatMap((c, x) => (c === letra ? [`M${x} ${y}h1v1h-1z`] : []))).join('')
  return (
    <svg className="nivel-figura" width={ancho * 2} height={mapa.length * 2} viewBox={`0 0 ${ancho} ${mapa.length}`} shapeRendering="crispEdges" aria-hidden="true">
      <path fill={BORDE} d={trazo('X')} />
      <path fill="#ffffff" d={trazo('W')} />
    </svg>
  )
}

// El retrato de `quien` en la hoja de lib/operacion-venganza/cazas.js; la hoja
// la pone el nivel.
const Retrato = ({ quien }) => <span className="nivel-retrato" style={{ '--fila': RETRATOS.findIndex((r) => r.quien === quien) }} aria-hidden="true" />

/**
 * Un nivel jugable: el combate de
 * src/comportamiento/operacion-venganza/combate.js con el guion de
 * `data-nivel`. Llega desde las escenas que lo preceden y, al terminar, siguen
 * las que vienen después; también se puede saltar (sin JS, el enlace lleva a la
 * página de la escena siguiente). El cielo se pinta en el lienzo y todo lo
 * demás flota encima, en ventanas y menús de juego: antes de jugar, las reglas
 * (solo en el primer nivel, con las instrucciones del dispositivo: el CSS deja
 * las del ratón o las del dedo) y quién es cada piloto; jugando, los PV y el
 * cuadro de comunicaciones; y los paneles de pausa y derrota.
 */
function Nivel({ enlace, nivel, nombre }) {
  const guion = NIVELES[nivel]
  const id = (parte) => `nivel-${nivel}-${parte}`
  const conReglas = nivel === 1
  const saltar = (
    <a className="juego-opcion nivel-saltar" href={siguienteDe(enlace)}>
      Saltar nivel
    </a>
  )
  return (
    <section
      className="nivel"
      data-nivel={nivel}
      aria-label={`Nivel ${nivel}: ${nombre}`}
      style={{ '--retratos': `url('${rutaDeRetratos}')`, '--cuadros': CUADROS_DE_RETRATO, '--filas': RETRATOS.length }}
      hidden
    >
      <canvas className="nivel-cielo" aria-hidden="true" />
      <div className="banda banda-arriba" aria-hidden="true" />
      <div className="banda banda-abajo" aria-hidden="true" />
      <div className="banda banda-izquierda" aria-hidden="true" />
      <div className="banda banda-derecha" aria-hidden="true" />

      <header className="nivel-arriba">
        <p className="nivel-nombre">{`Nivel ${nivel} · ${nombre}`}</p>
        <BotonDeSonido />
        <button className="juego-ventana nivel-pausa" type="button" aria-pressed="false">
          Pausa
        </button>
      </header>
      <p className="nivel-rotulo juego-ventana" aria-live="polite" />
      <p className="nivel-pv juego-ventana" hidden>
        PV
        <span className="nivel-pv-barra">
          <span className="nivel-pv-lleno" />
        </span>
        <span className="nivel-pv-numero" />
      </p>

      <button className="nivel-dialogo" type="button" hidden>
        <span className="nivel-retrato" aria-hidden="true" />
        <span className="nivel-quien" />
        <span className="nivel-texto juego-ventana">
          <span className="nivel-dicho" />
          <span className="nivel-falta" />
        </span>
      </button>
      <p className="venganza-titulo nivel-leido" aria-live="polite" />
      <canvas className="nivel-jugador" aria-hidden="true" hidden />

      {conReglas && (
        <section className="nivel-panel juego-ventana nivel-reglas" aria-labelledby={id('reglas')}>
          <p className="nivel-antetitulo">Operación Venganza</p>
          <h2 id={id('reglas')}>Cómo se juega</h2>
          <p className="nivel-esquiva">¡Esquiva los ataques!</p>
          <p>No puedes disparar: aguanta hasta que se retiren. Cada golpe te quita PV.</p>
          <p className="nivel-instruccion solo-raton">
            <Pixeles mapa={FLECHA} />
            Eres el cursor. Muévelo con el ratón o con las flechas.
          </p>
          <p className="solo-raton">Si el cursor sale de la pestaña, el juego se pausa. Esc también.</p>
          <p className="nivel-instruccion solo-tactil">
            <Pixeles mapa={HUELLA} />
            Eres la huella. Arrastra el dedo en cualquier parte.
          </p>
          <p className="solo-tactil">Mantenlo en la pantalla todo el rato: si lo sueltas, el juego se pausa.</p>
          <div className="juego-menu">
            <button className="juego-opcion nivel-entendido" type="button">
              Entendido
            </button>
            {saltar}
          </div>
        </section>
      )}

      <section className="nivel-panel juego-ventana nivel-portada" aria-labelledby={id('portada')} hidden={conReglas}>
        <p className="nivel-antetitulo">Operación Venganza</p>
        <h2 id={id('portada')}>{`Nivel ${nivel}: ${nombre}`}</h2>
        {guion.FICHAS.map(({ quien, papel, caza, personalidad }) => (
          <div key={quien} className="nivel-ficha">
            <Retrato quien={quien} />
            <p className="nivel-ficha-quien">
              {quien}
              <span>{papel}</span>
              <span>{caza}</span>
            </p>
            <p className="nivel-ficha-personalidad">{personalidad}</p>
          </div>
        ))}
        <p className="nivel-lema">{guion.LEMA}</p>
        <p>{guion.INTRO}</p>
        <div className="juego-menu">
          <button className="juego-opcion nivel-jugar" type="button">
            Jugar
          </button>
          {saltar}
        </div>
      </section>

      <section className="nivel-panel juego-ventana nivel-pausado" aria-labelledby={id('pausado')} hidden>
        <h2 id={id('pausado')}>En pausa.</h2>
        <p className="solo-tactil">Apoya el dedo en la pantalla para seguir.</p>
        <div className="juego-menu">
          <button className="juego-opcion nivel-seguir solo-raton" type="button">
            Seguir jugando
          </button>
          {saltar}
        </div>
      </section>

      <section className="nivel-panel juego-ventana nivel-derrota" aria-labelledby={id('derrota')} hidden>
        <p className="nivel-antetitulo">{nombre}</p>
        <h2 id={id('derrota')}>{guion.TRIUNFO}</h2>
        <p>
          Te derribaron en la vista «<span className="nivel-derrota-vista" />».
        </p>
        <div className="juego-menu">
          <button className="juego-opcion nivel-reintentar" type="button">
            Reintentar esta vista
          </button>
          <button className="juego-opcion nivel-principio" type="button">
            Desde el principio
          </button>
          {saltar}
        </div>
      </section>
    </section>
  )
}

// Lo que pregunta quien camina en la carga: con un clic, el navegador deja
// sonar el juego. No es un formulario: son dos botones.
function Pregunta() {
  return (
    <div className="carga-pregunta juego-ventana" role="group" aria-labelledby="carga-pregunta">
      <p id="carga-pregunta">{PREGUNTA}</p>
      <div className="juego-menu">
        <button className="juego-opcion" type="button" data-sonido="si">
          Sí
        </button>
        <button className="juego-opcion" type="button" data-sonido="no">
          No
        </button>
      </div>
    </div>
  )
}

// Con o sin sonido, en las escenas y en los niveles: un altavoz, con sus
// ondas o tachado. Todos los del juego van juntos (operacion-venganza.js).
function BotonDeSonido() {
  return (
    <button className="venganza-sonido" type="button" aria-label="Sonido" aria-pressed="false">
      <svg width="24" height="24" viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true">
        <path fill="currentColor" d="M1 4h2v4H1zM3 4h1V3h1V2h1v8H5V9H4V8H3z" />
        <path className="venganza-sonido-ondas" fill="currentColor" d="M7 5h1v2H7zM8 3h1v1H8zM9 4h1v4H9zM8 8h1v1H8z" />
        <path className="venganza-sonido-tachado" fill="currentColor" d="M7 4h1v1H7zM8 5h1v2H8zM9 4h1v1H9zM7 7h1v1H7zM9 7h1v1H9z" />
      </svg>
    </button>
  )
}

function Carga({ titulo, salir, children }) {
  return (
    <section className="carga" aria-label={titulo}>
      {children}
      <Pregunta />
      <div className="carga-barra" role="progressbar" aria-label="Cargando el juego" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <div className="carga-llena" />
      </div>
      <p className="carga-texto">Cargando</p>
      {salir}
      <noscript>
        <p className="carga-texto">El juego necesita JavaScript.</p>
      </noscript>
    </section>
  )
}

// El índice en su propia página, para entrar a cualquier escena, nivel o
// pantalla de carga sin jugar desde el principio. `data-indice` le dice a
// client.js que aquí no baja el juego.
function Indice() {
  return (
    <main id="contenido" className="venganza" data-indice>
      <h1 className="venganza-titulo">Operación Venganza: índice</h1>
      <Fin titulo="Índice" visible />
    </main>
  )
}

// El fin: el índice de las escenas y, en un desplegable, el de las pantallas
// de carga, abierto cuando se viene de una. `visible` es el de la página del
// índice, que se ve de entrada y no tiene nada que ver otra vez.
function Fin({ ruta, titulo, visible }) {
  return (
    <section className="fin" aria-label={titulo} hidden={!visible}>
      <h2 className="titular">{titulo}</h2>
      <nav className="fin-escenas" aria-label="Escenas">
        {Object.entries(PAGINAS).map(([enlace, pagina]) => (
          <a key={enlace} href={enlace} aria-current={enlace === ruta ? 'page' : undefined}>
            <span className="fin-escenas-numero">{pagina.nivel ? `Nivel ${pagina.nivel}` : `Escena ${pagina.numero}`}</span> {pagina.nombre}
          </a>
        ))}
        <details className="fin-cargas" open={ruta in CARGAS}>
          <summary>Pantallas de carga</summary>
          {Object.entries(CARGAS).map(([enlace, { nombre }]) => (
            <a key={enlace} href={enlace} aria-current={enlace === ruta ? 'page' : undefined}>
              {nombre}
            </a>
          ))}
        </details>
      </nav>
      <p className="escena-mandos">
        <a className="boton boton-primario" href="/nosotros">
          Volver a Nosotros
        </a>
        {!visible && (
          <button className="escena-boton fin-otra-vez" type="button">
            Ver otra vez
          </button>
        )}
      </p>
    </section>
  )
}
