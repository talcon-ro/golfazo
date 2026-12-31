# Golfazo

Minigolf 3D para el navegador: 12 canchas clásicas y una categoría de canchas especiales (96 hoyos), 24 poderes, bots, turnos en el mismo equipo, salas en línea y un creador de mapas. Todo corre del lado del cliente; los gráficos, la música y los sonidos se generan por código.

**Jugar:** https://talcon-ro.github.io/golfazo/

- **¿Querés cambiar algo?** La guía [¿Dónde está cada cosa?](GUIA.md) dice qué archivo tocar para cada cosa, con ejemplos.
- **Es de código abierto**, con licencia [MIT](LICENSE): se puede usar, copiar, cambiar y compartir. Solo hay que conservar el aviso de la licencia.

## Probarlo en tu compu

Hace falta [Node](https://nodejs.org) 22 o más nuevo. Bajá el código (botón verde **Code → Download ZIP**), abrí una terminal en esa carpeta y corré:

```bash
npm install
```

```bash
npm run dev
```

El segundo comando muestra una dirección para abrir en el navegador. Cada cambio que guardes se ve en el momento.

## Modos

- **Casual:** una cancha de 6 hoyos, o un mapa propio con los hoyos que tenga.
- **Torneo:** 3, 6 o 9 hoyos, cada uno de una cancha distinta al azar y de más fácil a más difícil. El puntaje se suma y los poderes se conservan.
- De 1 a 8 jugadores: solitario, contra bots, pasando el turno o en línea.
- **Último Hoyo**, un modo aparte y opcional (abajo de todo en _Contra bots_): se tira igual, pero cada uno defiende su hoyo. Se elige un personaje con tres habilidades, se revientan bochitas para juntar monedas, se compra en la tiendita y se voltea al guardián rival para embocarle. Se gana solo así, embocando en el hoyo enemigo: no hay puntos ni empate. Dura unos tres minutos. Está equilibrado midiendo cientos de partidas entre bots (`npm run equilibrio`).

Al terminar el último hoyo se juega el **hoyo 19**, la entrega de premios: las pelotas salen disparadas de un hoyo gigante y caen en las torres del podio, del último puesto al primero. Quien gana recibe la corona y levanta la copa. Se puede saltar con un clic, Enter o Esc. Después entra la tarjeta final con la notación del golf (redondel bajo el par, cuadrado sobre el par, doble si fueron dos o más). Debajo de cada jugador va su **medalla**, la que mejor cuenta cómo jugó, y por qué se la ganó: _Es el éxito_ para quien gana haciendo todo bien, _Relojito_, _Paracaidista_, _Flipper_, _Mano de seda_… Hay 31 y nadie se queda sin la suya. Abajo están los botones **Votar siguiente campo**, **Jugar de nuevo** y **Volver al menú**. De ahí en más nada sigue solo.

### Canchas especiales

Tienen su propio estilo gráfico, no solo otros colores. La primera es **Barrio Rosquilla**: un domingo adentro de un dibujito animado de la tele, que simula ser 2D: colores planos con una sola sombra, línea fina de tinta y, abajo de la cancha, un pueblo entero con sus calles, casas, autos y cerros violetas en el horizonte. En los jardines miran la partida sus vecinos: perros, gatos, una vaca, un elefante y otros animales sentados, dibujados para el juego. Son diseños propios inspirados en el género; no usan personajes, nombres, logos ni música de ninguna serie.

**Bahía Burbuja** es el futuro como se lo soñaba a mediados de los 2000 (Frutiger Aero): caminos de vidrio llenos de agua con burbujas, mar turquesa, islas de pasto brillante, una ciudad verde con molinos de viento, peces adentro de burbujas y cintas de aurora. Cada hoyo tiene su piso (hoja con rocío, ciudad, reproductor de música, acuario, globo de vidrio y aurora). Solo ahí cambian también la interfaz (paneles de vidrio, botones de gel, letra Hind), los efectos de sonido (gotas, burbujas y cristal) y la música. El creador tiene el mismo estilo, los seis pisos y sus adornos.

**Piso Fantasma** es de adivinar y aprender: solo se ven las islas. Entre una y otra hay piso invisible en algunos lugares y precipicio en otros, y mirando no se nota cuál es cuál; las paredes y las cajas flotan igual en los dos, y la mira tampoco lo delata. En cada hoyo hay más de un camino bueno y uno que engaña, casi siempre el que parece más fácil. Caerse no suma golpes y los pisos no cambian de lugar, así que lo que se descubre sirve para el próximo tiro. En el creador están los dos: "Piso fantasma" y "Piso falso", que ahí sí se distinguen.

**Nochebuena** es un pueblito nevado la noche del 24: nieve que cae y se junta en los bordes, lucecitas de colores en todas las paredes, torres envueltas para regalo, un taller de juguetes, un living con hogar, una pista de hielo donde la pelota casi no frena, techos con chimeneas y un árbol gigante con el hoyo en la estrella. Siempre es de noche, cada tanto cruza el trineo de Papá Noel y suenan villancicos tradicionales en una cajita de música. Los adornos y el trineo también están en el creador.

**Colina Sakura** es un anime de seis episodios, dibujado como los fondos de una película pintada a mano: un valle con río y bosque, cielo de nubes a pincel, árboles con sus hojas, pastos que mueve el viento, muros de piedra con hiedra, pétalos que caen y líneas de velocidad en los tiros fuertes. La cancha y los personajes llevan línea fina de color y sombra en dos tonos, para que se distingan del fondo. Por atrás de la cancha, un viaducto de piedra lleva un tren de un cerro al otro, y las sombras de las nubes pasan por arriba del bosque. Se juega como si fuera un capítulo: cada hoyo abre con su título escrito sobre el paisaje, el primero es a la mañana y el último de noche, con las ventanas del tren encendidas y luciérnagas entre los pastos. Se va camino a la escuela, se cruza un estanque donde nadan las carpas y un paso a nivel con tren, se pasa por la feria, se sube por los arcos del santuario y se termina abajo de un cerezo gigante. El público son animalitos de ojos grandes, dibujados a doce cuadros por segundo como en la animación, y algunos espíritus de los cuentos populares de Japón: un farol de papel que flota y un paraguas de una sola pata; la música es propia y por el cielo pasa una bandada de grullas de papel.

## Creador de mapas

Se entra desde el menú. Tiene todos los componentes del juego: 28 tipos de pieza y 112 adornos, con caminos, rampas, saltadores, bumpers, bloques móviles, aspas, ventiladores, portales, bordes portal, hoyos negros, tornados, cajas `?`, torres, personajes y decorado, más el ambiente (colores, cielo, hora, estilo de dibujito). Un mapa puede tener de un hoyo a los que uno quiera.

- **Fácil:** se juega sin leer. Las piezas se arrastran o se tocan, se pegan solas a la que sigue, el camino también se dibuja con el dedo y deshacer está siempre a mano.
- **Experto:** el mismo mapa con todo a la vista: números exactos, puntas y alturas, ángulos, velocidad, período, desfase, fuerza y dirección; selección múltiple, copiar entre hoyos y mapas, espejar, agrupar, trabar, cuadrícula, vista de arriba o libre y atajos (tecla `?`). Se cambia de modo cuando se quiera, sin perder nada.

El botón amarillo **Probar** juega el hoyo en el momento, y también lo puede probar un bot. El botón del robot, al lado, abre **Bots y poderes**: suma hasta 7 bots que juegan con vos y resume qué dan las cajas `?`. Durante la prueba, **Darme poderes** pone en tu mano cualquiera de los 24 al instante, sin buscar cajas y sin tocar el mapa; si elegís uno que necesita un rival y no hay, se suma un bot.

Qué dan las cajas se elige en una sola lista, que es parte del mapa. Se abre desde la sección **Poderes**, tocando una caja (**Qué da**) o con **Cambiar** en **Bots y poderes**, también a mitad de una prueba: en ese caso la prueba empieza de nuevo. Una caja puede dar lo mismo que las demás o tener poderes propios; las que los tienen llevan una chapita amarilla con la cantidad. Al probar sale eso mismo, también los poderes que piden un rival. Si algo impide jugarlo (falta la salida, el camino está cortado, una caja quedó en el aire) el creador lo marca y ofrece arreglarlo, pero nunca prohíbe nada. Cada cambio se guarda solo en el navegador. Los mapas propios aparecen en **Mis mapas** al jugar en solitario, contra bots o por turnos; en línea se juegan solo las canchas del juego.

**Descargar el mapa** baja un archivo `.golfazo`, que se abre idéntico en cualquier otro navegador con **Abrir un archivo** o arrastrándolo a la ventana.

Con una sola persona (y en línea), todos tiran a la vez. Con dos o más personas en el mismo equipo se juega por turnos.

## Controles

| Acción                              | Mouse o dedo                                                                                                                             | Teclado                                         |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Apuntar y tirar                     | Arrastrar hacia atrás con el botón izquierdo o un dedo, desde cualquier parte de la pantalla, y soltar                                   | Flechas para apuntar; mantener y soltar Espacio |
| Cancelar un tiro o un poder         | Clic derecho, o apoyar un segundo dedo                                                                                                   | Esc                                             |
| Girar la cámara                     | Arrastrar con el botón derecho o con dos dedos                                                                                           | Q, E                                            |
| Acercar                             | Rueda o pellizco                                                                                                                         |                                                 |
| Cámara de seguimiento / vista aérea | Botón de cámara                                                                                                                          | C                                               |
| Volver detrás de la pelota          | Botón de mira                                                                                                                            | F                                               |
| Usar poderes                        | Un clic (o toque) en el cubo lo elige y muestra qué hace; el segundo lo activa. Tocar afuera, elegir otro o tirar lo suelta sin gastarlo | 1, 2, 3 (dos veces)                             |
| Ocultar la interfaz                 | Botón del ojo                                                                                                                            | H                                               |
| Tabla de puntajes                   | Copa de la tarjeta                                                                                                                       | T                                               |

## Lo que pasa alrededor

Durante la partida el día avanza de hoyo en hoyo (amanecer, día, tarde y noche, y una vez más si un hoyo dura más de 55 segundos). Cada momento tiene su luz y sus sonidos: pájaros a la mañana, chicharras a la tarde, grillos y alguna lechuza a la noche, siempre bajitos y con el volumen **Mundo**. En línea es la misma hora para todos. Cada tanto cruza el cielo alguna de las sorpresas del menú (globos, avioneta, ovni, ballena, luna, estrellas fugaces, fuegos artificiales, luciérnagas): buscan el pedazo de cielo libre que se ve y pasan siempre por detrás del hoyo, nunca por delante. La Bahía Burbuja queda como está, Nochebuena es siempre de noche, y los mapas del creador usan la hora y las sorpresas que eligió su autor.

## Menú

El menú se sortea cada vez que se abre: cancha (clásicas, especiales y tus mapas del creador que ya se puedan jugar, sin repetir hasta que salieron todas), hoyo, pelotas, poderes, hora del día y movimiento de la cámara. Mientras los bots juegan de fondo pasan cosas al azar (globos, un ovni, una avioneta, tormentas, nieve, fuegos artificiales y varias más) sin repetirse hasta que salieron todas. Arrastrar gira la cámara y muchas cosas se pueden tocar. Hay 12 secretos; cuando aparece el primero se suma un botón con la lista y las pistas. Con "reducir movimiento" activado en el sistema, el menú queda tranquilo. En una esquina están la versión y un enlace al repositorio en GitHub, para ver el código o descargarlo.

## Gráficos

Las superficies brillan y reflejan lo justo, y la imagen lleva retoques suaves: esquinas apenas más oscuras, un poco de contraste y blancos que no encandilan. Todos los pisos tienen la misma profundidad de color y todas las pelotas son más claras que ellos: así ninguna se pierde, sea cual sea la cancha.

En **Ajustes → Video** hay seis niveles, de **muy bajos** a **muy altos**. De entrada viene **automático**: elige uno según el equipo, baja si el juego se traba y sube entre hoyo y hoyo si sobra. Cada nivel prende un grupo de cosas (resolución, bordes suaves, texturas, gente del fondo, resplandor, sombra donde las cosas se tocan, reflejos y fondo fuera de foco), y cualquiera se puede cambiar por separado: ahí pasa a **personalizados**. La sombra del sol se prende aparte y viene apagada.

Ahí mismo se elige el **estilo**: **normal**; **menos cuqui**, con los mismos colores pero sin personajes ni caritas, con letra derecha y paneles lisos; o **nada cuqui**, que además va sin confeti ni sorpresas en el cielo y con todo más plano. Los tres son coloridos.

## Dos partidas nunca son iguales

- **Las canchas** salen a veces espejadas: lo que iba para la izquierda va para la derecha.
- **Las cajas `?`** cambian de lugar en cada partida, siempre donde se puede llegar. En línea, todos las ven en el mismo.
- **Hoyos especiales:** más o menos uno de cada tres tiene algo distinto, y el cartel del comienzo lo avisa: el doble de cajas, dos poderes por caja o una pelota de otro deporte para cada uno.
- **La música** se inventa sola. Cada cancha tiene su instrumento, su escala y su ritmo, y la canción cambia de tono de un hoyo al otro.
- **La cámara** presenta cada hoyo desde otro lado, y los papelitos, la melodía al embocar y el festejo del público van cambiando.

Los mapas del creador se juegan siempre tal cual se hicieron.

## Pelotas de otros deportes

En cada hoyo hay por lo menos una pelota de otro deporte, y a cada uno de los demás le toca la mitad de las veces, sin repetirse: fútbol, futsal, básquet, vóley, handball, tenis, pádel, squash, ping-pong, golf, béisbol, sóftbol, waterpolo, pool (la bola 8), gimnasia rítmica o fitball. Es solo el aspecto: pesan, miden y ruedan igual. De quién es cada una lo dicen la estela y el nombre, y en línea todos ven las mismas. En Barrio Rosquilla van dibujadas como en la tele: planas y con una línea fina.

## Reglas

- En cada cancha los hoyos van del más fácil al más difícil.
- Gana quien suma menos golpes. No hay máximo de golpes por hoyo.
- Caer al vacío no suma golpes: la pelota vuelve a donde estaba y solo cuenta el tiro.
- Una copa puede sumar golpes (`suma` en el hoyo, o **Copa +1** y **Copa +2** en el creador): lleva un aro de color y su número en el piso. La bandera queda en la que menos suma, y solo esa cuenta para el hoyo en uno.
- Hay un reloj por jugador en cada hoyo (60 s más 20 s por cada golpe del par). Si se agota sin embocar, se anotan los golpes que llevaba más 2, y nunca menos que el par más 3.
- Las cajas `?` dan un poder al azar, todos con la misma probabilidad (en solitario salen solo los que sirven sin rivales). Se llevan hasta 3; con el inventario lleno, el poder se pierde.
- La fuerza se lee en las puntas blancas de la mira: de 0 a 10, una por cada décima. Con menos de una punta no hay tiro.
- Las aspas y los bloques móviles corren siempre a la pelota quieta que tengan en el camino, sin sumar golpes. Si la tiran al vacío vuelve donde no llegan, y si en 10 segundos no la dejaron tirar, la sueltan al lado.
- La mira va y viene de lado a lado con un vaivén suave: el tirador dorado marca el centro y las puntas se balancean a los costados. La pelota sale para donde estén las puntas al soltar. Con Chip Shot la mira dibuja el arco por el aire y dónde cae.
- En una rampa la pelota nunca se queda quieta. Los saltadores no tienen dirección propia: la pelota sigue para donde venía.
- Los bumpers de la cancha son fijos. Los que pone un jugador tienen 3 vidas, a la vista en tres luces y un contador.
- Los poderes se usan con la pelota quieta. Después de embocar se pueden seguir usando los grupales, los de entorno y Steal Power Up, mientras el resto juega.
- Los seis de entorno (Bumper Spawn, Black Hole Bumper, Tornado, Wind, Sticky Walls y Ice Rink) valen para todos: también le hacen efecto a quien los usó.
- Los que piden un lugar, una dirección o un rival (Teleport, Bumper Spawn, Black Hole Bumper, Tornado, Wind, Steal Power Up y Swap Places) muestran una vista previa en la cancha y se pueden cancelar sin gastarlos. Valen en cualquier parte de la cancha, también pegados al hoyo, encima o en la salida; van justo donde se apunta y nunca se corren solos: si ahí no entran, la vista previa se pone roja y no se gastan. Teleport también vale adentro del hoyo: la pelota emboca ahí mismo.
- Wind es una ráfaga fina: nace donde elijas y llega hasta el final del mapa, para el lado que marques. Mide lo mismo que el chorro de un ventilador (2,2, el ancho de la hélice) y se lleva a las pelotas que toca, también a las quietas y a las que esperan en la salida, hasta que algo las frene. A las de al lado no las mueve. Mientras el viento la arrastra no corre el reloj, y si la tira al vacío no suma golpe: vuelve y se queda firme hasta el próximo tiro.
- Si un bumper cae encima de una pelota quieta, la corre sin sumar golpes.
- Las pelotas no se enciman. La que viene rodando sigue su tiro como si no hubiera nadie, y la que está quieta se corre un poquito para hacerle lugar: más o menos medio metro, sin sumar golpes, nunca al vacío ni adentro del hoyo, y su dueño puede tirar igual mientras tanto. Si dos se frenan en el mismo lugar, se separan solas. En la salida no se tocan hasta que cada una hace su primer tiro.
- Nada puede tapar un hoyo: los bumpers y agujeros negros se pueden pegar hasta media pelota del borde, para molestar, pero siempre queda por lo menos una entrada derecha. Más cerca no se puede, y nada se acomoda solo. En el creador vale para todas las piezas macizas: la que taparía un hoyo se ve en rojo y, si se suelta ahí, vuelve a su lugar.
- Con Super Size la pelota es más grande que el hoyo y no entra: queda trabada en la boca hasta que se le va el efecto. Ahí se achica, cae y cuenta, con los mismos golpes. Mientras tanto tapa el hoyo: las demás chocan contra ella y tienen que esperar a que entre. Los bots también esperan.

Hay 24 poderes: 7 personales, 2 dirigidos, 9 grupales y 6 de entorno. 23 siguen la lista de https://puttparty.fandom.com/wiki/Power-Up; Swap Places, que cambia tu pelota de lugar con la de un rival, es propio. El resto (canchas, personajes, iconos, música y sonidos) es propio. El proyecto no tiene relación con Discord.

## Desarrollo

| Comando                             | Qué hace                                                                                          |
| ----------------------------------- | ------------------------------------------------------------------------------------------------- |
| `npm run dev`                       | Abre el juego en tu compu y muestra los cambios al guardar                                        |
| `npm test`                          | Corre todas las pruebas. Acepta una parte: `npm test -- reglas`, `hoyos`, `partidas` o una cancha |
| `npm run formato`                   | Ordena el código (Prettier) y arregla lo que se puede arreglar solo                               |
| `npm run revisar`                   | Revisa orden, buenas prácticas (oxlint) y tipos (TypeScript)                                      |
| `npm run unos -- plaza 3`           | Busca el hoyo en uno de un hoyo y mide su dificultad con bots                                     |
| `npm run planos -- planos.html`     | Dibuja los planos de todos los hoyos vistos de arriba, para revisar el diseño                     |
| `npm run oficial`                   | Convierte un mapa del creador en cancha del juego (ver más abajo)                                 |
| `npm run publicar`                  | Compila el juego en `publicado/`                                                                  |
| `npm run dibujar:fichas`            | Rehace las miniaturas del creador. Hace falta después de sumar una pieza o un adorno              |
| `npm run dibujar:mano`              | Rehace el guante del creador                                                                      |
| `npm run dibujar:pinturas`          | Rehace a pincel las nubes, las hojas y los pastos de Colina Sakura                                |
| `npm run dibujar:tarjetas -- plaza` | Rehace la foto de una cancha para el menú                                                         |

Los cuatro `dibujar` abren un navegador solos y necesitan [Playwright](https://playwright.dev), que se instala aparte.

Está hecho con TypeScript, [Three.js](https://threejs.org) para el 3D, [PeerJS](https://peerjs.com) para jugar en línea y [Vite](https://vite.dev) para compilar. Las carpetas están explicadas en la [guía](GUIA.md#cómo-está-armado).

### Qué cuidan las pruebas

- **Hoyos:** los bots terminan cada uno, también en espejo, y cientos de tiros al azar buscan pelotas trabadas o que atraviesen paredes.
- **Hoyo en uno:** todos lo admiten sin poderes, pero hay que encontrar el tiro: el camino más fácil siempre tiene algo en el medio. `pruebas/unos.json` guarda un tiro que entra en cada hoyo, y la prueba lo repite tal cual, con pulso humano y en espejo. En la Cascada de la Suerte guarda uno para cada una de las cinco copas. Si cambiás un hoyo, buscá su tiro de nuevo con `npm run unos`.
- **Reglas:** rampas, saltadores, aspas, viento, cada poder y el sorteo de las cajas. Hay un archivo por tema en `pruebas/reglas/`.
- **Creador:** guardar y abrir un mapa no pierde nada, los avisos se arreglan con su botón y nada tapa el hoyo. Está en `pruebas/mapas/`.
- **Mapas:** todos los hoyos pasan por el formato de los mapas y vuelven iguales, y se abren archivos dañados a propósito.
- **Partidas:** casual, por turnos, en solitario y torneo, de principio a fin.
- **Archivos:** que no falte ninguna imagen, y que esta página y la guía no nombren archivos que ya no existen.

## Convertir un mapa en cancha oficial

Es lo que hay que hacer cuando alguien manda un archivo `.golfazo` y pide "convertilo en oficial". Desde la raíz del repositorio:

1. Mirarlo sin tocar nada. Dice qué está mal, qué conviene revisar y cuántos golpes tardan los bots en cada hoyo, también en espejo:

   ```bash
   npm run oficial -- ruta/al/mapa.golfazo --probar
   ```

2. Sumarlo. Si hay algo para corregir, avisa y no toca nada; con `--igual` se suma de todos modos. `--id nombre` elige el nombre interno; si el mapa ya era oficial, se actualiza:

   ```bash
   npm run oficial -- ruta/al/mapa.golfazo
   ```

3. Probar la cancha nueva con el `id` que mostró el paso anterior:

   ```bash
   npm run unos -- id-de-la-cancha
   npm test -- id-de-la-cancha
   ```

4. Compilar, y después hacer commit y push a `main`:

   ```bash
   npm run publicar
   ```

La cancha aparece sola en **Canchas especiales**, en los torneos, en la votación y en línea. La herramienta escribe `src/canchas/oficiales/<id>.json`, la foto en `public/canchas/<id>.jpg`, el índice `src/canchas/oficiales/indice.ts` y guarda el archivo original al lado, en una carpeta `mapas`, así que se puede volver a abrir en el creador. Si cambia el formato de las canchas, `npm run oficial -- --rehacer` convierte todas de nuevo desde sus originales, y `npm run oficial -- --quitar id` saca una.

Antes de sumarlo conviene mirar el nombre del mapa y de los hoyos, porque se muestran tal cual a todo el mundo.

## Agregar una cancha especial a mano

1. Creá su archivo en `src/canchas/`, parecido a `src/canchas/rosquilla.ts`, con los hoyos del más fácil al más difícil, y sumala a la lista de `src/canchas/indice.ts`.
2. Agregá sus colores en `src/configuracion/colores/canchas.ts` con el mismo `id`. Si el tema tiene `tinta`, la cancha se ve con contorno y luz plana.
3. Poné su foto en `public/canchas/<id>.jpg`.
4. Corré `npm run unos -- <id>` para encontrar sus hoyos en uno, y después `npm test -- <id>`.

Aparece sola en el menú, en los torneos y en la votación. También sale de fondo en el menú.

## Publicación

Cada cambio en la rama `main` pasa solo por `.github/workflows/deploy.yml`: revisa el código, corre las pruebas, compila y publica. Si algo falla, o si cambió el juego y la versión de `package.json` es la misma de antes, no publica y queda en línea la anterior. Los pasos están en la [guía](GUIA.md#antes-de-publicar).

Para publicar una copia propia hay que activarlo una sola vez, en Settings → Pages → Source: "GitHub Actions". El repositorio se tiene que llamar `golfazo`; con otro nombre, hay que cambiarlo también en `vite.config.ts`.

Los archivos de las últimas 8 versiones se conservan en `publicado/assets/` (la lista está en `herramientas/versiones.json`): el creador y los bots se bajan recién al usarlos, y quien tenía el juego abierto desde antes sigue pidiendo los de su versión. Si igual falta alguno, el juego avisa, se actualiza y abre el creador solo.

## En línea

Las salas usan el servidor público de PeerJS solo para que los navegadores se encuentren; después se conectan directamente entre sí. Quien crea la sala puede elegir también uno de sus mapas: le llega solo al resto. Tiene que dejar el juego abierto. En redes muy restringidas (algunas empresas o escuelas) la conexión directa puede fallar. Para usar un servidor propio, se agrega `?broker=host:puerto` a la dirección.

## Licencia

Golfazo es de código abierto, con licencia [MIT](LICENSE). Las letras y bibliotecas de otras personas conservan la suya, que está en [`public/licencias.txt`](public/licencias.txt).
