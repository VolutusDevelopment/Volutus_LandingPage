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
 * Cada lámina va entera en el estilo de su marca: sus colores y la letra de su
 * nombre están en Proyectos.css, bajo el `id` del proyecto. La de fondo claro
 * lleva `zona: 'cielo'`, que es como la barra sabe escribir oscuro sobre ella
 * (barra.js).
 *
 * `credencial.corto` es el nombre en la tabla de honor del podio, en letra
 * pixel: cabe en una línea del teléfono con unos 18 caracteres.
 *
 * Estado verificado el 2026-09-24, y no coincide con lo que el brief daba por
 * hecho:
 *
 * - `VolutusDevelopment/PonleNota-WEB` es PRIVADO. Entra por su sitio, no por
 *   su código.
 * - `carflip.cl` responde 500. Entra por su repositorio, no por su sitio, y
 *   por eso no lleva captura: no hay página que fotografiar.
 * - Barrioscopio (verificado el 2026-12-09) tiene las dos cosas: el sitio
 *   responde y el repositorio es público, ya en la organización.
 * - Statfish (verificado el 2026-12-11) también: el sitio responde y el
 *   repositorio es público, en la cuenta personal.
 * - El traspaso de repositorios a la organización (decisión 13 del registro)
 *   NO se ha hecho: CarFlip y el de la hackathon siguen en la cuenta personal.
 *
 * Los enlaces de abajo son los que funcionan HOY. Cuando se ejecute el traspaso
 * hay que actualizarlos; GitHub mantiene la redirección, así que el orden
 * correcto es traspasar primero y editar esto después.
 */

export const PROYECTOS = [
  {
    id: 'ponlenota',
    nombre: 'PonleNota',
    // El fondo de su ícono, que pinta la mancha de la lámina: blanco, con el
    // símbolo en sus colores (ver LogoProyecto.jsx).
    fondoIcono: '#ffffff',
    resumen:
      'ponlenota.cl convierte cada visita a un negocio local en una valoración privada y, si el cliente quiere, en una reseña en Google.',
    sitio: 'https://ponlenota.cl',
    // Dos caras del producto, cada una con su captura real, en la vitrina de
    // la lámina. `forma` dice dónde va: `pantalla` es el sitio, que va en una
    // ventana, y `app` va a su lado en el iPhone de la portada de
    // ponlenota.cl, fotografiado girado hacia quien mira y echado un poco
    // atrás, con su sombra: es una imagen plana, la vitrina no dibuja ningún
    // 3D.
    //
    // La web es la portada de ponlenota.cl (19-11-2026), bajando de sección
    // en sección hasta el footer: `video` corre sobre la imagen, que es su
    // primer cuadro y queda sola con movimiento reducido. La app es la
    // pantalla real del dueño, pintada con un negocio de ejemplo (Café Luna)
    // y datos inventados: ningún dato de un cliente real.
    vistas: [
      {
        forma: 'pantalla',
        video: '/image/proyectos/ponlenota-recorrido.mp4',
        imagen: {
          src: '/image/proyectos/ponlenota-1280.webp',
          srcSet: '/image/proyectos/ponlenota-760.webp 760w, /image/proyectos/ponlenota-1280.webp 1280w',
          ancho: 1280,
          alto: 640,
          alt: 'La portada de ponlenota.cl: el titular «Tus clientes te ponen nota. Tú los haces volver.» junto a un iPhone con la pantalla bloqueada y el logo de PonleNota.',
        },
      },
      {
        forma: 'app',
        imagen: {
          src: '/image/proyectos/ponlenota-app-320.webp',
          srcSet: '/image/proyectos/ponlenota-app-320.webp 320w, /image/proyectos/ponlenota-app-640.webp 640w',
          ancho: 320,
          alto: 547,
          alt: 'Un iPhone con el inicio de la app de PonleNota para Café Luna: 1240 toques, 486 valoraciones, 212 cupones entregados y 97 canjeados este mes, los accesos rápidos y la campaña activa de un café americano gratis.',
        },
      },
    ],
  },

  {
    id: 'barrioscopio',
    nombre: 'Barrioscopio',
    zona: 'cielo',
    // El fondo de su ícono de app: casi negro, con el rombo amarillo y el ojo
    // encima (ver LogoProyecto.jsx).
    fondoIcono: '#141414',
    resumen:
      'Barrioscopio junta en un mapa 3D lo que el Estado reparte en una docena de sitios: qué proyectos vienen cerca de tu casa, si han cumplido y cómo cambia tu barrio, con la fuente oficial de cada dato. Funciona en 345 de las 346 comunas de Chile.',
    sitio: 'https://barrioscopio.volutus.cl',
    repositorio: 'https://github.com/VolutusDevelopment/Barrioscopio',
    // La app en marcha y en modo oscuro, de fondo en su lámina (9-12-2026).
    // En Mejillones: la pregunta a AnIA, las fuentes, los proyectos con la
    // pluma de las chimeneas, el reporte, la carta en borrador y las comunas
    // de la región pintadas por seguridad. En Estación Central: tu cuadra con
    // los edificios en 3D, a 500 m y a 1 km, y el antes y después de 2018 a
    // 2024. La imagen es su primer cuadro y el logo es el suyo para fondo
    // oscuro (docs/marca/logo-oscuro.svg de su repositorio).
    vistas: [
      {
        forma: 'fondo',
        video: '/image/proyectos/barrioscopio-recorrido.mp4',
        imagen: {
          src: '/image/proyectos/barrioscopio-1280.webp',
          ancho: 1280,
          alto: 720,
          alt: 'La portada de Barrioscopio en modo oscuro: AnIA pregunta «¿en qué te puedo ayudar?» sobre un mapa de Chile, con la caja para escribir y ejemplos de consultas.',
        },
        logo: { src: '/image/proyectos/barrioscopio-logo.svg', ancho: 367, alto: 88 },
      },
    ],
  },

  {
    id: 'statfish',
    nombre: 'Statfish',
    // Óscar, el pez que investiga para Statfish, va sobre el negro de su
    // estudio (ver LogoProyecto.jsx).
    fondoIcono: '#000000',
    resumen:
      'Statfish es un plugin de Claude Code que lee el código de tu producto y simula a miles de personas usándolo: quién no logra qué, en qué paso y por qué, con la línea de código que lo causa. Con la misma semilla da siempre las mismas cifras.',
    sitio: 'https://statfish.volutus.cl',
    repositorio: 'https://github.com/DiegoPyLL/statfish',
    // El recorrido de su sitio (11-12-2026): la portada con Óscar, las ocho
    // etapas de una corrida, el informe de ejemplo y la comparación. La imagen
    // es su primer cuadro. Termina antes del pie, que lleva una foto CC BY-SA.
    vistas: [
      {
        forma: 'fondo',
        video: '/image/proyectos/statfish-recorrido.mp4',
        imagen: {
          src: '/image/proyectos/statfish-1280.webp',
          ancho: 1280,
          alto: 720,
          alt: 'La portada de Statfish: el titular «Simula miles de usuarios desde tu código, en una tanda.» junto a Óscar, un pez óscar naranja y perla, sobre negro.',
        },
      },
    ],
  },

  {
    id: 'carflip',
    nombre: 'CarFlip',
    // El azul de su marca (`--c-accent` de su sistema de diseño). No tiene
    // símbolo propio, así que la mancha lleva su inicial.
    fondoIcono: '#1873b3',
    resumen:
      'Un portal chileno de autos usados donde publican particulares y automotoras. Sobre su propio catálogo calcula estadísticas de mercado y detecta oportunidades.',
    repositorio: 'https://github.com/DiegoPyLL/CarFlip',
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
