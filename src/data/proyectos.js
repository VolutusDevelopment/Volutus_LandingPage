/**
 * El índice de obra (DESIGN-BRIEF §4).
 *
 * La regla que manda aquí es dura y no admite excepciones: **un proyecto que no
 * tenga repositorio público o URL en línea que se pueda abrir no entra en la
 * página.** Para una empresa sin clientes, la obra abierta es la única
 * credencial que hay, y un enlace roto produce el efecto contrario al buscado.
 *
 * Por eso `sitio` y `repositorio` son los dos opcionales y el componente pinta
 * solo los que existen: un proyecto entra si tiene AL MENOS UNO de los dos. Así
 * el día que un repositorio se haga público o se arregle un sitio, el cambio es
 * una línea de este archivo y no una sección nueva.
 *
 * Los logros sin obra que abrir (un premio individual) entran con
 * `publicacion`: el enlace al resultado publicado, que es su prueba.
 *
 * Cada tarjeta va entera en el estilo de su marca: sus colores y la letra de su
 * nombre están en Proyectos.css, bajo el `id` del proyecto. `captura` es la
 * imagen de la tarjeta, en 16:9 o cerca, y `video`, el recorrido que corre
 * sobre ella, que es su primer cuadro. `tipo` dice en pocas palabras qué es
 * el producto, bajo su nombre. La de fondo claro lleva `zona: 'cielo'`, que es como la barra sabe
 * escribir oscuro sobre ella (barra.js). `recortes` son fotos sin fondo que van
 * sobre la tarjeta; dónde va cada una está en Proyectos.css.
 *
 * `credencial.corto` es el nombre en la tabla de honor del podio, en letra
 * pixel: cabe en una línea del teléfono con unos 18 caracteres.
 *
 * Estado verificado el 2026-09-24, y no coincide con lo que el brief daba por
 * hecho:
 *
 * - `VolutusDevelopment/PonleNota-WEB` es PRIVADO. Entra por su sitio, no por
 *   su código.
 * - Barrioscopio (verificado el 2026-12-09) tiene las dos cosas: el sitio
 *   responde y el repositorio es público, ya en la organización.
 * - Statfish (verificado el 2026-12-11) también: el sitio responde y el
 *   repositorio es público, en la cuenta personal.
 * - `VolutusDevelopment/afectadosmapocho.cl` (verificado el 2026-12-29) es
 *   PRIVADO: entra por su sitio, que responde.
 * - El traspaso de repositorios a la organización (decisión 13 del registro)
 *   NO se ha hecho del todo: el de la hackathon y Statfish siguen en la cuenta
 *   personal.
 *
 * Los enlaces de abajo son los que funcionan HOY. Cuando se ejecute el traspaso
 * hay que actualizarlos; GitHub mantiene la redirección, así que el orden
 * correcto es traspasar primero y editar esto después.
 */

export const PROYECTOS = [
  {
    id: 'ponlenota',
    nombre: 'PonleNota',
    tipo: 'App para negocios locales',
    resumen:
      'ponlenota.cl convierte cada visita a un negocio local en una valoración privada y, si el cliente quiere, en una reseña en Google.',
    sitio: 'https://ponlenota.cl',
    // La portada de ponlenota.cl (19-11-2026), bajando de sección en sección
    // hasta el footer: `video` corre sobre `captura`, que es su primer cuadro,
    // mientras el ratón o el foco están en la tarjeta (vitrina.js). En el
    // teléfono la captura va en una ventana sobre la nube (Portada.css).
    video: '/image/proyectos/ponlenota-recorrido.mp4',
    captura: {
      src: '/image/proyectos/ponlenota-1280.webp',
      srcSet: '/image/proyectos/ponlenota-760.webp 760w, /image/proyectos/ponlenota-1280.webp 1280w',
      ancho: 1280,
      alto: 640,
      alt: 'La portada de ponlenota.cl: el titular «Tus clientes te ponen nota. Tú los haces volver.» junto a un iPhone con la pantalla bloqueada y el logo de PonleNota.',
    },
  },

  {
    id: 'barrioscopio',
    nombre: 'Barrioscopio',
    tipo: 'Mapa 3D de datos públicos',
    zona: 'cielo',
    // El fondo de su ícono de app: casi negro, con el rombo amarillo y el ojo
    // encima (ver LogoProyecto.jsx).
    fondoIcono: '#141414',
    resumen:
      'Barrioscopio muestra en un mapa 3D qué proyectos vienen cerca de tu casa y cómo cambia tu barrio, con fuentes oficiales, en 345 comunas.',
    sitio: 'https://barrioscopio.volutus.cl',
    repositorio: 'https://github.com/VolutusDevelopment/Barrioscopio',
    // La app en marcha y en modo oscuro (9-12-2026). En Mejillones: la
    // pregunta a AnIA, las fuentes, los proyectos con la pluma de las
    // chimeneas, el reporte, la carta en borrador y las comunas de la región
    // pintadas por seguridad. En Estación Central: tu cuadra con los edificios
    // en 3D, a 500 m y a 1 km, y el antes y después de 2018 a 2024.
    video: '/image/proyectos/barrioscopio-recorrido.mp4',
    captura: {
      src: '/image/proyectos/barrioscopio-1280.webp',
      srcSet: '/image/proyectos/barrioscopio-760.webp 760w, /image/proyectos/barrioscopio-1280.webp 1280w',
      ancho: 1280,
      alto: 720,
      alt: 'La portada de Barrioscopio en modo oscuro: AnIA pregunta «¿en qué te puedo ayudar?» sobre un mapa de Chile, con la caja para escribir y ejemplos de consultas.',
    },
  },

  {
    id: 'statfish',
    nombre: 'Statfish',
    tipo: 'Plugin para Claude Code',
    resumen:
      'Statfish lee el código de tu producto y simula a miles de personas usándolo: quién se traba, en qué paso y qué línea de código lo causa.',
    sitio: 'https://statfish.volutus.cl',
    repositorio: 'https://github.com/DiegoPyLL/statfish',
    // El recorrido de su sitio en modo oscuro (11-12-2026): de la portada con
    // Óscar al pie, a velocidad constante y sin el scroll-snap del sitio, que
    // lo hacía avanzar a saltos. Grabado cuadro a cuadro a 30 fps. El pie
    // lleva la foto de Óscar y su crédito CC BY-SA, que se ven al final.
    video: '/image/proyectos/statfish-recorrido.mp4',
    captura: {
      src: '/image/proyectos/statfish-1280.webp',
      srcSet: '/image/proyectos/statfish-760.webp 760w, /image/proyectos/statfish-1280.webp 1280w',
      ancho: 1280,
      alto: 720,
      alt: 'La portada de Statfish: el titular «Simula miles de usuarios desde tu código, en una tanda.» junto a Óscar, un pez óscar naranja y perla, sobre negro.',
    },
  },

  {
    id: 'mapocho',
    nombre: 'Afectados Mapocho',
    tipo: 'Registro de afectados',
    zona: 'cielo',
    // El blanco de su ícono en el teléfono (apple-touch-icon.png).
    fondoIcono: '#ffffff',
    resumen:
      'afectadosmapocho.cl reúne a los afectados por la contaminación del río Mapocho, con el mapa del caso, sus noticias y la fauna y flora del río.',
    sitio: 'https://afectadosmapocho.cl',
    // El recorrido del sitio (02-01-2027): la portada, el vuelo hasta el mapa,
    // la ficha de Peñaflor, quiénes somos, las noticias y el pie, y luego fauna
    // y flora enteras. Va en 2:1, como la ventana, para que el pie no se corte.
    video: '/image/proyectos/mapocho-recorrido.mp4',
    captura: {
      src: '/image/proyectos/mapocho-1280.webp',
      srcSet: '/image/proyectos/mapocho-760.webp 760w, /image/proyectos/mapocho-1280.webp 1280w',
      ancho: 1280,
      alto: 640,
      alt: 'La portada de afectadosmapocho.cl: el titular «¿Le afecta o afectará la contaminación del río Mapocho?» sobre el río, con una garza, dos patos y la cordillera al fondo.',
    },
    // Especies que muestra el sitio; la garza es la de su portada. Todas las
    // fotos son CC0, de iNaturalist: /photos/681918346, 256632827, 258416630,
    // 260709369 y 330644368, en este orden. Cada una va en dos archivos, tres
    // veces más anchos de lo que se ven: `chica` hasta L y `ancho` en XL.
    recortes: [
      { id: 'garza', ancho: 1018, alto: 1202, chica: 330 },
      { id: 'picaflor', ancho: 578, alto: 783, chica: 240 },
      { id: 'carmelita', ancho: 774, alto: 244, chica: 390 },
      { id: 'chilca', ancho: 780, alto: 861, chica: 330 },
      { id: 'liuto', ancho: 555, alto: 641, chica: 270 },
    ],
  },

  {
    id: 'cybergames',
    nombre: 'Cisco Cybergames 2026',
    destacado: true,
    credencial: { corto: 'Cisco CyberGames', puesto: '1°', metal: 'oro', titulo: 'Primer lugar', evento: 'Cisco CyberGames Americas 2026' },
    resumen:
      'Rodrigo, socio de Volutus, resolvió las tres misiones de un desafío de ciberseguridad de tres horas, frente a más de 1.000 estudiantes de 21 países.',
    publicacion:
      'https://www.linkedin.com/feed/update/urn:li:activity:7479866884285460481/',
  },

  {
    id: 'hackathon',
    nombre: 'Hackathon Huawei Cloud',
    // Validado por un jurado externo, como el de arriba: por eso también va
    // destacado. Todo lo demás lo valoramos nosotros mismos.
    destacado: true,
    credencial: { corto: 'Hackathon Huawei', puesto: '2°', metal: 'plata', titulo: 'Segundo lugar', evento: 'Hackathon de Huawei Cloud y Kostra AI' },
    resumen:
      'Un agente de IA que atiende por su cuenta las alertas de infraestructura: reúne el contexto de varios sistemas y propone un diagnóstico con su evidencia, en tiempo real, usando servicios MaaS.',
    repositorio: 'https://github.com/DiegoPyLL/Hackathon-Huawei-Cloud-MaaS',
    publicacion:
      'https://www.linkedin.com/posts/rodrigo-mart%C3%ADnez-becker-74b6ab241_agenticai-huaweicloud-hackathon-activity-7504179855928913920-ztEm',
  },

  {
    id: 'ctf-pdi',
    nombre: 'Capture the Flag PDI',
    // Validado por un jurado externo, como el de arriba: por eso también va
    // destacado. Todo lo demás lo valoramos nosotros mismos.
    destacado: true,
    credencial: { corto: 'CTF PDI', puesto: '2°', metal: 'plata', titulo: 'Segundo lugar', evento: '9° Seminario Internacional de Ciberseguridad PDI' },
    resumen:
      'El Capture the Flag (CTF) de ciberseguridad de la PDI de Chile permite poner a prueba habilidades técnicas mediante desafíos de identificación de vulnerabilidades, análisis digital y resolución de problemas. Code Cadaver, una experiencia inmersiva de Biohacking Village, propone investigar la desaparición de un amigo resolviendo retos relacionados con sistemas informáticos hospitalarios, redes y dispositivos médicos.',
    repositorio: '',
    publicacion: '',
  },
]
