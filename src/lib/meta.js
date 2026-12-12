import { CARGAS } from './operacion-venganza/cargas.js'

/**
 * Metadatos de las páginas, en un solo sitio.
 *
 * Están centralizados porque hay dos consumidores del mismo texto: el `<head>`
 * que inyecta el prerender y la entradilla visible que pintan las páginas
 * interiores bajo su titular. Dos copias de un texto que nadie vuelve a mirar es
 * la forma garantizada de que se desincronicen — y en un documento legal, que la
 * descripción del buscador diga una cosa y la página otra es un problema de
 * verdad, no un detalle de estilo.
 *
 * `archivo` es el HTML que escribe el prerender para esa ruta. Cloudflare sirve
 * `privacidad.html` en `/privacidad` sin extensión, así que la ruta limpia del
 * canonical es la que el visitante ve en la barra del navegador.
 *
 * `indexar: false` es para las páginas de error, la 404 y la de los 5xx, que
 * se sirven en cualquier dirección y no tienen una URL propia que declarar.
 * Ninguna debe aparecer en un buscador. También el brief para clientes
 * (/brief-web), que Volutus manda por link a quien va a llenarlo.
 *
 * `actualizada` (AAAA-MM-DD) es la fecha del último cambio del contenido de la
 * página: texto, datos o enlaces, no colores ni animaciones. Va al `<lastmod>`
 * del sitemap, y Privacidad y Ley 21.719 la muestran. Los buscadores dejan de
 * creerle a un lastmod que cambia sin que cambie la página. Toda página
 * indexable la lleva; si falta, el prerender falla.
 *
 * `tarjetaAlt` es para la página cuya tarjeta para compartir no es la de
 * siempre, el logotipo con el título: la de /patos es el pato del juego, y las
 * de /operacion-venganza y sus niveles 2 y 3, afiches de sus pilotos (ver
 * scripts/tarjetas-og.mjs).
 *
 * `tarjeta` es la ruta de otra página cuya tarjeta se comparte en vez de una
 * propia: las escenas y el nivel 1 del juego llevan la del juego.
 */

export const ORIGEN = 'https://volutus.cl'

export const PAGINAS = {
  '/': {
    archivo: 'index.html',
    actualizada: '2026-12-11',
    titulo: 'Páginas web, apps y agentes de IA en Chile — Volutus',
    descripcion:
      'Creamos páginas web, agentes de IA, automatizaciones, tiendas online y apps para tu negocio. Una persona te responde pronto.',
  },
  '/nosotros': {
    archivo: 'nosotros.html',
    actualizada: '2026-10-13',
    titulo: 'Quiénes somos — Volutus',
    descripcion:
      'Volutus es una empresa de desarrollo de software en Chile. Quiénes somos, de dónde viene nuestro nombre y dónde revisar lo que hemos hecho.',
  },
  // El índice de servicios (paginas/IndiceDeServicios.jsx) y, bajo él, la
  // página de cada uno (paginas/Servicio.jsx). Cada ruta de servicio es la
  // `ruta` de su servicio en lib/servicios.js. La descripción es para
  // buscadores; la página lleva una entradilla más corta
  // (data/paginas-de-servicio.js).
  '/servicios': {
    archivo: 'servicios.html',
    actualizada: '2026-12-11',
    titulo: 'Servicios de desarrollo de software en Chile — Volutus',
    descripcion:
      'Páginas web, agentes de IA, automatizaciones, sistemas de gestión, tiendas online, apps, prospección de clientes y adaptación a la Ley 21.719 para tu negocio.',
  },
  '/servicios/desarrollo-web': {
    archivo: 'servicios/desarrollo-web.html',
    actualizada: '2026-10-17',
    titulo: 'Desarrollo web en Chile: páginas rápidas y en Google — Volutus',
    descripcion:
      'Diseñamos y programamos páginas web para negocios en Chile: rápidas en el celular, fáciles de encontrar en Google y con tu marca. Una persona te responde pronto.',
  },
  '/servicios/tiendas-online': {
    archivo: 'servicios/tiendas-online.html',
    actualizada: '2026-10-17',
    titulo: 'Tiendas online para vender por internet en Chile — Volutus',
    descripcion:
      'Creamos tu tienda online con catálogo, carrito, pagos y pedidos, lista para vender por internet y fácil de administrar por ti. Una persona te responde pronto.',
  },
  '/servicios/desarrollo-software-a-medida': {
    archivo: 'servicios/desarrollo-software-a-medida.html',
    actualizada: '2026-10-17',
    titulo: 'Desarrollo de software a medida y apps en Chile — Volutus',
    descripcion:
      'Desarrollamos software a medida para tu negocio: apps para iOS y Android, aplicaciones web y paneles conectados a tus datos. Una persona te responde pronto.',
  },
  '/servicios/agentes-ia': {
    archivo: 'servicios/agentes-ia.html',
    actualizada: '2026-10-17',
    titulo: 'Agentes de IA para negocios en Chile — Volutus',
    descripcion:
      'Creamos agentes de inteligencia artificial que responden con la información de tu negocio, atienden solicitudes y hacen tareas por ti a cualquier hora, con una persona de respaldo.',
  },
  '/servicios/automatizacion-procesos': {
    archivo: 'servicios/automatizacion-procesos.html',
    actualizada: '2026-10-17',
    titulo: 'Automatización de procesos para tu negocio — Volutus',
    descripcion:
      'Conectamos tus herramientas para que las tareas repetitivas ocurran solas: traspaso de datos, formularios y documentos, avisos y tareas programadas, sin cambiar lo que ya usas.',
  },
  '/servicios/sistemas-de-gestion': {
    archivo: 'servicios/sistemas-de-gestion.html',
    actualizada: '2026-10-17',
    titulo: 'Sistemas de gestión a medida para tu negocio — Volutus',
    descripcion:
      'Un sistema hecho a tu medida para llevar inventario, clientes, agenda o cotizaciones en un solo lugar, con tus números al día y acceso por rol desde cualquier dispositivo.',
  },
  '/servicios/prospeccion-de-clientes': {
    archivo: 'servicios/prospeccion-de-clientes.html',
    actualizada: '2026-12-11',
    titulo: 'Prospección de clientes con datos públicos — Volutus',
    descripcion:
      'Encontramos los negocios del rubro y la zona que elijas, solo con datos públicos: nombre, correo, valoración en Google y sitio web, en una planilla lista para ofrecerles lo tuyo.',
  },
  // Los artículos (paginas/articulos/): los que llevan `publicada`, del más
  // nuevo al más viejo. Son de dos tipos. Las guías no llevan `autor`: las
  // firma Volutus. `servicios` dice en qué páginas de servicio se sugieren, y
  // una sin `servicios` se sugiere en todas. Las opiniones llevan `autor`, el
  // `id` del socio que la firma (data/socios.js), no se sugieren en los
  // servicios y tienen su propio índice, aparte del de las guías. `portada` es
  // el nombre de una foto de public/image/articulos (a 800 y 1600 px): abre la cabecera
  // del artículo y es la carátula de su fila en el índice de opiniones.
  '/articulos': {
    archivo: 'articulos.html',
    actualizada: '2026-12-12',
    titulo: 'Artículos sobre software para negocios — Volutus',
    descripcion:
      'Guías cortas y sin jerga para decidir qué software necesita tu negocio: páginas web, tiendas online, agentes de IA, automatizaciones y sistemas de gestión.',
  },
  '/opiniones': {
    archivo: 'opiniones.html',
    actualizada: '2026-11-01',
    titulo: 'Opiniones sobre software e inteligencia artificial — Volutus',
    descripcion:
      'Nuestras opiniones respecto a los temas que nos apasionan.',
  },
  '/opiniones/ia-en-la-formula-1': {
    archivo: 'opiniones/ia-en-la-formula-1.html',
    publicada: '2026-11-01',
    autor: 'diego',
    portada: 'fw14b-1992',
    actualizada: '2026-11-01',
    titulo: 'IA en la Fórmula 1 — Volutus',
    descripcion:
      'Breve historia de la fórmula 1 y cómo esta llegó a adoptar la IA.',
  },
  '/articulos/que-es-un-agente-de-ia': {
    archivo: 'articulos/que-es-un-agente-de-ia.html',
    publicada: '2026-10-14',
    actualizada: '2026-12-11',
    servicios: ['agente', 'automatizacion'],
    titulo: 'Qué es un agente de IA y cuándo le sirve a tu negocio — Volutus',
    descripcion:
      'Un agente de IA no solo conversa: consulta tus sistemas y hace tareas. En qué se diferencia de un chatbot, qué puede hacer por un negocio y cuándo no conviene.',
  },
  '/articulos/pagina-web-o-tienda-online': {
    archivo: 'articulos/pagina-web-o-tienda-online.html',
    publicada: '2026-10-14',
    actualizada: '2026-12-11',
    servicios: ['web', 'tienda'],
    titulo: 'Página web o tienda online: cuál necesita tu negocio — Volutus',
    descripcion:
      'Las dos viven en internet, pero hacen trabajos distintos. Cómo saber si te basta una página web, si necesitas una tienda online o por cuál conviene empezar.',
  },
  '/articulos/software-a-medida-o-ya-hecho': {
    archivo: 'articulos/software-a-medida-o-ya-hecho.html',
    publicada: '2026-10-14',
    actualizada: '2026-10-17',
    servicios: ['app', 'gestion'],
    titulo: 'Software a medida o uno ya hecho: cómo decidir — Volutus',
    descripcion:
      'Un software ya hecho es más barato y está listo hoy; uno a medida calza con tu forma de trabajar. Cuándo conviene cada uno, y por qué muchas veces la respuesta es una mezcla.',
  },
  '/articulos/planilla-o-sistema-de-gestion': {
    archivo: 'articulos/planilla-o-sistema-de-gestion.html',
    publicada: '2026-10-14',
    actualizada: '2026-10-17',
    servicios: ['gestion'],
    titulo: 'Planilla o sistema de gestión: cuándo dar el paso — Volutus',
    descripcion:
      'La planilla sirve hasta que deja de servir. Cinco señales de que tu negocio ya necesita un sistema de gestión, y qué hacer antes de cambiarte.',
  },
  '/articulos/que-automatizar-primero': {
    archivo: 'articulos/que-automatizar-primero.html',
    publicada: '2026-10-14',
    actualizada: '2026-10-17',
    servicios: ['automatizacion'],
    titulo: 'Qué tareas automatizar primero en tu negocio — Volutus',
    descripcion:
      'Una forma simple de elegir qué automatizar: cuánto se repite, cuánto tarda y cuánto cuesta un error. Con ejemplos de tareas que casi todo negocio puede dejar de hacer a mano.',
  },
  '/articulos/que-preparar-antes-de-cotizar': {
    archivo: 'articulos/que-preparar-antes-de-cotizar.html',
    publicada: '2026-10-14',
    actualizada: '2026-10-17',
    titulo: 'Qué preparar antes de pedir una cotización de software — Volutus',
    descripcion:
      'Lo que conviene tener a mano antes de escribirle a una empresa de software: el problema en tus palabras, cómo lo resuelves hoy y qué sería un buen resultado.',
  },
  '/articulos/dos-formas-de-trabajar': {
    archivo: 'articulos/dos-formas-de-trabajar.html',
    publicada: '2026-10-17',
    actualizada: '2026-10-17',
    servicios: ['web', 'tienda', 'app', 'gestion', 'agente', 'automatizacion', 'prospeccion'],
    titulo: 'Comprar el producto o pagarlo en cuotas: cómo elegir — Volutus',
    descripcion:
      'Dos formas de trabajar con Volutus: propiedad total, con mantención opcional, o suscripción para pagar en cuotas. Qué incluye cada una y cuál conviene según tu momento.',
  },
  '/articulos/datos-de-tus-clientes-y-la-ley': {
    archivo: 'articulos/datos-de-tus-clientes-y-la-ley.html',
    publicada: '2026-10-17',
    actualizada: '2026-12-11',
    servicios: ['datos', 'gestion', 'agente', 'prospeccion'],
    titulo: 'Qué datos guardas sin saberlo, antes de la Ley 21.719 — Volutus',
    descripcion:
      'Un formulario, un chat o una planilla ya son datos personales. Qué revisar en tu negocio antes de que la Ley 21.719 rija desde el 15 de octubre de 2027.',
  },
  '/articulos/por-que-no-te-sirvio-la-herramienta': {
    archivo: 'articulos/por-que-no-te-sirvio-la-herramienta.html',
    publicada: '2026-10-17',
    actualizada: '2026-10-17',
    servicios: ['app', 'gestion', 'automatizacion'],
    titulo: 'Por qué no te sirvió la herramienta que probaste — Volutus',
    descripcion:
      'Antes de elegir la siguiente, mira qué no encajó: el proceso, los datos o la gente. Preguntas para no repetir la compra.',
  },
  '/articulos/conectar-con-lo-que-ya-usas': {
    archivo: 'articulos/conectar-con-lo-que-ya-usas.html',
    publicada: '2026-10-17',
    actualizada: '2026-10-17',
    servicios: ['automatizacion', 'gestion', 'tienda'],
    titulo: 'Conectar lo que ya usas: correo, planillas y facturación — Volutus',
    descripcion:
      'Cómo se enlaza un sistema nuevo con el correo, las planillas y la facturación que ya tienes, qué preguntar antes de contratar y qué no conviene dar por hecho.',
  },
  '/articulos/boleta-factura-y-sii': {
    archivo: 'articulos/boleta-factura-y-sii.html',
    publicada: '2026-10-17',
    actualizada: '2026-10-17',
    servicios: ['tienda', 'gestion'],
    titulo: 'Boleta, factura y SII: qué preguntar a cualquier proveedor — Volutus',
    descripcion:
      'Antes de contratar una tienda o un sistema, pregunta si emite boleta o factura electrónica, cómo se integra con el SII y quién responde por ello.',
  },
  '/articulos/como-se-paga-en-linea': {
    archivo: 'articulos/como-se-paga-en-linea.html',
    publicada: '2026-10-17',
    actualizada: '2026-10-17',
    servicios: ['tienda', 'web', 'app'],
    titulo: 'Cómo se paga en línea: pasarelas, transferencias y comisiones — Volutus',
    descripcion:
      'Las opciones de pago de una tienda en Chile: pasarelas de tarjeta, transferencias y billeteras. Qué cambia en cada una y qué preguntar antes de elegir.',
  },
  '/articulos/casos-para-un-agente-de-ia': {
    archivo: 'articulos/casos-para-un-agente-de-ia.html',
    publicada: '2026-10-17',
    actualizada: '2026-10-17',
    servicios: ['agente', 'automatizacion'],
    titulo: 'Casos para un agente de IA: dónde sirve y dónde no — Volutus',
    descripcion:
      'Situaciones típicas donde un agente de IA ahorra tiempo a un negocio, y las que conviene dejar a una persona. Patrones, no clientes.',
  },
  '/articulos/como-trabajamos': {
    archivo: 'articulos/como-trabajamos.html',
    publicada: '2026-10-17',
    actualizada: '2026-10-18',
    servicios: ['web', 'tienda', 'app', 'gestion', 'agente', 'automatizacion', 'prospeccion'],
    titulo: 'Cómo trabajamos: lo que conviene saber antes de escribirnos — Volutus',
    descripcion:
      'Presupuesto, factura, mockups, funcionamiento sin internet, tecnologías, documentación, confidencialidad y ubicación: cómo trabajamos en Volutus antes de que nos escribas.',
  },
  '/articulos/pagina-web-responsive': {
    archivo: 'articulos/pagina-web-responsive.html',
    publicada: '2026-12-12',
    actualizada: '2026-12-12',
    servicios: ['web', 'tienda'],
    titulo: 'Por qué tu página web tiene que ser responsive y fácil de encontrar — Volutus',
    descripcion:
      'Tus clientes te abren desde el celular y te buscan en Google, en mapas y en asistentes de IA. Qué significa que una página sea responsive, cómo hace la web para encontrarla y cómo revisar la tuya.',
  },
  '/privacidad': {
    archivo: 'privacidad.html',
    actualizada: '2026-12-11',
    titulo: 'Privacidad y protección de datos — Volutus',
    descripcion:
      'Qué datos trata Volutus cuando escribes por el formulario, con quién se comparten, cuánto se conservan y cómo ejercer tus derechos bajo la ley chilena.',
  },
  '/ley21719': {
    archivo: 'ley21719.html',
    publicada: '2026-10-03',
    actualizada: '2026-12-11',
    servicios: ['datos'],
    titulo: 'Ley 21.719 de protección de datos: qué cambia — Volutus',
    descripcion:
      'La nueva ley de datos personales se postergó al 15 de octubre de 2027. Qué cambia, qué tiene que hacer tu negocio para cumplirla y cuánto arriesga si no.',
  },
  '/404': {
    archivo: '404.html',
    titulo: 'Página no encontrada — Volutus',
    descripcion:
      'Puede que el enlace esté mal escrito o que la página se haya movido. Desde aquí puedes volver al inicio o disparar un par de patos si quieres.',
    indexar: false,
  },
  '/500': {
    archivo: '500.html',
    titulo: 'Error del servidor — Volutus',
    descripcion: 'No fue nada que hicieras: el servidor tuvo un problema. Prueba de nuevo en un momento.',
    indexar: false,
  },
  // El brief que Volutus le manda a un cliente por link (paginas/Brief.jsx).
  // Solo lo enlaza la página de desarrollo web y no va al sitemap.
  '/brief-web': {
    archivo: 'brief-web.html',
    titulo: 'Brief de marca y sitio — Volutus',
    descripcion:
      'Lo que necesitamos saber de tu negocio para construir tu marca y tu sitio web. Se llena por partes y se guarda solo.',
    indexar: false,
    fondo: '#ffffff',
  },
  '/patos': {
    archivo: 'patos.html',
    actualizada: '2026-10-13',
    titulo: 'Caza de patos — Volutus',
    descripcion:
      'Un Duck Hunt hecho con la nube de Volutus: los patos salen de los cúmulos y caen a través de ellos. Se juega en el navegador, sin instalar nada.',
    tarjetaAlt: 'El pato del juego, en píxeles cuadrados, volando en un cielo azul.',
  },
  // El juego al que lleva el portaaviones de /nosotros. `fondo` es el color de
  // su pantalla de carga, para `theme-color`.
  '/operacion-venganza': {
    archivo: 'operacion-venganza.html',
    actualizada: '2026-10-31',
    titulo: 'Operación Venganza — Volutus',
    descripcion:
      'Cazaste quince patos en Nosotros y la armada quiere a los responsables. Escena 1: llega el portaaviones Sitting Ducks. Se juega en el navegador.',
    tarjetaAlt: 'Un afiche en píxeles: duck-one, el pato piloto cubierto de medallas, señala a quien mira junto al texto «Se buzca: hadbersario».',
    fondo: '#5c94fc',
  },
  // Cada escena que sigue va en su propia página.
  '/operacion-venganza/patoon-4': {
    archivo: 'operacion-venganza/patoon-4.html',
    tarjeta: '/operacion-venganza',
    actualizada: '2026-10-31',
    titulo: 'Operación Venganza, escena 2: Patoon-4 — Volutus',
    descripcion:
      'El escuadrón Patoon-4 llega a la sala de mando del Sitting Ducks: medallas, un puro apagado y un pato de hule con 112 victorias. Escena 2, en el navegador.',
    fondo: '#5c94fc',
  },
  '/operacion-venganza/despegue': {
    archivo: 'operacion-venganza/despegue.html',
    tarjeta: '/operacion-venganza',
    actualizada: '2026-10-31',
    titulo: 'Operación Venganza, escena 3: Despegue — Volutus',
    descripcion:
      'duck-one sube a su F-14 en el Sitting Ducks, prueba los sistemas y la catapulta lo lanza al atardecer. Escena 3 de Operación Venganza, en el navegador.',
    fondo: '#5c94fc',
  },
  // Los niveles jugables, entre un grupo de escenas y el siguiente.
  '/operacion-venganza/nivel-1': {
    archivo: 'operacion-venganza/nivel-1.html',
    tarjeta: '/operacion-venganza',
    actualizada: '2026-10-31',
    titulo: 'Operación Venganza, nivel 1: Duck-One — Volutus',
    descripcion:
      'duck-one ataca a quien juega: esquiva las balas de su F-14 mientras el cielo del atardecer cambia de vista, con ráfagas de viento. Nivel 1, en el navegador.',
    fondo: '#5c94fc',
  },
  '/operacion-venganza/regreso': {
    archivo: 'operacion-venganza/regreso.html',
    tarjeta: '/operacion-venganza',
    actualizada: '2026-10-31',
    titulo: 'Operación Venganza, escena 4: Regreso — Volutus',
    descripcion:
      'duck-one aterriza su F-14 en el Sitting Ducks como puede, casi atropella a los marinos y le rinde cuentas a moby y a duke. Escena 4, en el navegador.',
    fondo: '#5c94fc',
  },
  '/operacion-venganza/entrada': {
    archivo: 'operacion-venganza/entrada.html',
    tarjeta: '/operacion-venganza',
    actualizada: '2026-10-31',
    titulo: 'Operación Venganza, escena 5: Entrada — Volutus',
    descripcion:
      'Moby y Duke llegan con el sol a la espalda. Moby amenaza, Duke se presenta ante su cámara y Moby se lanza contra quien juega. Escena 5, en el navegador.',
    fondo: '#5c94fc',
  },
  '/operacion-venganza/nivel-2': {
    archivo: 'operacion-venganza/nivel-2.html',
    actualizada: '2026-10-31',
    titulo: 'Operación Venganza, nivel 2: Moby-Duck y Duke SkyDucker — Volutus',
    descripcion:
      'Moby ataca solo con el cañón de su A-10; después llega Duke con flores de estrellas. Esquívalos en el cielo del atardecer. Nivel 2, en el navegador.',
    tarjetaAlt: 'Un afiche en píxeles: Moby-Duck saca músculo y Duke SkyDucker saluda junto al texto «La rabia y la belleza».',
    fondo: '#5c94fc',
  },
  '/operacion-venganza/retirada': {
    archivo: 'operacion-venganza/retirada.html',
    tarjeta: '/operacion-venganza',
    actualizada: '2026-10-31',
    titulo: 'Operación Venganza, escena 6: Retirada — Volutus',
    descripcion:
      'La torre llama de vuelta a Moby y a Duke: ya no queda presupuesto. Duke se mira en el fuselaje y Moby abolla su avión. Escena 6, en el navegador.',
    fondo: '#5c94fc',
  },
  '/operacion-venganza/la-ultima-opcion': {
    archivo: 'operacion-venganza/la-ultima-opcion.html',
    tarjeta: '/operacion-venganza',
    actualizada: '2026-10-31',
    titulo: 'Operación Venganza, escena 7: La última opción — Volutus',
    descripcion:
      'Nada ha funcionado y duck-one propone una medida extraordinal. Moby tose, Duke quiere pintura nueva y todos miran a Duky. Escena 7, en el navegador.',
    fondo: '#5c94fc',
  },
  '/operacion-venganza/preparativos': {
    archivo: 'operacion-venganza/preparativos.html',
    tarjeta: '/operacion-venganza',
    actualizada: '2026-10-31',
    titulo: 'Operación Venganza, escena 8: Preparativos — Volutus',
    descripcion:
      'Nivel 3, el fantasma amarillo: un marinero sube a Duky a un F-22 experimental, el cinturón no encaja y la torre no recibe respuesta. Escena 8, en el navegador.',
    fondo: '#5c94fc',
  },
  '/operacion-venganza/nivel-3': {
    archivo: 'operacion-venganza/nivel-3.html',
    actualizada: '2026-10-31',
    titulo: 'Operación Venganza, nivel 3: Duky — Volutus',
    descripcion:
      'El Fantasma Amarillo dispara adonde vas a estar, con rayos prototipo, racimos y misiles de seguimiento. El nivel difícil de Operación Venganza, en el navegador.',
    tarjetaAlt: 'Un afiche en píxeles: Duky, el pato de hule gigante, aletea junto al texto «El fantasma amarillo».',
    fondo: '#5c94fc',
  },
  '/operacion-venganza/la-sala-de-mando': {
    archivo: 'operacion-venganza/la-sala-de-mando.html',
    tarjeta: '/operacion-venganza',
    actualizada: '2026-10-31',
    titulo: 'Operación Venganza, escena 9: La sala de mando — Volutus',
    descripcion:
      'Duck-One, Moby y Duke miran en los monitores cómo Duky dispara como si viera el futuro. Moby se mira en la pantalla apagada. Escena 9, en el navegador.',
    fondo: '#5c94fc',
  },
  '/operacion-venganza/ultimo-ataque': {
    archivo: 'operacion-venganza/ultimo-ataque.html',
    tarjeta: '/operacion-venganza',
    actualizada: '2026-10-31',
    titulo: 'Operación Venganza, escena 10: Último ataque — Volutus',
    descripcion:
      'Duky gasta toda su munición y no le da a nadie. Chilla de rabia, vuelve al portaaviones y Moby llora en la sala de mando. Escena 10, en el navegador.',
    fondo: '#5c94fc',
  },
  '/operacion-venganza/el-regreso-del-fantasma': {
    archivo: 'operacion-venganza/el-regreso-del-fantasma.html',
    tarjeta: '/operacion-venganza',
    actualizada: '2026-10-31',
    titulo: 'Operación Venganza, escena 11: El regreso del fantasma — Volutus',
    descripcion:
      'Duky vuelve al Sitting Ducks y el escuadrón Patoon-4 mira con él el atardecer. Después, una caja clasificada rumbo a Myanmar. Escena 11, en el navegador.',
    fondo: '#5c94fc',
  },
  '/operacion-venganza/desolacion': {
    archivo: 'operacion-venganza/desolacion.html',
    tarjeta: '/operacion-venganza',
    actualizada: '2026-10-31',
    titulo: 'Operación Venganza, escena 12: Desolación — Volutus',
    descripcion:
      'El almirante, solo en la proa, le habla a quien juega. Al final eliges tú: hundir el Sitting Ducks o dejarlos vivir. Escena 12, en el navegador.',
    fondo: '#5c94fc',
  },
  // El índice de todo el juego, para entrar a cualquier página sin jugar.
  '/operacion-venganza/indice': {
    archivo: 'operacion-venganza/indice.html',
    titulo: 'Operación Venganza: índice — Volutus',
    descripcion: 'El índice de Operación Venganza: cada escena, nivel y pantalla de carga del juego, para entrar a cualquiera.',
    fondo: '#5c94fc',
    indexar: false,
  },
  // Las pantallas de carga, cada una sola: se llega desde el índice del juego.
  ...Object.fromEntries(
    Object.entries(CARGAS).map(([ruta, { nombre }]) => [
      ruta,
      {
        archivo: `${ruta.slice(1)}.html`,
        titulo: `Operación Venganza, pantalla de carga: ${nombre} — Volutus`,
        descripcion: `${nombre}: una pantalla de carga de Operación Venganza, sola, para verla desde el índice del juego.`,
        fondo: '#5c94fc',
        indexar: false,
      },
    ]),
  ),
}

/**
 * El canonical se DERIVA, no se escribe a mano. Es lo que garantiza que la URL
 * del canonical, la del sitemap y la de `og:url` sean la misma cadena exacta:
 * `/privacidad` y `/privacidad/` son dos URLs distintas para un buscador.
 */
export const canonicalDe = (ruta) => (ruta === '/' ? `${ORIGEN}/` : `${ORIGEN}${ruta}`)

/** El título sin la marca, que es lo que va escrito en la tarjeta para compartir. */
export const tituloCorto = (titulo) => titulo.replace(/ — Volutus$/, '')

/**
 * Una fecha de una página, `actualizada` o `publicada`, como se lee en ella:
 * «13 de octubre de 2026». En UTC porque `new Date('2026-10-13')` es la
 * medianoche UTC, que en Chile todavía es el día 12.
 */
export const fechaDe = (ruta, cual = 'actualizada') =>
  new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(PAGINAS[ruta][cual])
  )

/** Los artículos, del más nuevo al más viejo: las páginas con `publicada`. */
export const ARTICULOS = Object.entries(PAGINAS)
  .filter(([, { publicada }]) => publicada)
  .map(([ruta, pagina]) => ({ ruta, ...pagina }))
  .sort((a, b) => b.publicada.localeCompare(a.publicada))

/** Las guías y las opiniones, cada una en su orden (ver el comentario de PAGINAS). */
export const GUIAS = ARTICULOS.filter(({ autor }) => !autor)
export const OPINIONES = ARTICULOS.filter(({ autor }) => autor)

/** Las guías que se sugieren en la página de un servicio. */
export const articulosDe = (servicio) =>
  GUIAS.filter(({ servicios }) => !servicios || servicios.includes(servicio))

/**
 * Los tres artículos de su tipo, guías u opiniones, que más se parecen a
 * `ruta`: los que comparten más servicios con él. A igual parecido gana el más
 * nuevo (GUIAS y OPINIONES ya vienen así y el orden es estable).
 */
export const relacionadosDe = (ruta) => {
  const { servicios = [], autor } = PAGINAS[ruta]
  return (autor ? OPINIONES : GUIAS)
    .filter((articulo) => articulo.ruta !== ruta)
    .map((articulo) => ({
      articulo,
      comunes: (articulo.servicios ?? []).filter((servicio) => servicios.includes(servicio)).length,
    }))
    .sort((a, b) => b.comunes - a.comunes)
    .slice(0, 3)
    .map(({ articulo }) => articulo)
}

/**
 * Las guías del índice van de a doce por página, una rejilla par: de a dos
 * desde M, sin una fila coja. La más nueva no cuenta, porque va aparte, en su
 * lámina sobre la rejilla de la primera. La primera es /articulos y las demás,
 * /articulos/pagina/2 en adelante: cada una es una página más, con su título
 * y su descripción, que se prerenderiza y entra al sitemap. Publicar la guía
 * catorce abre sola la segunda. Las opiniones van todas en su propio índice,
 * /opiniones.
 */
const POR_PAGINA = 12
export const PAGINAS_DEL_INDICE = Math.max(1, Math.ceil((GUIAS.length - 1) / POR_PAGINA))
export const rutaDePagina = (n) => (n === 1 ? '/articulos' : `/articulos/pagina/${n}`)
export const numeroDePagina = (ruta) => (ruta === '/articulos' ? 1 : Number(ruta.split('/').at(-1)))
/** Cuántas guías van antes de la página `n`: la primera abre con la más nueva. */
export const inicioDePagina = (n) => (n === 1 ? 0 : (n - 1) * POR_PAGINA + 1)
export const articulosDePagina = (n) => GUIAS.slice(inicioDePagina(n), n * POR_PAGINA + 1)

for (let n = 2; n <= PAGINAS_DEL_INDICE; n++) {
  const { actualizada, descripcion } = PAGINAS['/articulos']
  PAGINAS[rutaDePagina(n)] = {
    archivo: `articulos/pagina/${n}.html`,
    actualizada,
    titulo: `Artículos sobre software para negocios, página ${n} — Volutus`,
    descripcion: `${descripcion} Página ${n} de ${PAGINAS_DEL_INDICE}.`,
  }
}

/**
 * La tarjeta para compartir de cada página, derivada de su archivo para que
 * `scripts/tarjetas-og.mjs`, que la genera, y el prerender, que la enlaza,
 * no puedan nombrarla distinto.
 */
export const tarjetaDe = (archivo) => `/image/og/${archivo.replace(/\.html$/, '')}.jpg`
