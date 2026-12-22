# Yunga School · Mi aventura de aprender

Un espacio de práctica para **una estudiante de sexto de EGB**, con juegos integrados en GitHub Pages. La portada organiza los juegos en cuatro categorías: **Matemáticas, Ciencias Naturales, Lengua y Literatura e Inglés**, además de Inicio y Mi progreso. Conserva los colores azul, rojo y blanco.

## Diseño: aula virtual

La interfaz sigue el estilo de una plataforma LMS como Moodle:

- **Área personal** (`#inicio`): cursos accedidos recientemente, línea de tiempo con las siguientes actividades, bloque «Continuar», resumen de progreso e insignias.
- **Mis cursos** (`#cursos`): vista general con filtro (en progreso, sin empezar, completados), búsqueda y vista de tarjeta o lista.
- **Páginas de curso** (`#matematicas`, `#ciencias`, `#lengua`, `#ingles`): temas plegables, actividades con icono por tipo (juego, práctica, lección), estado de finalización (Por hacer, En curso, Hecho) e índice del curso en un cajón lateral.
- **Calificaciones** (`#progreso`): tabla por curso con retos, estrellas y porcentaje, insignias y copia de seguridad.
- Los juegos muestran la misma barra superior y una ruta de navegación (Mis cursos / Curso / Actividad) con «Volver al curso», generadas por `juegos/common.js` y `juegos/common.css`.

Los cursos, temas y actividades se definen en `COURSES` dentro de `app.js`. Las claves de progreso no cambian. La preferencia de vista y del cajón lateral se guarda en `yunga-school-ui-v1`.

## Juegos

- **Repaso de multiplicaciones:** 23 retos. Explicación, propiedades, trucos y tabla de multiplicar interactiva con arreglos de puntos; tablas del 2 al 10, tablas mezcladas (respuesta escrita), factor que falta, multiplicación de varias cifras por partes y problemas.
- **Números romanos:** 12 retos. Los siete símbolos, cuatro reglas, convertidor en ambos sentidos (1 a 3999) y juegos para leer, escribir con los símbolos, detectar escrituras incorrectas y ordenar.
- **Bingo romano:** actividad en clase, sin estrellas. Los cartones muestran números romanos y se cantan números normales: solo se marca si se sabe cómo se escribe en romano. Tiene cartón en pantalla, cantador para docentes (al azar, con voz opcional y tablero), verificación de cartones por código (por ejemplo `75-4821`) e impresión de hasta 40 cartones distintos.
- **Jerarquía de operaciones:** 26 retos de resolver paso a paso, completar caminos, unir resultados y detectar el primer error. Solo suma, resta, multiplicación y división con números naturales; × y ÷ tienen la misma prioridad, luego + y −, siempre de izquierda a derecha dentro de cada nivel. No incluye paréntesis, potencias ni raíces.
- **El taller de las oraciones:** 20 retos de identificar, completar, unir y ordenar sujeto, verbo y complemento. Incluye explicación interactiva, concordancia y distinción entre verbo y predicado. Los juegos practican un modelo S–V–C explícito, sin afirmar que sea el único orden gramatical.
- **Sinónimos y antónimos:** 14 retos en seis juegos: busca el sinónimo, busca el antónimo, ¿sinónimos o antónimos?, cambia la palabra en una oración, encuentra al intruso y adivina con pistas. Incluye explicación con ejemplos y trucos. Banco de 36 palabras.
- **Camino de palabras:** plataformero 2D fácil con 8 niveles. Cada tramo pide un sinónimo o un antónimo; hay que subir al camino (suelo, plataforma media o alta) cuyo arco tiene la palabra correcta. Si se cruza el arco equivocado, el puente se rompe, se explica el error y se vuelve al último punto seguro. Se juega con teclado en computadora (flechas o A/D y espacio) y con botones táctiles en celular, mejor en horizontal. Sin cronómetro; las estrellas dependen de las caídas.
- **Blottito Analogías:** plataformero de analogías fáciles («perro es a ladrar como gato es a maullar»). Seis mundos que se juegan en cualquier orden (animales, opuestos, partes, oficios, sentidos y números); cada partida arma un camino y elige preguntas al azar. Se responde golpeando desde abajo el bloque correcto; un error quita un corazón y muestra una pista. Hay enemigos, trampolines, doble salto por racha y un jefe final al completar cuatro mundos. Tres estrellas por mundo. Opciones de pantalla completa, botones táctiles semitransparentes ajustables y bloqueo de gestos (el gesto «atrás» pausa en vez de salir). Música en `juegos/analogias/audio/`; no se guarda para uso sin conexión.

- **The verb «to be» (Inglés):** 14 retos en seis juegos: am, is o are; une las parejas (pronombres, formas cortas, sujetos); oraciones negativas; preguntas y respuestas cortas; ordena la oración; ¿cómo se dice? Incluye tabla de pronombres y audio con la voz del dispositivo (🔊).
- **Food · Las comidas (Inglés):** 13 retos en seis juegos con 36 comidas: What is it?, busca el dibujo, une las parejas, Spell it!, en el restaurante (a, an, some) e I like / I don't like. Vocabulario con dibujo, pronunciación aproximada y audio.
- **Aventura en inglés:** plataformero con dos mundos (to be y food) y 6 niveles de tres zonas. En cada zona hay tres palabras escondidas en lugares distintos (lo alto de una escalera, un sótano al que se llega por tubería, una isla a la que se llega en plataforma móvil o elevador, una nube a la que se sube con resorte…); solo la correcta abre la barrera. Tiene escaleras, plataformas que se atraviesan desde abajo, plataformas móviles, elevadores, tuberías de colores que conectan lugares, resortes, plataformas que se caen, pinchos, agua y guardias que se vencen saltando encima. Corazones, monedas (25 = un corazón) y estrellas según las palabras equivocadas. Teclado en computadora y cruz táctil en celular.
- **Pantalla completa en los plataformeros:** Camino de palabras y Aventura en inglés tienen el botón ⛶ (pantalla completa, en horizontal y aprovechando todo el ancho) y controles táctiles medio transparentes encima del juego, como Blottito Analogías. El código compartido está en `juegos/plataforma.js` y `juegos/plataforma.css`.

- **Isla MCM:** juego original, con 12 misiones y cuatro pasos para encontrar múltiplos, comunes y el menor positivo. No usa cronómetro.
- **Misión Fracciones:** juego original, con 10 planetas para sumar con el MCM, transformar fracciones equivalentes, combinar piezas y simplificar.
- **Taller de fracciones:** 16 retos nuevos, cuatro por operación: suma, resta, multiplicación y división. Incluye elección de reglas, conexión de números, representación con piezas y simplificación. El resultado se guarda al completar los cuatro pasos.
- **Bioexploradores:** versión ampliada original con 11 juegos y 12 insignias. Células animal y vegetal; partes y enfoque del microscopio; bacterias, protoctistas, hongos y virus; vertebrados e invertebrados; memoria de grupos animales; crecimiento de una planta; componentes de ecosistemas; productores, consumidores y descomponedores; cadenas alimentarias; ecosistemas del Ecuador y adaptaciones.

Los juegos viven en `juegos/`, se abren dentro de la misma web y tienen un enlace para volver a Yunga School. No se incrustan sitios externos ni se depende del inicio de sesión de ChatGPT. Los proyectos originales de Sites no se han modificado.

## Uso y datos

Abre https://yunga18.github.io/Control-de-tareas-y-refuerzo-acad-mico-/ . Puedes cambiar el alias de la estudiante desde el botón de perfil. No hay registro, selector de estudiantes ni configuración de base de datos en esta versión.

El progreso se guarda **en el navegador del dispositivo**, con estas claves: `islaMcmProgressV1`, `fractionMissionV1`, `yungaOperationsV1`, `bioexploradores-v1`, `yungaJerarquiaV1`, `yungaOracionesV1`, `yungaEndocrinoV1`, `yungaMultiplicacionV1`, `yungaRomanosV1`, `yungaSinonimosV1`, `yungaCaminoPalabrasV1`, `yungaAnalogiasV1`, `yungaToBeV1`, `yungaFoodV1`, `yungaAventuraInglesV1` (opciones en `yungaAnalogiasOpcionesV1`) y `yunga-school-focus-v1`. El bingo guarda la partida en `yungaBingoRomanoV1` y el cartón en `yungaBingoCartonV1`. La portada lee el avance de los seis juegos. Se conservan los mejores resultados; repetir no reduce las estrellas. Las actividades en curso no se conservan al abandonar o recargar su página.

En **Mi progreso** puedes guardar y restaurar una copia JSON, o borrar las pruebas de un juego o de todos. El borrado pide confirmación y conserva el alias. El progreso no se sincroniza entre dispositivos. Las copias de la plataforma docente anterior tienen otro formato y no se importan aquí. El progreso de los juegos en los dominios originales de Sites pertenece a esos otros navegadores/orígenes y no se traslada automáticamente.

El service worker guarda la portada y todos los archivos de los juegos después de una primera carga completa con Internet. A continuación se puede practicar sin conexión en navegadores compatibles. Con Internet, siempre se pide primero la versión más reciente de cada archivo (red primero) y la copia guardada solo se usa sin conexión. Cuando se publica una versión nueva, las pestañas abiertas se recargan solas y conservan la sección en la que estaban. La aplicación es estática, no utiliza APIs de pago, análisis automático de exposiciones ni IA en ejecución. Las estrellas indican práctica, no una calificación ni una promoción oficial.

## Desarrollo y publicación

No requiere compilación. Ejecuta `python -m http.server 8080` en esta carpeta para revisar la web localmente. Publica la rama `main`, carpeta raíz, con GitHub Pages. Al publicar cambios, sube la versión de `CACHE` en `sw.js` para que las pestañas abiertas se recarguen solas, y agrega los archivos nuevos a la lista `ASSETS`.

Archivos principales: `index.html`, `styles.css`, `app.js`, `sw.js`, `manifest.webmanifest`, `assets/` y `juegos/`. `juegos/operaciones/data.js` define las misiones y el cálculo racional de las respuestas.

Los archivos antiguos de autenticación, currículo, documentación docente y SQL se mantienen como referencia de la plataforma anterior. No se cargan desde la nueva interfaz, no se ejecutan y no son necesarios para practicar. Esta actualización no borra registros de la antigua base de datos ni la antigua clave local `aula-semilla-v1`.

## Copias y ampliaciones

La copia actual usa versión 2 e incluye los seis juegos (96 retos en total). Se pueden restaurar copias de versión 1: se recuperan los cuatro juegos anteriores y se conserva el progreso actual de Jerarquía y Oraciones. El reinicio permite elegir un juego o todos y conserva el alias. Añadir categorías no borra el progreso anterior.

Verifica las respuestas con `node tests/math.mjs`, `node tests/categories.mjs`, `node tests/romanos.mjs`, `node tests/sinonimos.mjs`, `node tests/ingles.mjs` y `node tests/aventura.mjs` (recorre cada nivel del plataformero con su física real y comprueba que todas las palabras y metas se alcanzan y que no hay lugares sin salida). Multiplicaciones y Números romanos usan el motor común `juegos/quiz-engine.js` y los estilos `juegos/quiz.css`. Las copias de versión 4 incluyen Multiplicaciones y Números romanos; al restaurar copias anteriores se conserva el progreso actual de esos juegos. Las copias de versión 5 incluyen además Sinónimos y antónimos y Camino de palabras. Las de versión 6 incluyen Blottito Analogías.

Las copias de versión 7 incluyen los tres juegos de Inglés; al restaurar copias anteriores se conserva su progreso actual.
