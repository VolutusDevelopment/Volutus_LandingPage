import Articulo from '../../../components/Articulo.jsx'

export default function PaginaWebResponsive({ ruta }) {
  return (
    <Articulo ruta={ruta}>
      <p>
        Casi todos los enlaces a tu negocio se abren en un celular. Llegan por WhatsApp, por Instagram o desde una
        búsqueda en Google, y se miran en la calle, con una mano y con datos móviles. Si la página se hizo pensando en
        el computador y en el teléfono solo se achica, el cliente tiene que pellizcar la pantalla para leer, y lo más
        probable es que se vaya antes de llegar a tu número.
      </p>
      <p>
        Que se vea bien en el celular no es un detalle de diseño. Es lo que decide si te leen, si te escriben y si
        Google, los mapas y los asistentes de IA te muestran cuando alguien busca lo que vendes.
      </p>

      <h2>Qué significa que una página sea responsive</h2>
      <p>
        Una página responsive es una sola página que se acomoda al ancho de cada pantalla. En el celular, el texto va
        en una columna y a un tamaño que se lee sin hacer zoom. En una tablet, de pie o acostada, aprovecha el espacio
        que sobra. En el computador se abre en columnas, sin que las líneas se vuelvan eternas.
      </p>
      <p>
        No es una segunda versión hecha aparte para el teléfono, que hay que mantener al día por separado y que tarde o
        temprano queda distinta. Es el mismo contenido, en la misma dirección, ordenado según la pantalla.
      </p>
      <p className="destacado">
        Tu página no se ve en un solo tamaño. Se ve en el teléfono de cada cliente, y tiene que funcionar en todos.
      </p>

      <h2>Por qué importa</h2>
      <p>
        Primero, porque tus clientes están ahí. El computador es cada vez más el caso secundario, sobre todo cuando el
        enlace se comparte por mensaje.
      </p>
      <p>
        Segundo, porque Google mira tu página como la vería un celular. Para decidir si te muestra y en qué lugar, lee
        la versión para teléfono. Si en el celular falta texto o algo se rompe, para Google tu página es así.
      </p>
      <p>
        Tercero, por la velocidad. Con datos móviles una página pesada demora, y cada segundo de espera es gente que se
        vuelve atrás. Google también mide esa espera y la toma en cuenta.
      </p>
      <p>
        Y por último, por la confianza y los contactos. Una página que se corta o se desarma en el teléfono parece la
        de un negocio descuidado, aunque no lo sea. Y si el botón para escribirte es diminuto o el formulario no se
        puede llenar, ese cliente no te va a buscar por otro lado.
      </p>

      <h2>Señales de que la tuya no lo es</h2>
      <ul>
        <li>Tienes que hacer zoom para leer el texto.</li>
        <li>Las fotos o el texto se salen por el borde y la página se corre hacia el lado.</li>
        <li>Los botones o los enlaces están tan juntos que tocas el que no era.</li>
        <li>El menú no abre, no cierra o tapa toda la pantalla.</li>
        <li>Al tocar un campo del formulario, la pantalla se agranda sola. Pasa mucho en iPhone.</li>
        <li>Las cosas saltan mientras la página carga y terminas tocando lo que no querías.</li>
        <li>Aparece una ventana que en una pantalla chica no tiene cómo cerrarse.</li>
      </ul>

      <h2>Cómo te encuentra la gente en la web</h2>
      <p>
        Que la página funcione en el celular es la mitad. La otra mitad es que la encuentren. Hoy eso pasa por cinco
        caminos, y todos parten del teléfono.
      </p>
      <p>
        <strong>Google.</strong> Recorre la web saltando de un enlace a otro, lee cada página y decide para qué
        búsquedas sirve. Le ayuda que cada página tenga su propio título y su propia descripción, que tenga texto de
        verdad y no solo imágenes con letras, que cargue rápido y que nada se mueva al abrirla. También le ayuda un mapa
        del sitio, un archivo que le lista todas tus páginas para que no se le escape ninguna.
      </p>
      <p>
        <strong>Google Search Console.</strong> Es una herramienta gratis de Google donde das de alta tu página. Te
        dice cuáles de tus páginas ya encontró, con qué búsquedas apareces, cuántos hicieron clic y qué problemas ve en
        el celular. Es la forma de dejar de adivinar.
      </p>
      <p>
        <strong>Los mapas.</strong> Si atiendes en un local o en una zona, mucha gente te va a encontrar en Google Maps
        antes que en tu página. Tu perfil de negocio en Google tiene que tener la misma dirección, el mismo horario y el
        mismo teléfono que tu página, y llevar a ella.
      </p>
      <p>
        <strong>Los mensajes y las redes.</strong> Cuando alguien comparte tu enlace por WhatsApp o en una red social,
        aparece una tarjeta con una imagen, un título y una descripción. Esa tarjeta la arma la propia página. Si no
        está preparada, el enlace llega pelado o con una imagen cualquiera, y se nota.
      </p>
      <p>
        <strong>Los asistentes de IA.</strong> Cada vez más gente le pregunta a ChatGPT, a Gemini o al resumen con IA
        de Google qué negocio le conviene. Esos asistentes leen tu página para responder. Les sirve lo mismo que a
        Google, más datos claros y ordenados sobre quién eres, qué haces, dónde atiendes y cómo contactarte. Una página
        que solo se entiende mirando imágenes, para ellos está vacía.
      </p>
      <p className="destacado">
        Una página que nadie encuentra y una que todos encuentran pero nadie puede usar en el teléfono pierden al mismo
        cliente.
      </p>

      <h2>Cómo revisar la tuya en cinco minutos</h2>
      <ol>
        <li>Ábrela en tu celular y en el de alguien con otra marca, un iPhone y un Android. No se ven igual.</li>
        <li>Gira el teléfono y mira si todo se sigue leyendo.</li>
        <li>Haz lo que haría un cliente. Busca tu teléfono, toca el botón para escribirte y llena el formulario hasta el final.</li>
        <li>Mídela gratis en PageSpeed Insights, de Google, y mira el resultado para celular.</li>
        <li>Busca tu negocio en Google y pregúntale por él a un asistente de IA. Mira qué aparece y qué dice de ti.</li>
        <li>Mándate tu enlace por WhatsApp y mira cómo llega la tarjeta.</li>
      </ol>

      <h2>Qué pedirle a quien te haga la página</h2>
      <p>No necesitas saber programar para pedir lo correcto. Basta con preguntar por esto antes de contratar.</p>
      <ul>
        <li>Que se diseñe primero para el celular y después para el computador.</li>
        <li>
          Que se pruebe en pantallas reales, de teléfono, de tablet y de computador, y en Safari del iPhone, no solo en
          Chrome.
        </li>
        <li>Que nada salte mientras carga.</li>
        <li>Que los botones tengan el tamaño de un dedo y que los campos del formulario no agranden la pantalla.</li>
        <li>Que cada pantalla reciba las imágenes del tamaño que necesita, y no la misma foto gigante para todas.</li>
        <li>
          Que cada página tenga su título, su descripción y su tarjeta para compartir, que exista el mapa del sitio y
          que la página quede dada de alta en Search Console.
        </li>
      </ul>
      <p>
        Es lo que hacemos en <a href="/servicios/desarrollo-web">desarrollo web</a> y en{' '}
        <a href="/servicios/tiendas-online">tiendas online</a>. Y si todavía no sabes cuál de las dos necesitas, parte
        por <a href="/articulos/pagina-web-o-tienda-online">página web o tienda online</a>.
      </p>
    </Articulo>
  )
}
