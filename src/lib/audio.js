/**
 * El sonido del sitio, con Web Audio: Operación Venganza y el atardecer de
 * /nosotros. Nada suena ni baja hasta que se llama `despertar`, y nada suena
 * hasta que el navegador lo deja: tras un clic o un toque en la página (así lo
 * exigen Safari e iOS) o, en Chrome, tras llegar con un clic desde otra del
 * sitio. Lo que se pide antes no se acumula: no suena (`suena`), y lo que
 * espera a que suene, la música incluida, empieza entonces (`cuandoSuene`).
 * No hay nada que pagar en las páginas que no lo llaman.
 *
 * Lo que suena lo dice un manifiesto (scripts/operacion-venganza/mezcla.mjs,
 * `leerManifiesto`): cada sonido por la ruta de su primera versión, con sus
 * versiones y la ganancia de cada una, que lo deja en su nivel, y en los
 * cortos, dónde golpean: empiezan ahí. Cada vez que suena elige una versión
 * al azar, nunca la de la vez anterior. Un sonido puede traer su capa lejana
 * (`l`): el mismo caza o el mismo cañón oído a un kilómetro, que entra a
 * medida que se aleja (`capasDe`).
 *
 * Una voz es un sonido sonando: pasa por su filtro (`lejos`: más bajo y más
 * opaco) y su ganancia, con su velocidad (`tono`), y con `adentro`, por el
 * eco de una sala. Con `pan` (de -1, a la izquierda, a 1) tiene lugar: suena
 * en mono, desde ese lado, y llega a cada oído como de verdad (`oidos`); sin
 * él es un ambiente, y suena en estéreo, como se grabó. Va a uno de cuatro
 * buses —fondo, efectos, música y voces— y todos a la salida, que se silencia
 * entera y se aleja (`alejar`), y a un limitador, para que nada sature.
 * Mientras habla una voz grabada, el fondo y la música bajan.
 */

const PREFERENCIA = 'sonido'
const BUSES = ['fondo', 'efectos', 'musica', 'voces']
// Bajo el ruido de una voz: el fondo y la música, a la mitad.
const BAJO_LA_VOZ = 0.5
const CRUCE_DE_MUSICA = 3
// Una pasada aparece de a poco: sube durante el 70 % de lo que le falta para
// su pico, hasta `SUBIDA` s, porque ElevenLabs las entrega con un arranque
// de golpe a los 20-40 ms; y se apaga en los últimos `BAJADA` s de su
// archivo. Si llega tarde, se salta a lo más `SALTO` s del comienzo, y sube
// al menos en lo que se saltó: si llega más tarde, su pico se atrasa.
const SUBIDA = 0.8
const BAJADA = 0.5
const SALTO = 0.5
// Lo que suena a un costado le llega al oído del otro lado más bajo (hasta
// LEJANO, a 90°), después (hasta 0,66 ms: lo que tarda el sonido en rodear
// una cabeza de 8,75 cm de radio, `CABEZA` por radián) y sin agudos (hasta
// SOMBRA Hz), porque la cabeza le hace sombra; y al de su lado, un poco más
// alto: en total suena igual de fuerte. Los graves rodean la cabeza: bajan
// poco, y lo demás lo quita la sombra.
const LEJANO = 0.5
const CABEZA = 0.0875 / 343
const SOMBRA = 1800
const ABIERTO = 20000

let ctx, salida, distancia, cercania, eco
let pausado = false
const buses = {}
const SONIDOS = {}
const NOMBRES = {}
const VOCES = {}
const buffers = new Map()
const manifiestos = new Map()
const ultima = new Map()
const sonado = new Map()
const esperando = new Set()

// Si se apagó el sonido ('no') o se volvió a encender ('si'), mientras dure la
// sesión.
export const preferencia = () => {
  try {
    return sessionStorage.getItem(PREFERENCIA)
  } catch {
    return null
  }
}

/**
 * Prepara el sonido. Tiene que llamarse en el mismo clic o toque que lo pide:
 * después de un `await` ya no vale. En el juego, `juego` hace que suene aunque
 * el iPhone esté en silencio (quien juega lo aceptó). Devuelve si se puede.
 */
export function despertar({ juego = false } = {}) {
  if (!window.AudioContext) return false
  if (!ctx) {
    ctx = new AudioContext()
    const limite = ctx.createDynamicsCompressor()
    limite.threshold.value = -6
    limite.knee.value = 6
    limite.ratio.value = 12
    limite.attack.value = 0.003
    limite.release.value = 0.25
    salida = ctx.createGain()
    salida.gain.value = preferencia() === 'no' ? 0 : 1
    distancia = Object.assign(ctx.createBiquadFilter(), { type: 'lowpass' })
    distancia.frequency.value = filtroDe(0)
    cercania = ctx.createGain()
    salida.connect(distancia).connect(cercania).connect(limite).connect(ctx.destination)
    for (const nombre of BUSES) (buses[nombre] = ctx.createGain()).connect(salida)
    eco = ctx.createConvolver()
    eco.buffer = sala()
    eco.connect(salida)
    ctx.addEventListener('statechange', empezarLoQueEspera)
    document.addEventListener('visibilitychange', reanudar)
  }
  if (juego && navigator.audioSession) navigator.audioSession.type = 'playback'
  reanudar()
  empezarLoQueEspera()
  return true
}

// Si ya suena: el contexto corre o, en un gesto, va a correr.
const suena = () => Boolean(ctx) && (ctx.state === 'running' || Boolean(navigator.userActivation?.isActive))

// `accion`, ahora si ya suena, o cuando empiece a sonar.
export const cuandoSuene = (accion) => (suena() ? accion() : esperando.add(accion))

// Lo que espera, al empezar a sonar o al saberse qué suena (un manifiesto).
function empezarLoQueEspera() {
  if (ctx.state !== 'running') return
  const acciones = [...esperando]
  esperando.clear()
  acciones.forEach((accion) => accion())
}

// En pausa, el sonido se detiene donde va. Si no, sigue aunque la pestaña no
// se vea (otra ventana, otra pestaña), y al volver a ella vuelve si el sistema
// lo cortó (iOS, al irse a otra app).
const reanudar = () => (pausado ? ctx.suspend() : ctx.resume()).catch(() => {})

// En pausa, tras lo que tarda en sonar el aviso de la pausa.
export function pausar(si) {
  pausado = si
  if (ctx) setTimeout(reanudar, si ? 350 : 0)
}

export const despierto = () => Boolean(ctx)

// Lo que tarda en oírse lo que suena, en segundos: la imagen lo espera para
// que un paso caiga en su cuadro. Safari no dice `outputLatency`.
export const retraso = () => (ctx ? (ctx.outputLatency || ctx.baseLatency || 0) : 0)

// Con o sin sonido: lo recuerda la sesión.
export function silenciar(si) {
  try {
    sessionStorage.setItem(PREFERENCIA, si ? 'no' : 'si')
  } catch {
    // Sin almacenamiento, vale para esta página.
  }
  if (salida) salida.gain.setTargetAtTime(si ? 0 : 1, ctx.currentTime, 0.05)
}

// El eco de una sala de acero: ruido que se apaga en medio segundo.
function sala() {
  const largo = Math.floor(ctx.sampleRate * 0.6)
  const buffer = ctx.createBuffer(2, largo, ctx.sampleRate)
  for (let canal = 0; canal < 2; canal++) {
    const datos = buffer.getChannelData(canal)
    for (let i = 0; i < largo; i++) datos[i] = (Math.random() * 2 - 1) * (1 - i / largo) ** 3 * 0.5
  }
  return buffer
}

// El manifiesto de `url`, una vez.
export function leerManifiesto(url) {
  if (!manifiestos.has(url))
    manifiestos.set(
      url,
      fetch(url)
        .then((respuesta) => respuesta.json())
        .then((manifiesto) => {
          Object.assign(SONIDOS, manifiesto.sonidos)
          Object.assign(NOMBRES, manifiesto.nombres)
          Object.assign(VOCES, manifiesto.voces)
          if (ctx) empezarLoQueEspera()
          return manifiesto
        }),
    )
  return manifiestos.get(url)
}

const cargar = (ruta) => {
  if (!buffers.has(ruta))
    buffers.set(
      ruta,
      fetch(ruta)
        .then((respuesta) => respuesta.arrayBuffer())
        .then((datos) => ctx.decodeAudioData(datos))
        .catch(() => null),
    )
  return buffers.get(ruta)
}

const rutasDe = (claves) =>
  claves.flatMap((clave) => {
    const sonido = SONIDOS[clave] ?? SONIDOS[NOMBRES[clave]?.s]
    return sonido ? [...sonido.r, ...(sonido.l ? [sonido.l] : [])] : []
  })

// Baja y decodifica de antemano los sonidos de `claves` (o sus nombres).
export const precargar = (claves) => (ctx ? Promise.all(rutasDe(claves).map(cargar)) : Promise.resolve())

// Olvida lo decodificado, menos lo de `claves`: en un teléfono no cabe todo.
export function soltar(claves) {
  const guardar = new Set(rutasDe(claves))
  for (const ruta of buffers.keys()) if (!guardar.has(ruta)) buffers.delete(ruta)
}

const filtroDe = (lejos) => 400 + 17600 * (1 - lejos) ** 2
const volumenDe = (lejos) => 1 - 0.8 * lejos
// Cuánto suena cada capa a `lejos`, [cercana, lejana]: la lejana no entra hasta
// LEJANA[0] y queda sola desde LEJANA[1], a potencia pareja. Las dos pasan por
// el mismo filtro.
const LEJANA = [0.4, 0.9]
const capasDe = (lejos) => {
  const q = (Math.PI / 2) * Math.min(1, Math.max(0, (lejos - LEJANA[0]) / (LEJANA[1] - LEJANA[0])))
  return [Math.cos(q), Math.sin(q)]
}

// Los dos oídos de una voz con lugar: lo que entra, en mono, va a cada canal
// por su retraso, su sombra y su nivel. `ubicar` los pone para `pan`, de -1 (a
// la izquierda) a 1, con `poner(parametro, valor)`.
function oidos(entrada) {
  const canales = ctx.createChannelMerger(2)
  const lados = [-1, 1].map((lado, canal) => {
    const retraso = ctx.createDelay(0.01)
    const sombra = Object.assign(ctx.createBiquadFilter(), { type: 'lowpass' })
    const nivel = ctx.createGain()
    entrada.connect(retraso).connect(sombra).connect(nivel).connect(canales, 0, canal)
    return { lado, retraso, sombra, nivel }
  })
  const ubicar = (pan, poner) => {
    const a = Math.min(1, Math.abs(pan))
    const lejano = 1 - (1 - LEJANO) * a
    for (const { lado, retraso, sombra, nivel } of lados) {
      const delOtroLado = lado * pan < 0
      poner(nivel.gain, delOtroLado ? lejano : Math.sqrt(2 - lejano ** 2))
      poner(retraso.delayTime, delOtroLado ? CABEZA * (Math.asin(a) + a) : 0)
      poner(sombra.frequency, delOtroLado ? ABIERTO * (SOMBRA / ABIERTO) ** a : ABIERTO)
    }
  }
  return { canales, ubicar }
}

// Todo lo que suena, a `lejos` (de 0 a 1), como una voz en `sonar`: más
// bajo y más opaco, pero sin dejar de oírse.
export function alejar(lejos) {
  if (!ctx) return
  distancia.frequency.setTargetAtTime(filtroDe(lejos), ctx.currentTime, 0.05)
  cercania.gain.setTargetAtTime(volumenDe(lejos), ctx.currentTime, 0.05)
}

/**
 * Suena `clave` y devuelve su voz (o nada, si no se puede). Con `en`, dentro
 * de tantos segundos; con `pico`, de modo que lo más fuerte del sonido (su
 * `p` en el manifiesto: una pasada, cuando el caza pasa más cerca) caiga
 * dentro de tantos segundos, empezando antes o más adentro del archivo, y
 * que suba y baje despacio (`SUBIDA`, `BAJADA`, `SALTO`). Con
 * `minimo`, no si sonó hace menos que eso (una ráfaga que dispara diez balas
 * suena una vez). Con `bucle` se repite (su `tramo`, si lo tiene: empieza en
 * él, o con `desde: 'inicio'`, desde el comienzo del archivo, como una ráfaga
 * que arranca) y, con `desde: 'azar'`, empieza en cualquier punto. Con
 * `desde: 'cola'`, suena lo que sigue a su tramo: la ráfaga que se suelta.
 * `entra` es lo que tarda en subir, y `sale`, en apagarse al final de su
 * archivo. `escala` lo sube o lo baja respecto de su nivel. Con `pan`, suena
 * desde ese lado (`oidos`), y su voz lo puede cambiar; sin él, no.
 */
export function sonar(clave, { bus = 'efectos', en = 0, pico, minimo, bucle, desde, entra = 0.01, sale = pico === undefined ? 0 : BAJADA, ganancia = 1, escala = 1, lejos = 0, tono = 1, pan, adentro } = {}) {
  const sonido = SONIDOS[clave]
  if (!suena() || !sonido) return null
  const ahora = ctx.currentTime
  if (minimo && ahora - (sonado.get(clave) ?? -Infinity) < minimo) return null
  sonado.set(clave, ahora)
  const n = sonido.r.length
  const antes = ultima.get(clave)
  const i = antes === undefined ? Math.floor(Math.random() * n) : (antes + 1 + Math.floor(Math.random() * (n - 1))) % n
  ultima.set(clave, i)

  const filtro = Object.assign(ctx.createBiquadFilter(), { type: 'lowpass' })
  const volumen = ctx.createGain()
  const envio = ctx.createGain()
  filtro.connect(volumen)
  // Con lugar, el volumen la deja en mono: el lado lo ponen los oídos, no el
  // que traiga grabado.
  const lugar = pan === undefined ? null : oidos(Object.assign(volumen, { channelCount: 1, channelCountMode: 'explicit' }))
  const aLosCanales = lugar?.canales ?? volumen
  aLosCanales.connect(buses[bus])
  aLosCanales.connect(envio).connect(eco)
  lugar?.ubicar(pan, (parametro, valor) => (parametro.value = valor))
  const base = sonido.g[i] * escala
  filtro.frequency.value = filtroDe(lejos)
  // Con capa lejana, cada fuente entra por la suya; la lejana trae su propia
  // ganancia, la que la deja en el mismo nivel.
  const [cercana, lejana] = sonido.l ? [ctx.createGain(), ctx.createGain()] : []
  const capas = (l, poner) => {
    const [c, f] = capasDe(l)
    poner(cercana.gain, c)
    poner(lejana.gain, (f * sonido.gl) / sonido.g[i])
  }
  if (sonido.l) {
    cercana.connect(filtro)
    lejana.connect(filtro)
    capas(lejos, (parametro, valor) => (parametro.value = valor))
  }
  envio.gain.value = adentro ? 0.35 : 0
  const adelanto = pico === undefined ? 0 : (sonido.p?.[i] ?? 0) - pico
  const salto = Math.min(SALTO, Math.max(0, adelanto))
  const inicio = ahora + en + Math.max(0, -adelanto)
  const sube = pico === undefined ? entra : Math.max(salto, Math.min(SUBIDA, 0.7 * ((sonido.p?.[i] ?? 0) - salto)))
  volumen.gain.setValueAtTime(0, inicio)
  volumen.gain.linearRampToValueAtTime(ganancia * base * volumenDe(lejos), inicio + sube)

  let fuentes = []
  const voz = {
    inicio,
    bucle: Boolean(bucle),
    conLugar: Boolean(lugar),
    // Cuándo se calla del todo: nunca, hasta que se lo para.
    fin: Infinity,
    get parado() {
      return voz.fin < Infinity
    },
    // Todavía no empieza.
    get pendiente() {
      return ctx.currentTime < inicio
    },
    // Hacia otros valores, en `segundos` (casi al tiro, por defecto).
    ajustar({ lejos: l, tono: t, pan: p, ganancia: g, adentro: a }, segundos = 0.05) {
      if (voz.parado) return
      const cuando = Math.max(ctx.currentTime, inicio)
      const hacia = (parametro, valor) => parametro.setTargetAtTime(valor, cuando, segundos / 3)
      if (l !== undefined) {
        hacia(filtro.frequency, filtroDe(l))
        hacia(volumen.gain, (g ?? 1) * base * volumenDe(l))
        if (sonido.l) capas(l, hacia)
      } else if (g !== undefined) hacia(volumen.gain, g * base)
      if (p !== undefined) lugar?.ubicar(p, hacia)
      if (a !== undefined) hacia(envio.gain, a ? 0.35 : 0)
      if (t !== undefined) for (const fuente of fuentes) hacia(fuente.playbackRate, t)
    },
    // Se apaga en `segundos`, desde ahora o desde `en` segundos más; si ya
    // iba a apagarse, solo si así se calla antes. Una que se calla antes de
    // empezar no suena nada.
    parar(segundos = 0.1, en = 0) {
      const antes = ctx.currentTime + en <= inicio
      const cuando = Math.max(ctx.currentTime + en, inicio)
      const fin = antes ? cuando : cuando + segundos
      if (fin >= voz.fin) return
      voz.fin = fin
      volumen.gain.cancelScheduledValues(cuando)
      if (antes) volumen.gain.setValueAtTime(0, cuando)
      else volumen.gain.setTargetAtTime(0, cuando, segundos / 3)
      for (const fuente of fuentes) fuente.stop(voz.fin)
    },
  }
  // Una voz que se paró antes de cargar suena igual si su final está por
  // venir: la que se programa para callarse en unos segundos, al nacer. Si no
  // llega su capa lejana, la cercana suena sola, entera.
  Promise.all([cargar(sonido.r[i]), sonido.l && cargar(sonido.l)]).then(([buffer, lejano]) => {
    if (!buffer || ctx.currentTime >= voz.fin) return
    const [desdeTramo, hastaTramo] = sonido.t ?? []
    const puntos = {
      azar: () => (desdeTramo ?? 0) + Math.random() * ((hastaTramo ?? buffer.duration) - (desdeTramo ?? 0)),
      inicio: () => 0,
      cola: () => hastaTramo,
    }
    const punto = puntos[desde]?.() ?? (desdeTramo ?? 0) + (sonido.o?.[i] ?? 0) + salto
    const comienzo = Math.max(inicio, ctx.currentTime)
    fuentes = [
      [buffer, lejano ? cercana : filtro],
      ...(lejano ? [[lejano, lejana]] : []),
    ].map(([cual, destino]) => {
      const fuente = Object.assign(ctx.createBufferSource(), { buffer: cual, loop: Boolean(bucle) })
      fuente.playbackRate.value = tono
      if (sonido.t) Object.assign(fuente, { loopStart: desdeTramo, loopEnd: hastaTramo })
      fuente.connect(destino)
      fuente.start(comienzo, punto % cual.duration)
      if (voz.parado) fuente.stop(voz.fin)
      return fuente
    })
    if (sale) volumen.gain.setTargetAtTime(0, comienzo + buffer.duration - punto - sale, sale / 3)
    let suenan = fuentes.length
    for (const fuente of fuentes) fuente.onended = () => --suenan || filtro.disconnect()
    voz.duracion = buffer.duration
  })
  return voz
}

// Un sonido por su nombre (el combate, la carga, /nosotros): con su bucle,
// su nivel (`n`, si no es el de su archivo) y los fondos en su bus.
export function tocar(nombre, opciones = {}) {
  const { s, b, f, n } = NOMBRES[nombre] ?? {}
  return sonar(s, { bucle: b, escala: n, ...(f && { bus: 'fondo', desde: 'azar', entra: 0.6 }), ...opciones })
}

let musica = null
/**
 * La música: `clave` (o un nombre) en su bus, que se funde con la que sonaba;
 * sin clave, se apaga. Se repite fundiéndose consigo misma antes de acabar.
 * Si todavía no suena, o no se sabe cuál es, empieza cuando suene y se sepa.
 */
export function tocarMusica(clave) {
  clave = NOMBRES[clave]?.s ?? clave
  if (musica?.clave === clave) return
  musica?.voz?.parar(CRUCE_DE_MUSICA)
  clearTimeout(musica?.otra)
  musica = clave ? { clave } : null
  if (!clave) return
  const actual = musica
  const otraVez = () => {
    if (musica !== actual) return
    if (!suena() || !SONIDOS[clave]) return esperando.add(otraVez)
    const antes = actual.voz
    actual.voz = sonar(clave, { bus: 'musica', entra: antes ? CRUCE_DE_MUSICA : 1.5 })
    antes?.parar(CRUCE_DE_MUSICA)
    cargar(SONIDOS[clave].r[0]).then((buffer) => buffer && musica === actual && (actual.otra = setTimeout(otraVez, (buffer.duration - CRUCE_DE_MUSICA) * 1000)))
  }
  otraVez()
}

// La voz grabada de `clave`, si ya está: el fondo y la música bajan mientras.
export function hablar(clave) {
  const voz = VOCES[clave] && sonar(VOCES[clave], { bus: 'voces' })
  if (!voz) return
  const bajar = (valor, en) => ['fondo', 'musica'].forEach((bus) => buses[bus].gain.setTargetAtTime(valor, ctx.currentTime + en, 0.1))
  bajar(BAJO_LA_VOZ, 0)
  cargar(SONIDOS[VOCES[clave]].r[0]).then((buffer) => buffer && bajar(1, buffer.duration))
}

// Lo que va de -1 a 1 según dónde está `x` en un ancho `ancho`.
export const panDe = (x, ancho) => Math.max(-1, Math.min(1, (x / ancho) * 2 - 1)) * 0.8
