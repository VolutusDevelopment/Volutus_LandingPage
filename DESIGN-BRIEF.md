# DESIGN — Landing de Volutus

> **Documento de trabajo en curso.** Rellenado en sesión con Rodrigo y su socio el
> 2026-09-13. Las secciones marcadas `[x]` están cerradas y se pueden ejecutar sin
> volver a preguntar. Las `[~]` tienen propuesta escrita y esperan validación.
> Este documento manda sobre el código: el rediseño se ajusta a él, no al revés.

---

## Cómo se usa este archivo

**Las líneas que empiezan con `Guía:` son instrucciones para quien rellena. Se borran cuando la
sección queda cerrada.** Si al final del proyecto queda alguna, es que esa sección nunca se
decidió de verdad.

Cada sección lleva un estado. Solo hay tres:

| Marca | Significa |
| --- | --- |
| `[ ]` | **Pendiente.** Nadie lo ha pensado todavía. |
| `[~]` | **En discusión.** Hay opciones sobre la mesa y no hay acuerdo. |
| `[x]` | **Cerrado.** Hay una respuesta y quien la lea puede actuar sin preguntar. |

Una sección **no se cierra porque alguien tenga una opinión**: se cierra cuando la respuesta es
lo bastante concreta como para que otra persona la ejecute sin volver a preguntar. «Colores
cálidos» no cierra nada. `#C4553A` sí.

**Regla del desacuerdo:** si tú y tu socia no coincidís, la sección se queda en `[~]` y la
discrepancia se escribe en *Preguntas abiertas* con las dos posturas. No se cierra por cansancio
ni por quien hable último. Una decisión tomada a medias reaparece en la semana tres disfrazada
de «esto no era lo que habíamos dicho».

**Orden sugerido:** las secciones 1 a 5 antes que las 6 a 9. La identidad visual decidida antes
de saber qué dice la página produce una página bonita que no convierte. Si hay prisa por ver
algo, es mejor un boceto feo con el mensaje correcto.

**Si vas a trabajar esto con un agente en otro chat:** súbele este archivo y el enlace del repo,
y pídele que rellene **una sección a la vez**, que te pregunte lo que no pueda deducir y que no
cierre ninguna sección por su cuenta. Este documento es la fuente de verdad del diseño; el
código se ajusta a él, no al revés.

---

## 0. Ficha

| Campo | Valor |
| --- | --- |
| Proyecto | Volutus, landing page |
| Repositorio | github.com/VolutusDevelopment/VolutusLandingPage |
| Dominio previsto | `volutus.cl` *(confirmar si ya está registrado)* |
| Personas que deciden | Rodrigo y su socio. **Desempata Rodrigo** (delegado explícitamente, 2026-09-13) |
| Fecha de inicio | *pendiente* |
| Fecha objetivo de publicación | *pendiente* |
| Última actualización de este documento | 2026-09-13 |


---

## 1. Qué es y qué tiene que pasar `[~]`

**Qué es esta página, en una frase:** `[x]`

> La página donde Volutus demuestra, con obra que se puede abrir y revisar, que
> es una empresa real y que sabe construir software.

**Para qué existe, dicho por el equipo:** validar que la empresa existe, servir
de punto al que redirigir, e indexar los proyectos hechos. **No es una página
que capte por sí sola.** Es una página de respaldo: casi todo el que llegue
vendrá con el enlace ya en la mano, enviado por uno de los dos socios.

**Consecuencia sobre la prioridad de SEO.** El `CLAUDE.md` del repositorio pone
el SEO como prioridad absoluta. Con dominio nuevo, sin historial, sin enlaces
externos y sin clientes, el posicionamiento por búsquedas genéricas no va a
traer visitas en el plazo de este proyecto. Lo que sí importa, y es barato:

1. **Búsqueda de marca.** Quien oiga "Volutus" y lo busque tiene que encontrar
   esta página en el primer resultado. Eso sí se consigue rápido.
2. **Rendimiento real en móvil**, porque el enlace se va a abrir desde
   WhatsApp, con datos móviles y sin paciencia.
3. **La tarjeta de previsualización del enlace.** Es literalmente lo primero
   que ve el visitante, antes que la página. Si sale un recuadro gris, el
   enlace parece sospechoso.

El SEO técnico se hace bien porque cuesta poco hacerlo bien, no porque vaya a
traer clientes. Se recomienda ajustar esa prioridad en `CLAUDE.md`.

**La única acción que queremos que haga el visitante:** `[x]`

**Enviar el formulario contando su proyecto.** El mensaje llega por correo al
equipo. Todo lo demás en la página existe para que esa acción ocurra.

Se descartó agendar una reunión directa en agenda (recomendada por el asesor:
filtra mejor y elimina la ida y vuelta, pero obliga a comprometer horas) y
WhatsApp (fricción mínima, pero se come el día y choca con la formalidad
elegida).

**Acciones secundarias aceptables:**

- Ver los proyectos.
- Escribir directamente al correo de contacto.

**Qué cuenta como éxito** `[~]` *(propuesta del asesor, falta que el equipo
confirme los números):*

Como la página es de respaldo, el tráfico no mide nada. Lo que mide es qué hace
quien llega con el enlace.

| Indicador | Objetivo | Plazo |
| --- | --- | --- |
| Mensajes reales recibidos por el formulario | 6 | Primeros 3 meses |
| Porcentaje de visitas que envían el formulario | 10 % o más | Medido al tercer mes |
| Posición al buscar "Volutus" en Google | Primer resultado | Primeros 2 meses |
| Lighthouse móvil | 100 en las cuatro categorías | Desde la publicación |

**Qué pasa si esta página no existe** `[x]`

Los dos socios siguen consiguiendo trabajo por conversación, como hasta ahora,
pero no tienen a dónde mandar a nadie. Cada conversación termina sin sitio
donde comprobar lo que se acaba de contar, y la obra hecha (dos productos en
línea y un premio) queda invisible. La página no genera demanda: **evita perder
la que ya se genera en las conversaciones.**

---

## 2. A quién le hablamos `[~]`

*Propuesta del asesor derivada de la sección 1. Pendiente de validación, salvo
las objeciones, que las tiene que aportar el equipo con sus palabras reales.*

**Visitante principal:** alguien que **acaba de hablar con uno de los dos
socios** y quiere comprobar con quién está tratando antes de seguir. No busca
proveedores: está verificando uno concreto. Tiene un problema que hoy resuelve
a mano, con una planilla, con un conocido que "sabe de computación", o no lo
resuelve.

**Qué sabe ya cuando llega:** el nombre Volutus y, más o menos, a qué se
dedican, porque se lo acaban de contar. **No** hay que explicarle el rubro
desde cero. Lo que necesita es comprobar que lo que le contaron es cierto.

**De dónde llega:**

| Vía | Contexto con el que llega |
| --- | --- |
| Enlace por WhatsApp tras una conversación | El más frecuente. Móvil, datos, poca paciencia. La tarjeta de previsualización del enlace importa tanto como la página |
| Recomendación de un conocido | Llega con confianza prestada, quiere confirmarla |
| Búsqueda del nombre "Volutus" | Ya conoce el nombre, solo quiere encontrarlos |
| Búsqueda genérica de proveedores | Prácticamente inexistente en esta etapa, y no se diseña para él |

**Qué le preocupa antes de decir que sí** `[x]`, en sus palabras, aportadas por
el equipo:

1. "¿Qué hacen ustedes?" y, enseguida, **"¿eso me sirve a mí?"**
2. **"¿Cuánto me cobran?"** Es la que más pesa.
3. **"¿En cuánto tiempo lo tienen listo?"**
4. **"¿Qué tengo que entregarles yo para que puedan hacerlo?"**

La cuarta es la más valiosa de las cuatro y casi ninguna página de software la
responde. Revela la ansiedad real del cliente: no teme que no sepáis programar,
teme quedar atrapado en un proceso que no entiende y que dependa de él.
Responderla es una ventaja competitiva barata.

**A quién NO le hablamos:**

- A quien busca el precio más bajo del mercado.
- A quien quiere una página lista mañana.
- A empresas grandes con procesos de proveedor formales, que hoy no se pueden
  atender.
- A otros desarrolladores. La página no es un portafolio para colegas, aunque
  enlace código.

## 3. La promesa y la prueba `[~]`

**Hecho declarado por el equipo (2026-09-13), y es el dato que condiciona toda
la página:** a esta fecha **no hay clientes que hayan pagado**. Lo que existe
son dos trabajos propios:

| Trabajo | Qué es | Quién lo valida |
| --- | --- | --- |
| `ponlenota.cl` | Producto propio, en línea | Nadie externo, todavía |
| Agente de IA para *incident response* | **Segundo lugar en una hackathon de IA agéntica**, con repositorio | Un jurado externo. Es la única prueba validada por un tercero |

**La promesa, en una frase que pueda ir de titular** `[~]` *(propuesta del
asesor, pendiente de validación):*

> **Construimos software que puedes abrir y revisar.**

Entradilla que la acompaña:

> Un producto en línea y un agente de IA premiado en una hackathon. Todo con
> su enlace y su código a la vista. Cuéntanos qué necesitas y te respondemos en
> menos de 48 horas hábiles.

Por qué esta y no otra: el visitante llega a **verificar**, no a descubrir el
rubro. El titular le entrega justo eso, es comprobable en el mismo momento y
convierte en ventaja la única credencial que hoy existe, obra abierta. Una
promesa de resultado de negocio ("ahorra horas", "vende más") no se puede
sostener sin un solo cliente que lo demuestre.

**Por qué habría de creernos, la prueba:**

| Afirmación | Con qué se sostiene | ¿La tenemos ya? |
| --- | --- | --- |
| Llevamos un producto propio a producción | `ponlenota.cl` en línea, con capturas y enlaces | Sí |
| Sabemos construir agentes de IA que funcionan | Segundo lugar en hackathon de IA agéntica, con repositorio público y jurado externo | Sí, y es la prueba más fuerte que existe hoy |
| Medimos el rendimiento de lo que hacemos | Lighthouse público de los sitios propios, con la fecha de la medición | Sí, si se publican los números |
| "Calidad de nivel empresarial" | Nada. No hay ningún cliente empresarial | **No. Se elimina de la página.** |
| "Confían en nosotros" con logos de clientes | Nada | **No. No se insinúa siquiera.** |

**Regla que se deriva:** cada afirmación de la página va con su enlace, su
número o su repositorio. Lo que no se pueda enlazar, no se dice. Es la única
forma de que una empresa sin clientes resulte creíble: no aparentando
trayectoria, sino mostrando obra verificable.

**Respuesta a cada objeción de la sección 2:**

| Objeción | Dónde se responde | Cómo |
| --- | --- | --- |
| "¿Qué hacen y eso me sirve a mí?" | Portada y bloque 4 | Resultados en el idioma del cliente, no tecnologías. "Una app Android en producción", no "Kotlin" |
| "¿Cuánto me cobran?" | Un estimado en la página de cada servicio | **Decisión 48: cada servicio tiene un estimado de precio** que se calcula según lo que se marca, en UF y sin IVA. Dice que es un estimado: el precio final llega en la cotización, cuando se entiende el proyecto. La primera respuesta llega pronto, pero no es la cotización (decisión 43) |
| "¿En cuánto tiempo?" | Bloque 4 | Rango de plazos por tipo de proyecto, nunca una promesa única |
| "¿Qué tengo que entregar yo?" | Bloque 4, dentro del "cómo lo hacemos" | Lista concreta de lo que se le pide al cliente en cada paso |

---

## 4. Arquitectura de la página `[~]`

Orden acordado con el equipo. El tema de color de cada bloque viene de la
decisión A.4.

| # | Sección | Qué tiene que conseguir | Contenido | Tema | Estado |
| --- | --- | --- | --- | --- | --- |
| 1 | Portada | Que se entienda qué hacemos y qué hacer, sin desplazar | Titular, entradilla, acción principal, pieza atmosférica de marca | Cielo | `[~]` |
| 2 | Demostración, el índice de proyectos | Mostrar en vez de contar, y dar algo que se pueda abrir y revisar | Lista de proyectos, cada uno con enlace a su repositorio o a su sitio en línea. Dos de ellos con hueco reservado para la captura de los que están en desarrollo | Plano | `[~]` |
| 3 | Métricas | Probar la capacidad técnica con números | Datos reales en Geist Mono sobre fondo de plano | Plano | `[~]` |
| 4 | Qué hacemos y cómo lo hacemos | Responder la objeción silenciosa: en qué me meto, cuánto tarda y qué queda fuera | Proceso real en 3 o 4 pasos con plazos, más una lista corta de qué sí y qué no aceptamos | Cielo | `[~]` |
| 5 | Contacto | Convertir | Formulario | Cielo | `[~]` |

**Nota sobre el bloque 4.** En la arquitectura original era "sobre nosotros".
Vaciado al decidir que no aparecen personas, se reemplaza por "qué hacemos y
cómo lo hacemos". Condiciones para que no se descontrole:

1. **Es un bloque, no dos.** El *cómo* manda y el *qué* va subordinado. Si se
   parten en dos secciones, la página vuelve a crecer sin motivo.
2. **Máximo cinco ítems en el *qué*,** nombrados por el resultado que recibe el
   cliente, no por la tecnología que se usa. "Una app Android en producción",
   no "Kotlin · Jetpack Compose · Material 3".
3. **El *cómo* lleva plazos.** Un proceso sin tiempos no responde la pregunta
   que el visitante trae.
4. **Se dice también lo que no hacemos.** Es lo que da carácter y filtra los
   encargos malos antes de la primera reunión.
5. Las tecnologías dejan de ser protagonistas. Si aparecen, es como pie de
   página, nunca como argumento de venta.

> **Reemplazado por la decisión 16 (2026-09-30), pendiente del voto de
> Rodrigo:** los socios aparecen en `/nosotros` con nombre, rol y foto.
> **Y por la decisión 34 (2026-10-13):** cada socio enlaza su GitHub y su
> LinkedIn desde su tarjeta.
> **Y por la decisión 58 (2026-10-22):** cada artículo lleva la firma del
> socio que lo escribió, con su foto.
> **Y por la decisión 66 (2026-10-31):** la firma queda solo en las opiniones;
> las guías las firma Volutus.

**Personas en la página** `[x]`: **no aparece ninguna.** Sin nombres, sin
retratos, sin firmas, **y sin enlaces a perfiles personales de GitHub o
LinkedIn**. Habla la empresa en primera persona del plural. Un apartado "sobre
nosotros" queda para una versión posterior, fuera del alcance de esta.

**Lo que sí se enlaza: el código de cada proyecto.** Repositorios, no personas.
Es la prueba técnica verificable sin exposición personal.

**Regla dura que se deriva:** un proyecto que no tenga **repositorio público o
URL en línea que se pueda abrir** no entra en la página. Sin excepciones. Es la
misma regla de la sección 3 aplicada al listado: lo que no se puede enlazar, no
se dice. Para una empresa sin clientes, la obra abierta es la única credencial
que tiene.

**Inventario real de proyectos (aportado por el equipo, 2026-09-13):**

| Proyecto | En línea | Repositorio | ¿Entra? |
| --- | --- | --- | --- |
| PonleNota | `ponlenota.cl` | `VolutusDevelopment/PonleNota-WEB` | Sí |
| Agente de *incident response* (2.º lugar hackathon) | No | `DiegoPyLL/Hackathon-Huawei-Cloud-MaaS` | Sí, y va destacado |
| LapMaster | Sin dato | Sin dato | No, mientras no haya enlace |
| beatrizberger.cl | Por confirmar | Sin dato | Pendiente de confirmar |
| Prospector Places | Sin dato | Sin dato | No, mientras no haya enlace |
| RepoBase BPL | Sin dato | Sin dato | No, mientras no haya enlace |
| Agente IA HelpDesk | Sin dato | Sin dato | No, salvo que sea el mismo de la hackathon |

La lista pasa de seis tarjetas no verificables a **dos proyectos abiertos**.
Es una mejora: dos cosas que se pueden abrir valen más que seis que nadie
puede comprobar.

**Titularidad de los repositorios** `[x]`: **se transfieren todos a la
organización `VolutusDevelopment`.** Decisión del equipo. El repositorio de la
hackathon sale de la cuenta personal `DiegoPyLL` antes de publicar la página.
GitHub mantiene las redirecciones, así que no se rompe ningún enlace existente.

Motivo: la página afirma que Volutus es una empresa, y hasta ahora la mitad de
su obra figuraba a nombre de un particular. Una organización con la obra
dentro es, por sí sola, parte de la validación que esta página busca.

**Antes de publicar hay que verificar que los dos repositorios son públicos.**
Un enlace a un repositorio privado devuelve un 404 y produce el efecto
contrario al buscado.

**Dónde aparece la acción principal y cuántas veces** `[x]`: **dos veces.** El
botón "Cuéntanos tu proyecto" en la portada, que lleva al formulario, y el
formulario propio al final. Nada más. Una barra fija que persiga al visitante
con el mismo botón es ruido en una página que se lee en un minuto.

**Qué ve alguien que no baja nada, la primera pantalla** `[~]`:

1. El logo, arriba a la izquierda.
2. El titular de la sección 3.
3. Una entradilla de dos líneas con la prueba y el plazo de respuesta.
4. El botón "Cuéntanos tu proyecto" y, secundario, "Ver proyectos".
5. La pieza atmosférica de marca, **contenida**, nunca a pantalla completa.

La regla que manda aquí: si la pieza visual empuja el titular fuera de la
pantalla en un móvil de 360 px de ancho, la pieza se reduce. El texto gana
siempre, porque es lo único que casi todos van a leer.

## 5. Voz y copy `[~]`

**Tratamiento:** `[x]` **Tuteo.** "Cuéntanos qué necesitas." Se mantiene en toda
la página, botones, mensajes de error, validaciones del formulario y correos de
respuesta. Decisión de Rodrigo; voto del socio no registrado.

Se descartó el usted (choca de frente con la persona que "conversa al mismo
nivel" del anexo A.1) y el impersonal (no ofende a nadie y tampoco conecta con
nadie).

**Cómo hablamos, tres adjetivos y un contraejemplo de cada uno** `[~]`
*(propuesta del asesor derivada de los anexos A.1 y A.2, pendiente de
validación del equipo):*

| Somos | No somos |
| --- | --- |
| **Precisos.** Cada afirmación va con su número o no se hace. | Vagos: "soluciones a medida", "calidad de nivel empresarial". |
| **Directos.** Decimos alcance, plazo y qué no hacemos. | Evasivos: "conversemos y lo vemos". |
| *Acotación:* al no publicarse precios, "directos" se demuestra en lo que sí está escrito (plazos, proceso, lo que no hacemos) y en responder con un rango real en el primer correo. | |
| **Del mismo nivel.** Explicamos sin jerga y sin condescendencia. | Ni sabihondos ("arquitectura hexagonal orientada a eventos") ni simplones ("te hacemos una web bonita"). |

**Cómo se nombran las cosas, glosario** `[~]`

Volutus se presenta como **empresa de desarrollo de software**. Decisión de
Rodrigo. Se descartó "estudio de ingeniería" (palabra prestada mientras no haya
obra publicada que la respalde) y declarar el tamaño de forma explícita
("somos dos ingenieros"), que el asesor recomendaba como diferenciador frente a
los equipos que subcontratan.

*Resto del glosario: propuesta del asesor, pendiente de validación. Vocabulario
de Chile.*

| Lo llamamos | No lo llamamos | Por qué |
| --- | --- | --- |
| Empresa de desarrollo de software | Estudio, agencia, software factory | Es lo decidido, y se mantiene igual en toda la página |
| Proyecto | Solución | "Solución" no significa nada y suena a folleto |
| Cliente | Partner, aliado estratégico | Nadie habla así fuera de una presentación |
| Reunión | Call, meeting | Se escribe en español en toda la página |
| Cotización | Presupuesto, quote | Es la palabra que usa el cliente chileno |

**Textos de los botones** `[~]`

Cada botón dice lo que va a pasar, y el mensaje posterior confirma en los
mismos términos.

| Dónde | Texto | Qué confirma después |
| --- | --- | --- |
| Acción principal, portada | Cuéntanos tu proyecto | Lleva al formulario |
| Acción secundaria, portada | Ver proyectos | Lleva al bloque de demostración |
| Envío del formulario | Enviar mensaje | "Mensaje enviado." |
| Estado de carga | Enviando… | El botón queda desactivado, nunca desaparece |

**Mensajes del sistema.** Mismo tuteo, y dicen qué hacer, no qué falló:

| Situación | Texto |
| --- | --- |
| Falta un campo | "Falta tu correo." (nunca "Campo requerido") |
| Correo mal escrito | "Revisa tu correo." |
| Envío correcto | "Mensaje enviado, te responderemos pronto." |
| Fallo del envío | "No pudimos enviar tu mensaje. Escríbenos directamente a contacto@volutus.cl." |

**Compromiso público:** responder **pronto**, sin un plazo en horas
(decisión 43). La cotización no es la primera respuesta: llega cuando se
entiende el proyecto. Si se escribe en la página, se cumple.

**Correo de contacto:** `contacto@volutus.cl`. El Gmail personal que hoy
aparece en el `JSON-LD` se retira: contradice la decisión de hablar como
empresa y es comida para rastreadores de spam.

## 6. Identidad visual `[~]`

*Color y tipografía cerrados. Espaciado, forma e imagen pendientes.*

### Color `[x]`

La página usa **dos temas por zona**, no un modo oscuro conmutable. El corte
está definido en el anexo A.4: la portada y el cierre van en *cielo*, la zona
de demostración va en *plano*.

**Color de marca:** `#38A9E8`, cielo de mediodía. Es el color del logo, de la
onda y de las superficies de identidad. **No se usa nunca para texto ni para
botones sobre fondo claro:** da 2.48:1, por debajo del mínimo de 4.5:1. Sobre
el tema plano sí funciona (6.71:1) y ahí se usa tal cual.

**Tema cielo (claro):**

| Uso | Valor | Contraste sobre el fondo |
| --- | --- | --- |
| Fondo | `#F6F9FC` | base |
| Superficie | `#FFFFFF` | base |
| Texto principal | `#0A1A2A` | 16.64:1 |
| Texto secundario | `#47607A` | 6.17:1 |
| Líneas y bordes | `#D6E2EC` | decorativo |
| Marca (solo superficies) | `#38A9E8` | 2.48:1, no apto para texto |
| Acción (enlaces y botones) | `#116492` | 6.09:1, blanco encima 6.44:1 |
| Acción hover | `#0F5780` | 7.37:1 |
| Acción activa | `#0C4565` | 9.67:1 |
| Éxito | `#12714B` | 5.70:1 |
| Aviso | `#8A5A00` | 5.61:1 |
| Error | `#B3261E` | 6.19:1 |

**Tema plano (oscuro):**

| Uso | Valor | Contraste sobre el fondo |
| --- | --- | --- |
| Fondo | `#0A1A2A` | base |
| Superficie | `#122638` | base |
| Texto principal | `#E6EEF6` | 15.01:1 |
| Texto secundario | `#9DB2C6` | 8.05:1 |
| Líneas y bordes | `#1E3348` | decorativo |
| Acción y marca | `#38A9E8` | 6.71:1 |
| Botón primario | fondo `#38A9E8`, texto `#0A1A2A` | 6.71:1 |
| Éxito | `#4FCF96` | 8.96:1 |
| Aviso | `#E8B14C` | 9.06:1 |
| Error | `#FF8A80` | 7.70:1 |

**¿Hay modo oscuro conmutable?** `[ ] sí  [x] no  [ ] más adelante`. Los dos
temas son zonas de la página, no una preferencia del usuario.

Los neutros llevan la misma tonalidad azulada que la marca, ningún gris puro.
Los semánticos son independientes del acento y no se usan como color de marca.

### Tipografía `[x]`

| Rol | Familia | Grosores | De dónde se carga |
| --- | --- | --- | --- |
| Titulares y wordmark | Geist | 400, 800 | Autohospedada, `woff2` variable con subset latino |
| Texto | Geist | 400 | La misma variable |
| Datos, métricas y código | Geist Mono | 400 | Autohospedada, subset latino |

Reglas de uso, obligatorias (razón en el anexo A.7):

- Solo 400 y 800. Nunca 500 ni 600.
- Titulares grandes con `letter-spacing: -0.03em`.
- Wordmark `VOLUTUS` en mayúsculas con tracking positivo amplio.
- Geist Mono solo para números y datos reales, nunca como decoración.

**Escala de tamaños:** ocho pasos, y no se sale de ahí. Los títulos, en cuatro niveles (decisión 50).

| Paso | Tamaño | Uso |
| --- | --- | --- |
| `xs` | 13 px | Etiquetas, pies |
| `sm` | 15 px | Texto secundario |
| `base` | 17 px | Texto corrido |
| `lg` | 22 px | Entradilla; título de un elemento (nivel 4) |
| `xl` | 34 px | Cifras, citas y nombres destacados: proyectos, fases y el formulario |
| `bloque` | fluido, 22 a 28 px | Título de bloque (nivel 3) |
| `seccion` | fluido, 26 a 52 px | Título de sección (nivel 2) |
| `2xl` | fluido, 40 a 76 px | Título de página (nivel 1) |

### Espaciado y forma `[x]`

| Concepto | Valor |
| --- | --- |
| Unidad base de espaciado | 4 px, escala de 4 a 96 |
| Ancho máximo del contenido | 1200 px, con `padding-inline` de 24 px |
| Medida de lectura | 68 caracteres máximo en texto corrido |
| Radio de esquinas | **4 px**, uniforme en todo el sitio |
| Sombras | **Ninguna** |

**Radio 4 px (decisión de Rodrigo; voto del socio no registrado).** Se descartó
la esquina recta absoluta, que con Geist resultaba dura, y el radio amable de
10 a 12 px, que es el aspecto por defecto de las plantillas SaaS y apunta justo
a la prohibición principal de A.2.

**Sin sombras, por decisión, no por olvido.** La separación entre planos se
hace con color de superficie y una línea de 1 px. Una sombra dice "esto flota",
y en esta página nada flota. Además evita repintados y `will-change`
innecesarios.

**Regla de jerarquía:** borde, relleno, radio y fondo propio son recursos
caros. Si todos los bloques los llevan, dejan de significar nada. Se reservan
para lo que de verdad tiene que destacar, que en esta página es la acción
principal y los datos de la zona de plano.

### Imagen y gráfica `[x]`

**Regla de las dos capas.** Es la que resuelve la tensión entre "sin sombras ni
degradados" y "que no se vea pobre":

| Capa | Qué incluye | Reglas |
| --- | --- | --- |
| Interfaz | Botones, campos, tarjetas, tablas, datos | Sin sombras, sin degradados, radio 4 px, color plano |
| Atmósfera de marca | Una o dos piezas grandes en toda la página | Aquí sí hay luz, profundidad y tonalidad, y se resuelve como **imagen**, nunca simulada en CSS o SVG |

**Qué tipo de imágenes usamos:**

1. **Pieza atmosférica de marca: la nube volutus, fotorrealista.** Cielo real,
   luz rasante, calidad de cuadro. Como máximo dos apariciones en la página.
   Se genera y se exporta a `webp` con `srcset`, dimensiones explícitas y peso
   máximo de **120 KB** en el tamaño que recibe un móvil.
2. **Gráfica vectorial propia:** la onda de marca, diagramas e iconos, en SVG
   inline, de un solo color, sin degradados. Los iconos de los servicios son
   glifos macizos en itálica (decisión 41); los demás, de trazo.
3. **Capturas reales de producto: dos espacios reservados.** El diseño deja
   dos huecos preparados que el equipo rellena con los proyectos que está
   desarrollando. Hasta que lleguen las capturas, el hueco se ocupa con un
   marcador sobrio del sistema (superficie, borde de 1 px y etiqueta), nunca
   con una imagen de relleno.

   Especificación del hueco, para que la imagen real entre sin romper nada:
   proporción fija 16:10, `width` y `height` explícitos en el HTML, `webp` con
   `srcset`, peso máximo 90 KB en el tamaño de móvil y `loading="lazy"`. Así el
   CLS se mantiene en 0 antes y después de tener las capturas.

**Qué NO usamos, nunca:**

- Fotos de banco de imágenes, y en especial gente sonriendo señalando una
  pantalla.
- Ilustración vectorial con degradados suaves y sombritas, el estilo por
  defecto de las plantillas y de las IA de diseño baratas.
- Iconografía 3D genérica.
- Fotorrealismo **simulado** en CSS o SVG: cuesta más pintar que la foto que
  pretende evitar.
- Degradados RGB, morado, y cualquier cosa que delate generación automática.

**Consecuencia sobre lo que ya existe:** el video del hero actual queda
descartado. Son 464 KB en `webm` y 512 KB en `mp4` con `preload="auto"`,
compitiendo por ancho de banda en la pantalla donde se mide el LCP, a cambio
de decoración que no demuestra nada. Lo sustituye la pieza atmosférica como
imagen.

**¿Hay logo? ¿Dónde están los archivos?** Todavía no. La forma está decidida
(anexo A.6: la onda, un solo trazo, geometría). Los archivos SVG se producen en
la sesión de rediseño y viven en `public/image/`.

## 7. Componentes `[x]`

Solo las piezas que la página necesita de verdad. Cada una existe en los dos
temas, cielo y plano.

| Componente | Estados que necesita | Dónde se usa |
| --- | --- | --- |
| Botón principal | reposo, hover, foco, pulsado, desactivado, cargando | Acción principal en portada y envío del formulario |
| Botón secundario | reposo, hover, foco, pulsado | "Ver proyectos" en portada |
| Enlace de texto | reposo, hover, foco, visitado | Enlaces a repositorios y sitios en línea |
| Campo de formulario | reposo, foco, error, desactivado | Contacto |
| Área de texto | los mismos del campo | Descripción del proyecto |
| Tarjeta de proyecto | reposo, hover, foco | Índice de proyectos |
| Dato de métrica | único | Bloque de métricas, con Geist Mono |
| Barra de navegación | reposo, fija al desplazar | Toda la página |
| Separador de zona | único | Los dos cortes de tema |

**Reglas transversales, no negociables:**

1. **El foco de teclado se ve siempre.** Contorno de 2 px con 2 px de
   separación, en `#116492` sobre cielo y `#38A9E8` sobre plano. Nunca se
   elimina el contorno del navegador sin poner uno propio encima.
2. **Área táctil mínima de 44 × 44 px** en todo lo pulsable, aunque el elemento
   se vea más pequeño.
3. **El error nunca se comunica solo con color.** Siempre color más texto más
   `aria-invalid`, para quien no distingue rojo de gris.
4. **El botón que envía no desaparece mientras carga.** Cambia a "Enviando…" y
   se desactiva, conservando su ancho para no mover el layout.
5. Ningún componente lleva sombra. La jerarquía la dan el color de superficie y
   una línea de 1 px.

## 8. Responsive, accesibilidad y rendimiento `[x]`

**Puntos de quiebre:**

| Nombre | Ancho | Tratamiento |
| --- | --- | --- |
| S | menos de 640 px | Una columna. Es el caso principal: el enlace se abre desde WhatsApp |
| M | 640 a 1023 px | Una columna con más aire |
| L | 1024 a 1439 px | Dos columnas donde aporte |
| XL | 1440 px o más | Contenido tope a 1200 px, el resto es margen |

**¿Se diseña primero móvil o escritorio?** **Móvil primero, y no como fórmula.**
El visitante típico abre el enlace desde una conversación de WhatsApp, en la
calle, con datos móviles. El escritorio es el caso secundario.

**Contraste mínimo que aceptamos:** 4.5:1 en texto normal y 3:1 en texto
grande. Ya verificado en la sección 6 para los dos temas. Si un color de marca
no llega, se ajusta el color, nunca el listón.

**Qué tiene que funcionar sin JavaScript:**

- Todo el contenido y todos los enlaces, incluidos los de los proyectos.
- La navegación entre bloques.
- El formulario: envío nativo por `POST` como reserva. El JavaScript solo
  mejora la validación y evita recargar la página.
- Lo único que se pierde sin JavaScript son las animaciones de aparición, que
  por definición son prescindibles.

**Movimiento:** todo se desactiva con `prefers-reduced-motion: reduce`. Cada
animación tiene que justificar su presencia o no entra.

**Presupuesto de carga:**

| Métrica | Objetivo |
| --- | --- |
| Peso total de la primera carga | 250 KB o menos |
| HTML con el CSS crítico incrustado | 50 KB o menos |
| JavaScript enviado al navegador | 15 KB o menos |
| Tiempo hasta que se ve el contenido (LCP), 4G | menos de 1,5 s |
| CLS | 0 |
| INP | menos de 200 ms |

**Idiomas:** solo español de Chile (`es-CL`). Sin infraestructura de traducción
en esta versión.

## 9. SEO y metadatos `[~]`

| Campo | Valor |
| --- | --- |
| Dominio canónico | `https://volutus.cl/` (hoy el código dice `example.com` en canonical, sitemap, Open Graph y JSON-LD) |
| Título de la pestaña | `Volutus, desarrollo de software en Chile` *(propuesta)* |
| Descripción | `Construimos software que puedes abrir y revisar: productos en línea, código público y un agente de IA premiado. Cuéntanos tu proyecto y respondemos en 48 horas hábiles.` *(propuesta)* |
| Imagen para compartir (OG) | La pieza atmosférica de la nube volutus, 1200 × 630, `jpg` o `webp` optimizado |
| ¿Se indexa? | Sí, sin restricciones |
| Idioma | `es-CL` |
| Correo en datos estructurados | `contacto@volutus.cl`, nunca un correo personal |
| Palabras por las que queremos aparecer | "Volutus", "Volutus software", "Volutus Chile". Búsqueda de marca, no genéricas: ver la consecuencia sobre SEO en la sección 1 |

## 10. Medición `[x]`

Solo eventos que vayan a cambiar una decisión. Lo demás es ruido que hay que
mantener para siempre.

| Evento | Cuándo se dispara | Para qué decisión sirve |
| --- | --- | --- |
| `form_enviado` | El formulario se envía correctamente | Es el único indicador de éxito real de la página |
| `form_error` | Falla el envío | Si aparece más de una vez, hay un fallo que está costando clientes en silencio |
| `cta_principal` | Clic en "Cuéntanos tu proyecto" | Si se pulsa mucho y se envía poco, el problema está en el formulario, no en la portada |
| `proyecto_abierto` | Clic en el enlace de un proyecto o repositorio | Dice qué obra convence. Si nadie los abre, el índice de proyectos no está cumpliendo su función |
| `scroll_demostracion` | El visitante llega al bloque 2 | Si casi nadie llega, la portada no está reteniendo y hay que rehacerla |

**Herramienta:** Vercel Web Analytics, ya en uso vía el snippet oficial, sin
paquete de npm. Sin cookies, sin aviso de consentimiento, peso mínimo. No se
añade Google Analytics: coste de rendimiento y de privacidad sin beneficio para
esta página.

**Qué se mira y cada cuánto:** una revisión de diez minutos al mes. Se miran
mensajes recibidos, porcentaje de envío sobre visitas y proyectos abiertos.
Nada más.

## 11. Alcance y restricciones `[x]`

**Lo que SÍ entra en la primera versión:**

- Una sola página, con los cinco bloques de la sección 4.
- Los dos temas de zona, cielo y plano.
- Logo nuevo: símbolo de onda, wordmark y favicon, en sus versiones para fondo
  claro y oscuro.
- Índice con los **tres** proyectos verificables, cada uno con su enlace.
- Formulario de contacto que llega a `contacto@volutus.cl`.
- Pieza atmosférica de marca y dos huecos reservados para capturas.
- Metadatos completos con el dominio real, incluida la imagen de
  previsualización del enlace.

**Lo que NO entra, y cuándo se revisará:**

| No entra | Cuándo se revisa |
| --- | --- |
| ~~Apartado "sobre nosotros" con personas~~ | Entró en `/nosotros` con la decisión 16 (2026-09-30) |
| Precios cerrados, de lista | Cuando el equipo tenga horas reales por módulo. Hoy hay un estimado (decisión 48) |
| ~~Blog o artículos~~ | Entró en `/articulos` con la decisión 39 (2026-10-14) |
| Casos de estudio | Cuando exista el primer cliente que pague y autorice contarlo |
| Testimonios y logos de clientes | Lo mismo. Hasta entonces no se insinúan |
| Agendamiento en calendario | Si el formulario resulta demasiado lento en la práctica |
| Segundo idioma | Fuera de alcance |
| Modo oscuro conmutable | Fuera de alcance: los dos temas son zonas, no una preferencia |
| Gestor de contenidos | Fuera de alcance. El contenido cambia pocas veces al año |
| Chat en vivo | Fuera de alcance. Dos personas no pueden sostenerlo |

**Restricciones técnicas conocidas:**

| Restricción | De dónde viene |
| --- | --- |
| React solo en build, nunca en el navegador | Arquitectura actual de prerender, y es la razón de que el JavaScript enviado sea mínimo |
| Formulario dependiente de una función serverless y de `RESEND_API_KEY` | Integración con Resend en Vercel |
| Sin dependencias nuevas salvo justificación explícita | `CLAUDE.md` del repositorio |
| 8 vulnerabilidades de dependencias detectadas en la rama principal (4 altas, 4 moderadas) | Dependabot. **Hay que resolverlas antes de publicar**, la seguridad es prioridad declarada del proyecto |
| El dominio `volutus.cl` debe estar registrado y apuntando | Sin él, los metadatos siguen apuntando a `example.com` |

**Presupuesto y plazos:** sin definir. Es lo único del documento que sigue sin
tener dueño ni fecha.

## 12. Registro de decisiones


| # | Fecha | Decisión | Qué descartamos y por qué | Quién |
| --- | --- | --- | --- | --- |
| 1 | 2026-09-13 | Desempata Rodrigo cuando no hay acuerdo | Una regla objetiva sin nombre propio: no cierra nada en caliente | Rodrigo |
| 2 | 2026-09-13 | Dos temas por zona: cielo arriba, plano en la zona técnica, cielo al cierre | Quedarse solo en azul cielo (indistinguible del resto de la industria) y solo en azul de plano (pierde el vínculo con el nombre) | Ambos |
| 3 | 2026-09-13 | El corte de tema ocurre en un borde seco, dos veces en toda la página | El fundido progresivo: sería un degradado de scroll, justo lo prohibido | Ambos |
| 4 | 2026-09-13 | Logo = símbolo más palabra, con símbolo autónomo para favicon | Solo wordmark: dejaba sin marca todos los espacios cuadrados | Ambos |
| 5 | 2026-09-13 | El símbolo es una onda de un solo trazo, geométrica | La nube como sección técnica con curvas de nivel: a 16 px es una mancha | Ambos |
| 6 | 2026-09-13 | Tipografía Geist y Geist Mono | Archivo (anónima) e IBM Plex (recomendada por el asesor). Riesgo asumido: Geist se asocia al ecosistema Vercel | Rodrigo |
| 7 | 2026-09-13 | Color de marca `#38A9E8`, con `#116492` para toda acción y texto | Usar el celeste para texto o botones: 2.48:1, incumple accesibilidad | Rodrigo |
| 8 | 2026-09-13 | Radio 4 px y cero sombras en la interfaz | Esquina recta absoluta (dura con Geist) y radio de 10 a 12 px (estética de plantilla SaaS) | Rodrigo |
| 9 | 2026-09-13 | La riqueza visual viene de una pieza atmosférica en imagen, no de efectos en código | Fotorrealismo simulado en CSS o SVG: coste de pintado alto y aspecto de plantilla | Ambos |
| 10 | 2026-09-13 | Se elimina el video del hero | Mantenerlo: medio megabyte en la pantalla donde se mide el LCP, sin aportar prueba | Rodrigo |
| 11 | 2026-09-13 | No se publican precios en la página | Publicar un precio de entrada ("desde $X"), que el asesor recomendaba para filtrar y para sostener la promesa de ser directos. Coste asumido: la página no responde la objeción que más pesa, y esa promesa queda rebajada | Rodrigo |
| 12 | 2026-09-13 | La página es de respaldo, no de captación por búsqueda | Apostar el proyecto al SEO: dominio nuevo y sin obra publicada no compite por búsquedas genéricas en este plazo | Ambos |
| 13 | 2026-09-13 | Solo entran proyectos con enlace abrible; la obra se transfiere a la organización | Mantener seis tarjetas no verificables y repositorios a nombre personal | Ambos |
| 14 | 2026-09-30 | La página es un día: mañana en la portada, noche en el pie (A.8). Pendiente del voto de Rodrigo, ver pregunta 9 | Los dos temas con corte seco (A.3 y A.4): la portada se veía monocromática y no contaba nada. Las filas de nubes de ilustración con contorno: pedían atención en vez de acompañar el mensaje | Diego |
| 15 | 2026-09-30 | La página es una caída: empieza en la nube de la portada y termina en el mar del pie, sin volver a aclararse. Un solo corte de claro a oscuro, entre Proyectos y Métricas, tapado por las tarjetas de las cifras; desde ahí cada sección es más honda que la anterior (`hondura-1` a `hondura-3`) hasta el mar. El formulario va en una tarjeta clara, que resuelve lo que A.4 temía del descenso sin retorno. Concreta A.8 en azules. Pendiente del voto de Rodrigo | El retorno a cielo de A.4, que hacía rebotar la página, y los tonos cálidos de las horas intermedias de A.8 | Diego |
| 16 | 2026-09-30 | «Quiénes somos» en `/nosotros`, con nombre, rol y foto de los socios, y el origen del nombre contado solo con hechos comprobables. Reemplaza la decisión de §4 «Personas en la página». Pendiente del voto de Rodrigo | Seguir sin personas, como fijaba §4 | Diego |
| 17 | 2026-09-30 | Servicios en paneles numerados superpuestos (referencia: vwlab.io), con el radio de 28 px que ya usaba la vitrina | El acordeón copiado de orderful.com | Diego |
| 18 | 2026-09-30 | El contacto con la composición de surgehq.ai/enterprise: tarjeta oscura con el relato y tarjeta clara con el formulario; «Qué necesitas» en pastillas de selección múltiple | El menú desplegable de una sola opción | Diego |
| 19 | 2026-09-30 | El pie entra y sale como el de funkhaus.io: el interior baja y aparece, y las letras del logotipo caen de a una, atadas al scroll y sin JavaScript | El logotipo que subía de una pieza | Diego |
| 20 | 2026-09-30 | Página 404 con la nube, cabeceras de seguridad con una CSP estricta y `security.txt` | — | Diego |
| 21 | 2026-10-01 | La 404 trae un Duck Hunt: «Jugar» suelta patos desde dentro de la nube, y el que se caza cae a través de ella moviendo su aire con la misma simulación que el cursor. El código del juego se descarga recién al pulsar, y el botón lleva el mismo pato, punto por punto. Los patos van en la trama de puntos de la nube, pero con los colores del NES: excepción declarada a la paleta | Que salieran solos al cargar, que es movimiento que nadie pidió, y patos en la paleta de la marca | Diego |
| 22 | 2026-10-01 | En la 404 la nube ocupa todo el cielo sobre el aviso. «Jugar» deshace la volutus en cúmulos de buen tiempo repartidos por el ancho (10 en XL, 8 en L, 6 en M, 4 en S) sin perder material: entre todos cubren la misma área que el rollo. «Terminar» los vuelve a juntar. La transición se ve, y los patos salen de los cúmulos sin esperar a que lleguen. Excepción declarada a «una volutus, no un cúmulo», solo mientras se juega. El aire y la luz de la nube no cambian | La volutus como único escenario del juego: gruesa a la izquierda y un hilo a la derecha, los patos quedaban todos de un lado. La trama a 2 px. Siete cúmulos de tamaño fijo, que se quedaban con un tercio de la nube | Diego |
| 23 | 2026-10-01 | La partida de la 404 no termina sola: sigue hasta «Terminar». El pato al que le dispararon y no le dieron se burla antes de irse: vuela al claro del cielo más lejos de las nubes, se agranda al triple y se ríe en un globo «JA JA JA», en la trama de puntos, negro sobre blanco y en la letra del contador. Es lo que en el original hace el perro | Que la partida terminara sola si un pato se iba sin disparos | Diego |
| 24 | 2026-10-01 | Una página para los errores 5xx, en `/500`, con la misma escena y el mismo juego que la 404. Las dos páginas de error van sin pie: son una sola pantalla. Una sola página para todos los 5xx, así que no dice el código («Error del servidor»). En plan Free no se sirve: reemplazar la página 5xx de Cloudflare pide una Custom Error Rule, que es de plan Pro (ver README) | Pasar todo el sitio por el Worker para atrapar los 5xx: gasta una invocación por visita y no atrapa los errores del propio Worker | Diego |
| 25 | 2026-10-02 | El mar del pie es físico y sin borde, en todos los pies: once trenes de olas de Gerstner con la dispersión del agua honda (las largas corren más), espuma donde la superficie se pliega y que queda donde rompió, Fresnel del agua y el sol con la rugosidad de lo que no se ve. Se mira desde un bote que sube y baja con la marejada: el horizonte no se mueve y las crestas asoman sobre él; arriba queda aire para ellas, así que ningún borde las corta. El cursor toca el agua con la solución exacta para un impulso (Cauchy–Poisson), y su recorrido deja la estela de Kelvin. Trama de 3 px, la de la nube. De día, cobalto hondo, siempre más oscuro que el cielo | La marejada de senos y ruido, con la física al revés y cortada por el borde del lienzo; una simulación en malla para el cursor, que pedía texturas de medio float y no cubría a la vez lo cercano y lo lejano | Diego |
| 26 | 2026-10-02 | Al minuto de pestaña a la vista sale a nadar en el mar un pato, en la trama y con los colores NES: flota con el agua, deja estela y la ola que pasa delante lo tapa. Es un enlace a `/patos`, la escena de la 404 dedicada al juego, que empieza sola y no se indexa. Con movimiento reducido no sale | Un pato que cruzara la pantalla volando | Diego |
| 27 | 2026-10-04 | El pato del mar deja su propia estela (issue #31): anillos que nacen en el borde de su cuerpo y se abren a un tercio de lo que nada, así que su envolvente es la V de Kelvin de 19,47°. Cada anillo es cresta entre dos valles: dentro de la V se cancelan y en los brazos se suman, en líneas claras y oscuras. Su línea de flotación es una cresta sola que lo rodea, nade o no. La estela es de la partícula de agua: sube, baja y se mece con el pato. Quieto, no deja anillos nuevos | Los anillos de Cauchy–Poisson del cursor, que a la escala del pato caben en una celda y no se veían; una franja lisa dentro de la estela, que no se notaba | Diego |
| 28 | 2026-10-04 | El cursor y el dedo ya no tocan el mar: el agua solo la mueven las olas y el pato. El cielo sigue siendo viento para el cursor | Los anillos de Cauchy–Poisson y la estela de Kelvin del cursor (decisión 25) | Diego |
| 29 | 2026-10-05 | El pato del mar sale a flote apenas el mar asoma a medias en pantalla, y no al minuto: quien llega al pie lo ve salir. Con movimiento reducido sigue sin salir | Esperar un minuto de pestaña a la vista (decisión 26), que casi nadie alcanzaba a ver | Diego |
| 30 | 2026-10-05 | Los proyectos van en un mosaico (issue #33): una tesela por proyecto, con su ícono sobre una mancha en el color de fondo de su ícono, su nombre y una línea. El resto —resumen, capturas en una tira, cómo funciona y enlaces— va en una ficha, un `<dialog>` que en el teléfono ocupa la pantalla. Sumar obra suma una tesela, no pantallas | La vitrina desplegable de PonleNota, que abierta ocupaba varias pantallas y alargaba la página | Diego |
| 31 | 2026-10-05 | Los servicios van en una rueda desde 768 px (issue #32): un anillo de seis cards, todas a la vista, que gira por el camino corto con un resorte, arrastrando con inercia, con el trackpad de lado, con flechas o eligiendo el servicio. En S, un mazo que se apila al bajar, solo con CSS. Las cards llevan sombra de objeto: excepción declarada a la decisión 8 | Los paneles superpuestos de la decisión 17, llamativos pero que no decían qué ofrecemos y obligaban a pulsar cada uno. También se probaron un mazo en rejilla, un bento, lista y detalle, una mano de cartas y un carrusel con profundidad | Diego |
| 32 | 2026-10-12 | La rueda de servicios va en todos los tamaños: en S reemplaza al mazo, con la card del frente entera y sus vecinas asomando a los lados; se gira con el dedo. Los logros están siempre a la vista, sin entrada al scroll, uno bajo otro hasta M y lado a lado desde L; con ratón se inclinan hacia el cursor y la luz del metal lo sigue, como una placa en la mano | El mazo de S, donde cada card tapaba a la anterior. Un carrusel plano en S, M y L, que perdía la rueda. La fila de logros desde 768 px, que con tres logros desbordaba la pantalla y corría la página de lado | Diego |
| 33 | 2026-10-13 | «Quiénes somos» rehecho con la continuidad de la portada: abre bajo la misma nube y el mismo cielo (`Escena`), con el titular «Nos llamamos como una nube». La nube se mira de costado: el rollo cruza la cabecera casi paralelo a la pantalla, se le ve girar con el frente hacia arriba, como una Morning Glory que se acerca, y va siempre sobre el texto, nunca detrás. Es más grande que la de la portada (su lienzo no baja de 45svh), con la trama a 2 px y la textura de la foto: coliflor en la cresta y vetas finas en la cara. El nombre va como entrada de diccionario, con la definición textual del Atlas Internacional de Nubes; la Morning Glory, en foto (Mark Watson / Red Bull Content Pool) con sus cifras; cada dato de afuera lleva su cita numerada a una lista de fuentes. La marca va en un plano oscuro con la construcción del símbolo, la forma de trabajar en lista numerada y el cierre en la tarjeta oscura del contacto. Siguen sin aparecer personas: la decisión 16 espera nombres, roles y fotos | La cabecera azul plana y las secciones blancas sin pieza visual de la versión anterior | Diego |
| 34 | 2026-10-13 | La tarjeta de cada socio en `/nosotros` enlaza su GitHub y su LinkedIn, con el logo de cada red en un solo color. Reemplaza lo que quedaba de §4 «Personas en la página» | Seguir sin enlaces a perfiles personales, como fijaba §4 | Diego |
| 35 | 2026-10-13 | La rueda de servicios, más baja: las cards de atrás suben la mitad que antes, así cada mitad del anillo es un arco suave y no una C, y la rueda queda más cerca del titular. Las de atrás asoman apenas por su borde de arriba | Las de atrás alzadas hasta mostrar también su nombre, que curvaban el anillo en una C | Diego |
| 36 | 2026-10-13 | En `/nosotros`, «¿De dónde viene Volutus?» dice primero lo que es la nube —la definición del Atlas y la Morning Glory— y después lo que es para nosotros: cuatro rasgos en lista numerada, cada uno nacido de una palabra de la definición (aislada: única; con forma de tubo: simple; larga: imponente; baja, horizontal: al mismo nivel), con la marca de A.1, A.3 y A.6. Reemplaza la segunda acepción («Empresa») y la sección «Cómo trabajamos» | La entrada de diccionario con dos acepciones, que no decía por qué la nube | Diego |
| 37 | 2026-10-13 | El plano de la marca en `/nosotros` muestra la ola del logotipo, punto por punto, con la trama de la nube: al asomar se dibuja desde la S hasta la voluta, y el cursor o el dedo la mueven como viento, en un aire viscoso: se estira sin abrirse y vuelve a su forma en menos de un segundo. Título «Tres líneas de puntos». Sin JavaScript o sin WebGL queda la ola quieta | La construcción de la voluta de Fibonacci de una sola línea, que ya no era la marca | Diego |
| 38 | 2026-10-13 | Las nubes son una sola volutus física (`src/lib/volutus.js`), vista con una cámara de verdad por página: la portada desde el aire, a lo largo del rollo y con su base entera en el lienzo; /nosotros de costado; la 404 desde el suelo, viéndola llegar; la 500 pasando por encima, y /patos lejos, sobre el horizonte. El rollo mide 1,7 × 1,2 km, se forma en su frente, donde el aire sube, con la base plana en el nivel de condensación, y se evapora detrás en jirones: eso es lo que se ve rodar. Es un estratocúmulo: bultos bajos, sin torres, vetas en el frente laminar. La luz es la misma en todas las páginas: un sol alto detrás de quien mira, sin dorado, con una sola extinción, dispersión múltiple y la fase de las gotas; la bruma depende de la distancia (80 km de visibilidad) y aclara lo lejano hacia la luz de la nube, sin achicar sus puntos. El detalle llega hasta ~2,5 puntos según la distancia. El punto mide 2 px y nunca menos de 3 px del aparato, el lienzo se pinta a la densidad real de la pantalla (hasta 3×) y es un cuadrado redondeado, entre el círculo y el cuadrado. El cursor sopla en px de pantalla, suave y local, y la estela se cierra en ~1 s. Jugando, los cúmulos se reparten por el cielo, alto y bajo, a la distancia del rollo y hasta 3 km, se dan sombra y tapan al pato que pasa detrás. El mar no cambia | La perspectiva inventada (un rollo que se achicaba exponencialmente), el sol de media mañana con filo dorado, el sol rasante del alba (demasiado contraste), las torres de cúmulo, el giro rígido, el punto de 3 px en escritorio y 2 px en el teléfono pintado a 1,5×, el viento medido en altos del lienzo, que crecía con la nube y la deformaba entera, la cámara de la portada pegada al rollo, que lo cortaba abajo, la bruma que achicaba los puntos y deshacía la volutus hacia la derecha, y los cúmulos con una misma base, que quedaban en fila sobre el horizonte | Diego |
| 39 | 2026-10-14 | Cada servicio tiene su página, para explicar más de lo que cabe en su card y para que buscadores y agentes de IA lo encuentren por su nombre: qué incluye, cuándo sirve, qué le pedimos al cliente, la obra que lo prueba si la hay y las preguntas frecuentes, sin precios ni plazos. Cada una lleva el color de su card en la cabecera y una pieza propia en SVG, y termina en el formulario con el servicio marcado. Se suma `/articulos`, con guías cortas por servicio. Revisa la decisión 12 y la tabla de §11: la página sigue siendo de respaldo, pero ahora también apuesta por búsqueda | Una sola página con todos los servicios, que no se encontraba por cada uno | Diego |
| 40 | 2026-10-16 | Cada página de servicio cuenta lo que incluye con la forma de lo que entrega, y eso mismo se anima al bajar: la web partida por una onda, la tienda por fases con un índice fijo, el software como diagrama con el flujo de los datos, el agente como chat, la automatización con las tareas de hoy que se tachan, la gestión como un panel de módulos y la prospección del mapa a la planilla. Una línea por punto, tres señales y tres pedidos; las preguntas frecuentes, plegadas pero en el HTML, y lo que repetía otra parte de la página se quita | La misma plantilla para los siete servicios, con párrafos largos y todas las preguntas abiertas: se leía como un folleto y costaba recorrerla | Diego |
| 41 | 2026-10-16 | Los iconos de los servicios, en las cards de la rueda y en la fila de servicios, son glifos macizos inclinados 10°, como el logotipo y el número de la card: el dibujo se hace con el hueco, sin trazo. La tienda es una etiqueta de precio, la gestión unas carpetas con sus pestañas, la automatización un » que avanza, la prospección un blanco y la ley de datos un carnet. La guía de la ley sigue con sus iconos de trazo | Los iconos de trazo redondeado de cualquier paquete gratuito, con la chispa de la IA, el escudo con visto y el pin del mapa: se leían como hechos por una IA. También se probaron una trama de puntos, un plano técnico con cotas y objetos de la costa | Diego |
| 42 | 2026-10-16 | Las piezas de las páginas de servicio se redibujan en el idioma de los iconos (decisión 41): glifos macizos inclinados 10°, en blanco y medio blanco, con un solo dato concreto en Archivo. Al cargar cada una cuenta su historia una vez y se queda quieta: la marea llena la web, el sello cae sobre el pedido, el pedido sube solo por sus pasos. Con ratón se inclina hacia el cursor como la card del frente, sus tres capas se corren según su hondura y repite el gesto de su servicio; los glifos de las cards hacen el suyo al quedar al frente y al pasar el cursor. Solo CSS, salvo la posición del cursor, y quietas con movimiento reducido | Las escenas de interfaz con ventana de navegador, barras grises, avatar con chispa y paneles de relleno: el mismo problema que los iconos | Diego |
| 43 | 2026-10-17 | No se promete un plazo en horas: la página dice que una persona responde pronto. Responder y cotizar no son lo mismo: la cotización, con alcance y precio, llega cuando se entiende el proyecto, no en la primera respuesta. Las 48 horas hábiles quedan solo en /privacidad, para responder cuando alguien ejerce sus derechos sobre sus datos | Responder y cotizar en menos de 48 horas hábiles: un plazo demasiado corto para comprometerlo, y una cotización sin entender el proyecto | Diego |
| 44 | 2026-10-17 | Dos formas de trabajar, iguales en todo el sitio. Propiedad total: el producto es del cliente desde la entrega; la mantención es opcional, con los errores de nuestra autoría corregidos a nuestro costo y los cambios dentro del plan. Si el cliente se encarga de la mantención, los costos pasan a ser suyos. Suscripción: para quien no tiene el presupuesto completo; el producto pasa a ser suyo al terminar de pagar, con un costo mayor y cláusulas de mutuo acuerdo en caso de no pago. Se explica en `/articulos/dos-formas-de-trabajar` y en la pregunta «¿Qué pasa después de la entrega?» de cada servicio | Sin precios ni porcentajes (§3). Una sola forma de trabajo dejaba sin respuesta a quien no tiene el presupuesto completo | Diego |
| 45 | 2026-10-17 | Políticas de trato con el cliente, respondidas por el equipo: el presupuesto es único y depende del alcance y de los KPI; no se muestran casos de clientes, pero sí un mockup del diseño y de las necesidades; la solución se diseña para funcionar sin internet cuando el trabajo lo necesita; no se especializa en una tecnología; la solución queda documentada y fácil de modificar, o la opera Volutus con un costo asociado; la confidencialidad se firma si el cliente la pide, sin obligación de trabajar con esa persona; se reside en Santiago, con reuniones telemáticas preferentes y presenciales si conviene. Se explica en `/articulos/como-trabajamos` | Un precio fijo o un bloque de casos escritos por adelantado, que el equipo no puede respaldar todavía (§3) | Diego |
| 46 | 2026-10-17 | Los servicios van en orden de necesidad, el mismo en la rueda, el índice, el formulario y los datos estructurados. La página web va primero, como puerta de entrada; después, lo que más piden las 80 fichas de `docs/perfiles-clientes.md` (commit 26ba598), según el servicio que resolvería sus dolencias y carencias, un perfil puede contar en varios: gestión 50, automatizaciones 20, tiendas 12, agentes 10, aplicaciones 6 y prospección 4. La ley de datos va al final sin importar su conteo, y el índice de /servicios la sigue poniendo en una franja a todo el ancho. El CSV de 100.000 perfiles no sirve para esto: solo mide necesidades de gestión. El color va con el lugar y no con el servicio: la paleta de la costa queda en su orden (`PALETA`, lib/servicios.js) y cada servicio toma el de su lugar | El orden en que se fueron sumando los servicios, con el color pegado a cada uno | Diego |
| 47 | 2026-10-17 | El formulario de contacto pregunta «Enviar por»: correo o WhatsApp, justo sobre el mensaje. Por WhatsApp el mismo botón abre el chat con el nombre, el correo, los servicios marcados y el mensaje ya escritos, sin pasar por el Worker. La pastilla de WhatsApp, al marcarla, toma su verde y su letra | Un botón de WhatsApp aparte en la barra del mensaje, junto a «Enviar mensaje» | Diego |
| 48 | 2026-10-17 | Cada página de servicio, y la guía de la ley de datos, tiene un estimado de precio: se marca lo que se necesita (base, extras, urgencia, forma de pago y mantención) y el precio se calcula al momento, en UF y sin IVA, con su equivalente en pesos. Junto al precio dice que es un estimado y que las necesidades de cada uno pueden cambiar el precio final. La fórmula y las variables son las del estándar de precios del Vault («2. Areas/Estándar de precios»); el sitio usa las suyas desde `src/lib/precios.js`. Reemplaza la decisión 11 | Seguir sin publicar precios (decisión 11), con el precio como el freno que más detiene a los perfiles (15,8 % de los que se detienen, `docs/perfiles-clientes-100000.md`) | Diego |
| 49 | 2026-10-17 | El estimado se ve y se entiende. La cabecera de cada servicio lleva «Calcula tu estimado · desde N UF», con su equivalente en pesos y el aviso de que es un estimado, en lugar de «Qué incluye». El estimado va justo después de «Qué incluye»: las opciones en pasos numerados y una boleta que lista cada cosa marcada con lo que suma, el total, la UF del día con su fecha y su valor, el pago y lo que cuesta al mes. Desde L la boleta acompaña al bajar; en S y M, una barra con el total se pega abajo mientras se marca. «Pedir esta cotización» deja lo marcado escrito en el mensaje del formulario. Las piezas de la cabecera no cambian. Elegido en el lienzo de Design (https://claude.ai/artifact/1cACsR5hKXpca8ysAPrhqs) | El estimado después de las preguntas frecuentes, con un solo total, que en S quedaba bajo todas las opciones; y un estimado por pasos, que escondía opciones y sumaba clics | Diego |
| 50 | 2026-10-18 | Los títulos van en cuatro niveles, todos en 800, para que no pesen lo mismo y suenen igual de fuerte. La página, el h1, en Archivo itálica y mayúscula; la sección, `.titular` (el h2 que abre una sección o una tarjeta de cierre), en Archivo itálica y minúscula, de 26 a 52 px; el bloque, el h2 sin `.titular` y `.subtitulo`, en Geist, de 22 a 28 px, y el elemento, h3 y h4, en Geist de 22 px. El h1 de los artículos, una frase larga, va en minúscula, de 34 a 60 px. La cabecera de la portada no cambia. Elegido en el lienzo de Design (https://claude.ai/artifact/KVNhKCvXFBnoi5fz9S2kpV) | El h1 y los títulos de sección con la misma regla, Archivo mayúscula de 40 a 76 px, que en el teléfono dejaba «Proyectos y logros» (40 px) más grande que el titular de la portada (32 px); y los h2 de las páginas de servicio y los artículos en Geist de 34 px, otra voz para el mismo nivel | Diego |
| 51 | 2026-10-18 | Dos botones. Con palabras, la píldora (`.boton`): extremos redondos, 44 px de alto, en Archivo itálica 800 y minúscula, la voz de las secciones; rellena para lo principal y de contorno para lo demás, con la línea de siempre. Con un signo o un número, el cuadro (`.boton-cuadro`): 44 × 44, inclinado 10° como los glifos de las cards, con el número en la misma cursiva y relleno cuando es el actual; − y + van en 36 px dentro de su campo. Al pulsar, todo se inclina un poco más y vuelve. La píldora va siempre en una línea; solo «Calcula tu estimado» baja su precio dentro del botón, como ya hacía, y desde 375 px entra en una. Entran al régimen el WhatsApp del pie, el servicio de los artículos (con su rótulo al lado), «Ver cómo funciona», los enlaces del podio, la paginación y los cierres de la ficha y del aviso. La barra, las opciones del formulario y del estimado y los campos no cambian. La pregunta del contacto, «¿Qué estás resolviendo a mano?», va en mayúscula. Elegido en el lienzo de Design (https://claude.ai/artifact/AEbNPWLJtRUCyr2A7nmU4n) | Botones de 4 px junto a pastillas y una barra en píldora; la cursiva en mayúscula en todos los botones, que gritaba; la trama de la nube, que en el teléfono casi no se ve, y el vidrio de la barra, el más caro | Diego |
| 52 | 2026-10-18 | La gota. El indicador de la barra marca dónde estás: descansa en el enlace de la página o la sección actual, viaja al que se señala con el cursor o el teclado y vuelve. Viaja como una gota, el borde de adelante primero y el de atrás después y con algo de masa, así que se estira por el camino y se asienta al llegar. Mientras está en otro enlace deja una gotita, un punto de 4 px bajo el del lugar donde estás, que recoge al volver. Al pulsar, el enlace y la gota se inclinan como los botones. `barra.js` mide el enlace: con Anchor Positioning no había que medir, pero Safari no lo anima y la píldora saltaba; ahora viaja igual en Safari y en Chromium. Con el dedo no viaja; con movimiento reducido cambia con un fundido, y sin JavaScript cada enlace pinta su fondo. Elegida en el lienzo de Design (https://claude.ai/artifact/3QEmCi7BRf5fFxkmWyHEK1) | La píldora con Anchor Positioning, que en Safari saltaba y en Chromium se apagaba de golpe al salir; que se deslice sin estirarse; que vuelva a su lugar sin dejar marca mientras está en otro enlace | Diego |
| 53 | 2026-10-19 | El índice de artículos es un sumario. El más nuevo va en una lámina oscura a todo el ancho, con su baldosa en grande; los demás, en filas con filete, de a dos desde M, cada una con el glifo de su servicio en una baldosa de su color, su nombre y la fecha. El artículo que habla de todos los servicios (no nombra ninguno o nombra todos los que tienen página) lleva «Todos los servicios», azul marino y la hoja de una guía, y su formulario no llega con nada marcado. Los artículos y su índice terminan en el formulario del contacto, como las páginas de servicio, con el servicio del artículo marcado. En todas las páginas que lo llevan, el titular del contacto deja «¿Qué estás resolviendo a mano?» por una de seis frases, al azar en cada carga y sin rotar mientras se mira. En S y M el formulario sube sobre la tarjeta oscura hasta el titular y no más: los 24 px que los separan, y no los 40 que le tapaban el texto. Elegido en el lienzo de Design (https://claude.ai/artifact/SYYSRXHU39vgGqGyPmMZNg) | La lista con una línea de color a la izquierda, plana; las portadas, tarjetas con tapa de color, que en S alargaban la página un 50 %; «¿Lo vemos juntos?», que prometía una persona y llevaba a la calculadora, con el botón corrido del centro desde L; una lámina con WhatsApp y el estimado, y una línea sin tarjeta | Diego |
| 54 | 2026-10-21 | La ola del logotipo, que es también el símbolo, son tres líneas de punta redonda que corren paralelas y se enrollan 240° alrededor del mismo centro (`OLA` en `src/lib/logotipo.js`). Reemplaza a la trama de puntos en la barra, el pie, las tarjetas para compartir y /nosotros, cuyo plano pasa a llamarse «Tres líneas» (revisa la decisión 37) y cuenta la idea: buscamos la simpleza de las cosas sin perder su complejidad, por eso la nube y el mar son una trama de puntos y la ola, tres líneas. El favicon es esa ola en blanco sobre `#116492`, el color de acción, en SVG, en ICO de 16, 32 y 48 px y en el PNG de 180 px del iPhone; el de antes iba sobre `#2B5F73`, que no está en la paleta. El pie sigue entero en blanco, logotipo y texto, sobre el cielo de la caída. Elegido en el lienzo de Design (https://claude.ai/artifact/KKzWgktEAjcwz9wfQPTySG) | La V sola, que se leía bien pero no era la marca; la ola de puntos, que a 16 px se volvía una mancha gris (cada punto medía menos de medio píxel) y en una sola fila de puntos se veía tosca en grande; el pie en tinta, que da 5.6:1 o más sobre ese cielo contra 2.9 a 3.2:1 del blanco, pero deja de ser el pie blanco | Diego |
| 55 | 2026-10-21 | Cada página de servicio lleva su favicon: el glifo de su card en blanco sobre su color, en el mismo recuadro redondeado que el del sitio. Lo genera el prerender con el mismo componente que las cards (`faviconDe` en `entry-server.jsx`) en `/iconos/<servicio>.svg`, así que un glifo nuevo llega solo a la pestaña. El ICO y el ícono del iPhone siguen siendo los del sitio, y el buscador muestra siempre el de la portada | La ola en todas las pestañas, que no distingue una página de otra cuando hay varias abiertas | Diego |
| 56 | 2026-10-21 | La ola se traza con una estela de color en la barra, en el pie y en /nosotros: las tres líneas corren desde la cola y se enrollan en voluta, cada una con un color en la punta: el mar, el atardecer y el coral de las cards, encendidos (`#00b2f0`, `#ff7a1a` y `#ff4d40`) para que resalten sobre la ola blanca y sobre la oscura. El color es el del movimiento: la estela, de hasta media línea, se alarga y se tiñe con la raíz de la rapidez de la punta, que llega al color pleno antes de la mayor rapidez, y se acorta y vuelve al color de la ola al frenar, así que cuando la ola se detiene no queda rastro de color. Salen de a una, la más larga primero, con la curva de movimiento del sitio, y llegan las tres juntas a los 2 s. La de la barra se traza al cargar y la de /nosotros, al asomar. Con el ratón encima, cualquiera de las tres retrocede rápido por el mismo camino (0.45 s, sin color, la línea de adentro primero) y vuelve a trazarse: nunca se borra de golpe. El pie entra como en el lienzo de Design: al asomar el logotipo, sus letras caen de a una en 0.7 s, por tiempo y no por scroll (revisa la decisión 19), y la ola sale a los 0.4 s; así las letras nunca quedan a medio caer. Cada línea se pinta de un solo trazo y la estela se tiñe encima, para que el último cuadro calce con el SVG. Va en un canvas 2D sobre el SVG (`src/comportamiento/ola.js`, 1 KB comprimido) porque la estela es un degradado a lo largo del trazo; sin JavaScript, con movimiento reducido o al imprimir queda el SVG quieto | El viento del cursor sobre la ola de puntos (decisión 37), que con líneas no tiene puntos que mover; la estela en SVG con capas de opacidad, que se veía escalonada; el color que se apagaba después de que la ola se detenía, que dejaba la ola quieta y teñida; los colores hondos de las cards, que sobre la ola oscura casi no se veían y sobre la blanca se desteñían al pastel; la caída del pie atada al scroll, que dejaba las letras a medio caer junto a una ola ya dibujada | Diego |
| 57 | 2026-10-21 | El logotipo se escribe: el de la barra al cargar y el del pie al asomar (revisa la decisión 56: las letras del pie ya no caen). Las tres líneas de la ola entran desde el borde izquierdo de la pantalla, cada una 60 unidades del logotipo más atrás que la de encima, ya en marcha —al 30 % de la rapidez con que llegan a la voluta— y aceleran parejo, así que el escalón se mantiene. Su estela es un chicle del color de cada línea: la cola va donde estuvo la punta 170 ms antes, así que se estira con la rapidez y se recoge al frenar, y se destiñe entera al recogerse. Cada letra aparece al paso de la cola más atrasada, con un borde suave; solo sobre las letras el final del chicle se funde al color del texto para darles paso, y ese degradado se ahonda de a poco desde la V y se apaga pasada la S. Al enrollarse, cada línea se pasa un poco de su punta y vuelve, como un chicle que se suelta; en la pantalla del lienzo de Design todo dura 1 s, y si el borde queda más lejos las líneas vienen más rápido, con la raíz de lo que sobra, para no demorarse en una pantalla ancha. Con el ratón encima la ola no se borra y las letras no se mueven: los colores pasan por ella en cascada, de la cola a la punta, enteros hasta la cola, la línea de arriba primero y 0.12 s entre una y otra, 1.2 s cada una. La ola de /nosotros sale así de su cola al asomar. Hasta que llega el script el logotipo entero espera escondido; si en un segundo no llegó, aparece quieto. Elegida en el lienzo de Design entre dos variantes (https://claude.ai/artifact/KKzWgktEAjcwz9wfQPTySG, «El logotipo, barrido · B») | Las letras apareciendo bajo las puntas, con las líneas encima; el barrido también con el ratón encima, que volvía a cruzar letras ya escritas; un cruce de 1.2 s con la estela corta de la ola; las líneas saliendo quietas junto a la V; la ola que se recogía y volvía a trazarse con el ratón encima, en 2.45 s; el chicle desteñido hacia la cola fuera de las letras, y el degradado que aparecía de golpe al llegar a ellas; la variante A, que se posaba sin rebote y pasaba los colores a la vez; las letras del pie cayendo de a una antes de la ola | Diego |
| 58 | 2026-10-22 | Cada artículo lleva la firma del socio que lo escribió, bajo la entradilla: su cara en un círculo de 48 px con un filo blanco, su nombre, que lleva a su tarjeta en `/nosotros` (`#diego`), y su rol debajo. Bajo la firma va solo la fecha de la última actualización: la de publicación queda en el grafo, en `article:published_time` y en el índice de `/articulos`. Cada artículo dice quién lo firma en `autor` (`lib/meta.js`); por ahora los 14 son de Diego. La guía de la Ley 21.719 no tiene `autor`: la firma Volutus y no lleva firma visible. Revisa §4 «Personas en la página», que pedía no firmar. Elegida en el lienzo de Design entre dos variantes (https://claude.ai/artifact/TNymc5wnAbqHyW7QVCbNHC, «A · Con presencia») | La variante B, discreta: foto de 32 px y «Por …» en una línea; la fecha al lado de la foto, que en el teléfono se partía en tres líneas con el año suelto; la fecha de publicación junto a la de actualización | Diego |
| 59 | 2026-10-22 | Cada artículo lleva su mapa: un punto por apartado (cada `h2`), unidos por una línea que se llena hasta el que se está leyendo; los leídos van rellenos, el actual relleno y con halo, los que faltan huecos, y cada punto lleva a su apartado. El tramo entre un punto y el siguiente mide en proporción a las palabras de ese apartado, con un mínimo para que los puntos no se pisen. Desde L, la línea va vertical al margen izquierdo, con el título de cada apartado al lado, y se queda a la vista al bajar; el texto corre a su lado y el título, el mapa y el logo comparten el borde del contenedor. En S y M es una barra horizontal al comienzo del texto que se pega bajo la barra del sitio, con el título del apartado actual y los minutos; pegada, su fondo sube detrás de la barra del sitio. Los minutos los calcula una función sobre las palabras del cuerpo (200 por minuto, redondeado, mínimo 1) al construir el sitio (`src/lib/lectura.js`). La idea destacada va sin caja, con una marca corta encima, a 22 px y sin justificar. Los relacionados van en las filas del índice (`FilaDeArticulo.jsx`), una bajo otra hasta M y las tres lado a lado desde L. La cabecera no cambia. Elegido en el lienzo de Design (https://claude.ai/artifact/PMTd7gfR4oakRejzerpxV6, «B · el mapa») | La variante A, con la cabecera y la barra en el color del servicio y su baldosa; el mapa como una lista numerada al margen y plegada en S y M; los puntos parejos, sin medir sus apartados; la idea destacada con raya a la izquierda | Diego |
| 60 | 2026-10-24 | «Quiénes somos» abre en la costa, al atardecer: el sol se pone en el mar, como en Chile, y queda fijo detrás del titular y de las tarjetas de los socios, que pasan por delante mientras se hunde. Lo pinta el worker de las nubes (`data-vista="atardecer"`, `src/lib/atardecer.js`): cielo de oro, coral, lila y azul, el mar en la trama de puntos con la estela del sol sacada del reflejo, y ráfagas donde pasa el cursor. Al terminar la sección la escena se funde en el blanco; ahí irá la transición a «¿De dónde viene Volutus?». Revisa la decisión 33: la nube de costado deja /nosotros. Elegido en el lienzo de Design (https://claude.ai/artifact/XFXFFZFQEn1Ruu4QJqM5ns, «Nosotros: atardecer») | La misma nube de la portada, que hacía la cabecera igual a la home y a /servicios; los retratos de los socios en la trama y la ola que nace de la S; el alba, porque en Chile el sol no sale del mar; una ola que rompe sobre quien mira, por catastrófica | Diego |
| 61 | 2026-10-24 | «Quiénes somos» abre de día y llega al atardecer con el scroll (revisa la decisión 60): el sol baja parejo mientras pasan los socios, y con él su reflejo, que de destellos dorados cerca de quien mira sube hacia el horizonte y se vuelve estela naranja; el cielo pasa del celeste a la puesta en los últimos grados. El sol toca el mar recién cuando la última tarjeta deja ver el horizonte y se hunde en el mar abierto que queda antes del fundido. Lejos, justo sobre el horizonte, cruza una vez una parvada de quince patos en V, el de `lib/pato.js`: al que el cursor le pasa encima se pasma y cae al mar, como en el Duck Hunt, de a uno y hasta el último; con el dedo no se cazan. Si caen todos, el pato del mar del pie sale diciendo «¿MATAR PATOS TE ES UN FETICHE?». Con movimiento reducido no hay parvada y el sol queda quieto, tocando el mar. Elegido en un prototipo en vivo | El sol que tocaba el mar al entrar la última tarjeta, que en escritorio quedaba detrás de la foto de Rodrigo; los patos cayendo solos; cazarlos también con el dedo; la parvada que volvía a pasar cada 32 s; un tope de 3 y después de 7 cazados; patos de 24 a 32 px, que se veían cerca | Diego |
| 62 | 2026-10-24 | El atardecer de «Quiénes somos» no se tapa (revisa las decisiones 60 y 61): un scroll después del último socio deja la escena sola, con el sol tocando el mar, y de ahí se baja libre. Mientras el sol se hunde, la escena se recorta alrededor del horizonte en una lámina del ancho del texto, sin escalar para que los puntos sigan nítidos, que llega junto con el título «¿De dónde viene Volutus?» y desde ahí se va con el contenido, como la foto de la Morning Glory. La parvada ya no cruza la cabecera: sale apenas se deja el último socio, vuela en el cielo que queda en la lámina, sigue adentro mientras se recorta y baja con ella; se caza donde se ve, también con el dedo. Elegido en un prototipo en HTML (https://claude.ai/artifact/HDFbpdY59KqxjEs578ujUD, «F · Lámina») | La hoja con borde de trama que tapaba la escena, porque el atardecer se perdía en el medio segundo de un encaje; el nombre escrito en el cielo; darse vuelta hacia la cordillera; la escena enrollada como un volumen; la camanchaca que la blanquea; la noche y la volutus al alba; la lámina que quedaba fija mientras el texto la tapaba | Diego |
| 63 | 2026-10-24 | Del último socio a la escena sola y de ahí a la lámina hay dos saltos iguales, de una pantalla cada uno, como los del encaje (revisa la decisión 62): la escena sola es una parada sin estados a medias, y el sol se pone y la escena se recorta en el salto a la lámina. La parvada sale ya en el cielo de la lámina, tapada por la última tarjeta, así que se ve apenas la escena queda sola, aunque se siga bajando. Pedido al revisar la página en vivo | La bajada libre de 160svh entre la escena sola y la lámina, donde se podía quedar a medio recortar; la parvada que entraba desde el borde de la pantalla y no alcanzaba a verse si se bajaba seguido | Diego |
| 64 | 2026-10-24 | En la lámina de «Quiénes somos» el sol queda a mitad de ponerse, con el centro del disco en el horizonte, y no baja más (revisa la decisión 63). No se desvanece: el disco y su reflejo brillan como en la escena sola, y el disco no se enrojece más. Se pone esa mitad al comenzar el salto desde la escena sola, antes de que la escena empiece a recortarse, y ya en la lámina queda quieto, también mientras se va con el contenido. Al volver, sale junto con la escena mientras deja de recortarse, así que toca el mar cuando ella queda sola. Sin la hora azul, que ya no se alcanza. Pedido al revisar la página en vivo | El sol que se hundía entero mientras la escena se recortaba, y la lámina con el sol ya puesto; el sol que se quedaba tocando el mar; el reflejo que se apagaba al 60 % a medio poner, y después un 10 % menos; el sol que al volver subía recién con la escena sola, cuando el scroll ya frenaba | Diego |
| 65 | 2026-10-28 | La nube de la portada no responde al cursor ni al dedo (revisa la decisión 38): su cielo está en calma (`data-calma`), y el pintor no le arma el aire ni lo simula, que corría en cada fotograma aunque nadie soplara. Los demás cielos siguen con su viento: /servicios, la 404 con el juego de los patos, y las ráfagas del atardecer de /nosotros | El viento del cursor en la portada, que costaba demasiado rendimiento | Diego |
| 66 | 2026-10-31 | `/articulos` tiene dos tipos de artículo. Las guías no llevan firma: las firma Volutus, como la de la Ley 21.719, y solo ellas se sugieren en las páginas de servicio. Las opiniones, donde el equipo cuenta lo que piensa, lo que ve venir o lo que le ha pasado, llevan la firma de la decisión 58; en `lib/meta.js` son las que llevan `autor`. En la primera página del índice van primero, en un bloque propio con su titular: las cinco más nuevas en una tira que se desliza de lado, cada una en su tarjeta con la cara de quien la firma, y al final «Todas las opiniones», que lleva a `/articulos/opiniones`. Es la única tira del sitio que se desliza de lado, pedida así. Debajo va «Guías», el sumario de la decisión 53, de a doce por página. La cabecera del índice dice lo que hay: el titular pasa a «Guías para decidir, opiniones para pensar», con tres baldosas de servicios a la derecha, montadas e inclinadas, que hacen su gesto al cargar; en S y M van chicas, en la línea del antetítulo. En la primera página, bajo la entradilla, un salto a cada sección con cuántas hay. Sobre el cielo azul, la barra del sitio parte en blanco. El mapa de la decisión 59 vuelve a pegarse en S y M, ahora como una píldora de 22rem como mucho bajo la barra del sitio, con fondo y sombra propios: a todo el ancho, Safari en iOS lo tomaba por una barra y teñía las franjas de la hora y de abajo, y por eso se había dejado sin pegar el 24 de octubre. Al saltar a un apartado, su subtítulo cae bajo la píldora. Revisa las decisiones 58 y 59. Elegido en el artefacto (https://claude.ai/artifact/WivwvMYG2MykeVAFwLSmPT, «A · Bloque propio», «1 · Píldora arriba» y la cabecera «A · Dos voces» con las baldosas al costado) | Opiniones y guías mezcladas en un solo sumario; en la cabecera, las baldosas dentro del titular, las fotos de los socios, un mosaico con los glifos de todos los servicios y dos puertas, una blanca a las guías y una oscura a las opiniones; una lámina oscura propia para la opinión más nueva, con su retrato y una frase; la píldora del mapa abajo, a 8 px del borde; una línea de avance dentro de la cápsula de la barra, con el mapa sin pegar | Diego |
| 67 | 2026-10-31 | Las guías y las opiniones van en páginas distintas (revisa la decisión 66). `/articulos` lleva solo las guías, con el titular «Guías para decidir» y sus tres baldosas, sin el bloque de opiniones ni los saltos. Las opiniones viven en `/articulos/opiniones`, con el antetítulo «Opiniones» y el titular «Lo que pensamos», y tienen su enlace en la barra, al lado de «Artículos» y retirado con él bajo L, y en el pie. Sus direcciones no cambian. Una opinión vuelve a su índice y sugiere otras opiniones; una guía sugiere solo guías. En los datos estructurados, una opinión cuelga de «Opiniones» y no de «Artículos». Ya no queda en el sitio ninguna tira que se deslice de lado. La rejilla de las guías va de a doce, par, para que en dos columnas no quede una fila coja: la más nueva, en su lámina, no cuenta, así que la primera página lleva trece y la segunda empieza en la catorce. Ningún artículo muestra su fecha, ni en las filas del índice y de los relacionados ni bajo el titular: la de publicación y la de la última actualización quedan en los datos estructurados y en el sitemap | Las dos en `/articulos`, en bloques propios; mover las opiniones a `/opiniones`, que obligaba a redirigir las direcciones ya publicadas | Diego |
| 68 | 2026-11-01 | Las opiniones son una sección aparte de los artículos (revisa la decisión 67). Su índice pasa a `/opiniones` y cada una a `/opiniones/…`; ya no cuelgan de `/articulos`. Las direcciones viejas, `/articulos/opiniones` y `/articulos/ia-en-la-formula-1`, redirigen con un 301. La barra marca «Opiniones» como su propia sección, sin lógica aparte | Las opiniones bajo `/articulos`, con el indicador de la barra torcido para que no cayera en «Artículos» | Diego |
| 69 | 2026-12-11 | Cada proyecto va entero en el estilo de su marca, como las direcciones de estilo del brief (issue #82): PonleNota en azul marino y ámbar, Barrioscopio en amarillo y negro y Statfish, que entra al índice, en negro, perla y naranja, cada uno con la letra de su marca en el nombre. El formato no cambia: una lámina por fila, con el producto en marcha arriba, y la nube cae en la de PonleNota | Las tres láminas en el mismo azul oscuro, que se leían como una sola marca; tres cards chicas en una fila, como las del brief, que achicaban los videos y dejaban a la nube sin dónde caer | Diego |
| 70 | 2026-12-11 | La portada se enfoca en tres servicios, uno por pantalla: páginas web, agentes de IA y automatizaciones. Los otros cinco van juntos en una cuarta parada (issue #81). El orden nuevo es el de todo el sitio: titular rotativo, menú, índice, formulario y datos estructurados (revisa la decisión 46), y como el color va con el lugar, cambian los de agentes, sistemas de gestión y tiendas online. La frase de cada servicio va en negrita, porque sobre el azul del cielo no llegaba al contraste | Los ocho de a uno, que obligaban a bajar ocho pantallas antes de ver un proyecto; el orden nuevo solo en la portada, con otro distinto en el resto del sitio | Diego |
| 71 | 2026-12-29 | Afectados Mapocho entra al índice con una lámina celeste, el cielo de su portada, y con animales y flores de su sitio en fotos sin fondo: garza grande, picaflor gigante, carmelita, chilca y liuto. En XL va sola en su fila y ellos se salen por los costados; hasta L van dentro, sin sumarle alto. Todas las fotos son CC0, recortadas desde el original con transparencia por píxel y servidas a tres veces lo que miden. Las descripciones de los cuatro proyectos quedan en unas 135 letras, el largo de la de PonleNota. Las plantas se mecen, el pez nada y con el ratón encima salta; con movimiento reducido, quietos | Una cuarta tarjeta igual a las otras tres, que en XL quedaba suelta en una fila de tres; los animales parados sobre el borde de arriba en el teléfono, que dejaban un espacio vacío entre tarjetas; las fotos de Francisco Caamaño, autorizadas solo para el sitio del Mapocho; un motivo de ondas en degradado, que se veía dentado y cruzaba el texto | Diego |

---

## 13. Preguntas abiertas

| # | Pregunta | Qué hace falta para cerrarla | Bloquea a |
| --- | --- | --- | --- |
| 1 | ¿Qué se muestra exactamente en el demo del bloque 2? | Decidir si son capturas de `ponlenota.cl` o algo interactivo | El bloque de mayor riesgo del rediseño |
| 2 | ¿Está registrado `volutus.cl`? | Comprobarlo en NIC Chile | Metadatos, correo y publicación |
| 3 | ¿Se valida el titular propuesto en la sección 3? | Respuesta del equipo | La portada entera |
| 4 | ¿Se validan los números de éxito de la sección 1? | Respuesta del equipo | La medición |
| 5 | ¿`beatrizberger.cl` tiene enlace y entra al índice? | Confirmar URL y si se puede mostrar | El índice de proyectos |
| 6 | ¿Qué plazos reales se publican en el bloque 4? | Que el equipo defina horquillas por tipo de proyecto | La objeción del tiempo |
| 7 | Presupuesto y fecha de publicación | Decisión de los socios | La planificación entera |
| 8 | Voto del socio en las decisiones 6, 7, 8, 11 y en el tuteo | Que las revise y confirme | Riesgo de reabrir decisiones ya cerradas |
| 9 | ¿Se confirma el recorrido del día (A.8), que reemplaza el corte seco de A.3 y A.4? | Voto de Rodrigo | Las horas de proyectos, métricas, servicios y contacto |
| 10 | ¿Se puede usar la foto de la Morning Glory de Red Bull Content Pool en el sitio de una empresa? | Revisar sus condiciones de uso o pedir permiso; si no se puede, cambiarla por una con licencia libre | La foto de `/nosotros` |

---

## Antes de dar el diseño por cerrado

- [x] No queda ninguna línea `Guía:` en el documento
- [x] Todas las afirmaciones de la sección 3 tienen con qué sostenerse, y las que no, se eliminaron
- [x] Hay **una** acción principal, y se puede señalar con el dedo
- [x] Los colores del acento pasan el contraste sobre su fondo real
- [x] El foco de teclado se ve en todo lo que se pueda pulsar
- [ ] Ninguna sección sigue en `[ ]` o `[~]` *(quedan las 8 preguntas abiertas)*
- [ ] La primera pantalla explica qué ofrecéis y qué hacer, sin desplazar *(pendiente de validar el titular)*
- [ ] Alguien ajeno al proyecto leyó la página y supo decir qué ofrecéis *(se hace con la página construida)*

---

## Anexo A. Ejercicio de personificación de marca `[~]`

> Registro de la sesión de identidad (Rodrigo + socio). Material en bruto y su
> traducción a consecuencias de diseño. Alimenta las secciones 5 y 6; nada de
> aquí está cerrado hasta que se copie a su sección con valores concretos.

### A.1 "Volutus entra a una sala" (2026-09-13)

**Respuesta del equipo:**

- No busca llamar la atención, pero tampoco pasar desapercibida.
- Persona correcta, vestida de manera semiformal. No necesita ruido para que
  la noten.
- Usa lentes, pero no parece un nerd.
- Da su opinión cuando le preguntan, sin cerrarse a la de los demás.
- Mira a los ojos, da la mano firme, conversa de cerca y **al mismo nivel** que
  el otro.
- Busca que la persona con la que habla entienda lo mismo que ella: abstrae
  ideas y aterriza expectativas.

**Lectura para diseño (propuesta, sin cerrar):**

| Rasgo declarado | Consecuencia concreta en la página |
| --- | --- |
| Ni ruidosa ni invisible | Un solo elemento con fuerza por pantalla, el resto en silencio. Sin degradados ni animaciones decorativas. |
| Semiformal | Sans con carácter. Ni serif de bufete ni grotesque genérica de startup. |
| No necesita ruido | Un único color de acento, usado poco. El peso lo carga el espacio. |
| Lentes, no nerd | Precisión sin estética hacker: nada de terminal, monoespaciado solo para datos reales. |
| Habla al mismo nivel | Copy sin jerga. Se explica el *cómo trabajamos*, no solo el *qué usamos*. |
| Opina, pero escucha | Titulares afirmativos, no preguntas retóricas. |

**Pendiente de esta pregunta:** el contraejemplo con nombre propio (a quién no
queremos parecernos).

### A.2 Prohibiciones y dirección inicial (2026-09-13)

**Lo que NO puede existir en la página (acuerdo de ambos socios):**

- Degradados de colores tipo RGB / unicornio.
- El color morado, en ninguna forma.
- Cualquier cosa que delate "generado con la IA más barata del mercado".
- Sobrecarga de animaciones.
- Exceso de recuadros con información.
- **Por encima de todo: falta de identidad.** Es el defecto que más rechazan.

**Dirección declarada:**

- Paleta simple: blanco y algún tipo de azul celeste (a validar, ver A.3).
- La página tiene identidad **por encima** de sus componentes.
- Nada que no aporte a la comunicación entre usuario y página.
- Cada animación tiene que tener su porqué.
- Debe demostrar habilidad técnica y simpleza al mismo tiempo.

**Arquitectura propuesta por Rodrigo (alimenta la sección 4, sin cerrar):**

| # | Bloque | Intención declarada |
| --- | --- | --- |
| 1 | Ejemplo gráfico de lo que hace la empresa, casi un demo en vivo de los productos | Mostrar, no contar |
| 2 | El beneficio del tipo de diseño, en métricas | Probar la habilidad técnica con números |
| 3 | Algo breve sobre nosotros | Confianza |
| 4 | Formulario | Conversión |

**Objetivo de este bloque de trabajo:** identidad clara, imagen de marca e
idealmente un logo, utilizables en la página.

### A.3 Dirección cromática: cielo que desciende a plano `[~]`

> **Propuesta de reemplazo en A.8 (2026-09-30).** Si se confirma, la regla 1
> de abajo (corte seco, sin degradado) deja de aplicar.

**Decisión de dirección (Rodrigo, con acuerdo pendiente del socio):** combinar
las direcciones A y B como un recorrido, no como una mezcla.

- La página **abre en azul cielo**: identidad de marca, la nube volutus, única
  e imponente.
- A medida que se baja y el contenido se vuelve técnico, la página **pasa a
  azul de plano**: azul profundo, casi negro, registro de ingeniería.

El color cambia cuando cambia el registro del discurso: claro mientras la
página *promete*, oscuro cuando la página *demuestra*.

**Reglas que se derivan de esto y que no son negociables si la idea se
mantiene:**

1. **La transición es un corte, no un degradado.** Si el cielo se funde
   suavemente con el plano, eso es un degradado de scroll, justo lo prohibido
   en A.2. El cambio ocurre en un borde definido, coherente con las esquinas
   rectas y los divisores marcados del sistema actual.
2. **Dos temas significan dos sistemas completos:** cada token necesita su
   pareja clara y oscura, y cada componente sus estados en ambos fondos. El
   contraste se verifica en los dos.
3. El número de cambios de tema en toda la página es **finito y decidido**,
   no uno por sección.

**Pendiente para cerrar:** punto exacto del corte, valores hex de ambos temas,
y voto explícito del socio.

### A.4 Punto de corte del tema `[x]`

> **Propuesta de reemplazo en A.8 (2026-09-30).** Si se confirma, los dos
> cortes secos se sustituyen por el recorrido de las horas del día.

**Cerrado (acuerdo de ambos socios, 2026-09-13): opción B, corte en la mitad
con retorno.**

| Zona | Tema | Función |
| --- | --- | --- |
| Portada | Cielo (claro) | Promete |
| Demo en vivo | Plano (oscuro) | Demuestra |
| Métricas | Plano (oscuro) | Demuestra |
| Nosotros | Cielo (claro) | Da confianza |
| Formulario y pie | Cielo (claro) | Convierte |

Dos cortes en toda la página, ambos secos. **Se descartó:** el corte temprano
(dejaba la identidad de marca reducida a una sola pantalla) y el descenso
completo sin retorno (dejaba el formulario sobre fondo oscuro, peor para
conversión y más frágil en accesibilidad).

### A.5 Estructura del logo `[x]`

**Cerrado:** la marca es un **lockup**, símbolo más palabra, y el símbolo tiene
que sostenerse solo.

| Versión | Composición | Dónde se usa |
| --- | --- | --- |
| Principal | Símbolo + `VOLUTUS` en horizontal | Nav, pie, firma de correo, documentos |
| Símbolo solo | Símbolo aislado | Favicon, avatar, cualquier espacio cuadrado |
| Palabra sola | `VOLUTUS` sin símbolo | Casos de una sola línea, texto legal |

**Requisitos técnicos, no negociables:**

- El símbolo tiene que ser legible a **16 px**. Lo que no se distingue a 16 px
  no entra en el símbolo.
- SVG vectorial, sin degradados, sin sombras, sin más de un color.
- Versión para fondo claro (cielo) y para fondo oscuro (plano), porque la
  página usa los dos.
- La tipografía de la palabra sale de la familia de titulares del sitio, no
  de una fuente exclusiva del logo. Una familia menos que cargar.

**Consecuencia directa:** el favicon actual, un cuadrado azul sobre gris,
queda descartado.

**Pendiente:** la forma concreta del símbolo.

### A.6 Forma del símbolo `[x]`

**Cerrado (voto de ambos socios, 2026-09-13): la onda.**

Una sola línea continua que se enrolla sobre sí misma, construida con
geometría (círculos y tangentes), no dibujada a mano. Una idea, un trazo, un
color.

**Se descartó:** la nube como sección técnica con curvas de nivel. Motivo: a
16 px se convierte en una mancha, y el símbolo tiene que sobrevivir al favicon.

**Criterio de construcción:** si la onda se puede confundir con el logo de otra
empresa, está mal construida. La precisión geométrica es lo que la hace
propia, no la curva en sí.

### A.7 Tipografía `[x]`

**Cerrado (decisión de Rodrigo, 2026-09-13): Geist y Geist Mono.**

| Rol | Familia | Grosores | De dónde se carga |
| --- | --- | --- | --- |
| Titulares y wordmark | Geist | 400 y 800 | Autohospedada, `woff2` variable con subset latino |
| Texto | Geist | 400 | La misma variable |
| Datos, métricas y código | Geist Mono | 400 | Autohospedada, subset latino |

**Se descartó:** Archivo (correcta pero anónima, no carga identidad) e IBM Plex
(recomendada por el asesor, rechazada por el equipo).

**Riesgo asumido, declarado una vez y registrado:** Geist es la tipografía de
Vercel y del ecosistema Next. Un visitante técnico, que es parte del público
objetivo, puede leerla como "plantilla por defecto".

**Mitigación obligatoria, porque la diferenciación ya no puede venir de la
familia sino del uso:**

1. Solo dos grosores, 400 y 800. Nada de 500 ni 600, que es el ajuste por
   defecto de las plantillas.
2. Titulares grandes con `letter-spacing` negativo marcado, alrededor de
   `-0.03em`. El tracking por defecto es lo que hace que Geist parezca
   plantilla.
3. El wordmark `VOLUTUS` va en mayúsculas con tracking **positivo** amplio,
   lo contrario de los titulares. Ese contraste es lo que lo vuelve una marca
   y no un texto.
4. Geist Mono se reserva para números y datos reales. Nunca como decoración.

### A.8 La página es un día `[~]`

**Propuesta de Diego (2026-09-30), plan a seguir.** Pendiente del voto de
Rodrigo (pregunta abierta 9). Reemplaza el corte seco de A.3 y A.4.

> **Concretada por la decisión 15 (2026-09-30): la página es una caída.** De
> la nube al mar sin volver a subir, con un solo corte —el de Proyectos a
> Métricas, tapado por las tarjetas de cifras— y desde ahí azules cada vez más
> hondos. Las horas cálidas de la tabla de abajo quedan sin aplicar.

**La idea.** Volutus es una nube, y la página recorre un día bajo ella: abre
en una mañana viva, se vuelve naranja con el atardecer a medida que se baja y
termina de noche en el pie, que es el mar, la base de la nube. El color
avanza con el scroll porque avanza la hora, no por adorno.

**Cómo debe sentirse la portada.** Llamativa sin exigir atención: una sola
pieza y un mensaje claro, patrones calmados y realistas, con profundidad de
color. La referencia es la portada de dnacapital.com: una superficie de
puntos finos a un lado, el titular al otro, nada más. **La pieza es una
volutus** —la nube en rollo—, nunca un cúmulo genérico; sin contornos de
ilustración.

**El recorrido.**

| Sección | Hora | Fondo | Texto y acción | Estado |
| --- | --- | --- | --- | --- |
| Portada y barra | Mañana | Azul intenso arriba que se aclara hasta el blanco de la página (`#2B8DE4` → `#5EAAEC` → `#A6D2F5` → `#E2F0FB` → `#F6F9FC`), con la nube como base que se funde en ese blanco, y sol dorado arriba a la derecha | Texto `#0A1A2A`; secundario `#2F4A63`; acción en azul hondo `#093D66` | Hecho |
| Proyectos | Media mañana | Celeste pálido a blanco cálido | Texto oscuro | Pendiente |
| Métricas | Tarde | Crema dorada | Texto oscuro | Pendiente |
| Servicios | Atardecer | Durazno a naranja | Texto oscuro | Pendiente |
| Contacto | Crepúsculo | Azul profundo con el último naranja en el horizonte | Texto claro | Pendiente |
| Pie | Noche | Azul noche (`#0A1A2A` → `#050D18`) y el mar bajo la luna | Texto claro | Hecho |

**Reglas que se derivan de esto:**

1. **El paso entre horas es continuo.** El fondo de cada sección es un
   degradado que termina en el color con que empieza la siguiente. Es la
   excepción declarada a «degradados» de A.2: son degradados de cielo, de una
   sola familia de color, nunca RGB ni unicornio.
2. **Sin morado, igual que en A.2.** El crepúsculo es azul profundo y naranja;
   las sombras de la nube son azul pizarra.
3. **Sin JavaScript para el color.** Cada sección declara su hora con una
   clase (`hora-manana`, `hora-noche`, …) que trae sus tokens y su
   `--fondo-hora`; la barra copia la hora de lo que tiene debajo.
4. **Cada hora es un sistema completo y verificado.** Texto, secundario y
   acción pasan 4.5:1 sobre el punto más desfavorable de su degradado. La
   mañana es la excepción medida: su azul intenso vive detrás de la barra y
   el logo, que dan 12.8:1 (sobre el vidrio) y 5.1:1; donde empieza el
   titular, el texto da 6.5:1 y la acción 4.2:1, en texto grande. Blanco
   sobre acción, 11.2:1.
5. **El tema forzado manda.** Con claro u oscuro elegido en el panel de
   accesibilidad, las horas no aplican y vuelven las dos zonas.

**La nube y el mar** son el mismo shader de trama de puntos
(`src/comportamiento/nubes-lienzo.js`), en un Web Worker y sin tocar el hilo principal:

- *Portada:* **una volutus, no un cúmulo.** La nube en rollo que da nombre a
  la marca (como el Morning Glory), en volumen de verdad sobre una trama de
  puntos finos, vista desde el aire: la cabeza, enorme, a la izquierda, y el
  cuerpo que se aleja hacia el horizonte de la derecha. Se forma en su frente
  y se evapora detrás, así que se ve rodar mientras sus bultos hierven. Cima
  blanca al sol alto y vientre azul pizarra (decisión 38). Desde M, o en una
  pantalla apaisada, es la base de la portada, a todo el ancho, y el titular va centrado sobre el
  cielo; en un teléfono vertical va arriba y el texto debajo. El cursor es
  viento, y es un roce: la empuja apenas donde pasa y se aquieta en un
  segundo. Con movimiento reducido queda quieta y no reacciona. En el tema oscuro forzado
  es una nube de noche, oscura, para que el titular claro se lea encima. La
  misma nube, con otras cámaras, abre /servicios y las páginas de error.
- *Pie:* el mar bajo la nube, visto desde un bote (decisión 25). Olas con
  física de verdad —dispersión del agua honda, trocoides, grupos y espuma
  donde rompen—, el camino del sol (o de la luna) y las crestas que asoman
  sobre el horizonte cuando el bote cae en un valle. Apenas el mar asoma
  sale a nadar un pato (decisiones 26 y 29), que deja su propia estela de Kelvin (decisión 27).
  El cursor no toca el agua (decisión 28).

Medido tras la portada y el pie (2026-09-30, Lighthouse móvil): 100 / 100 /
100 / 100, TBT 90 ms, LCP 1.2 s, CLS 0.
