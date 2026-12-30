# Golfazo

Minigolf 3D para el navegador: 8 canchas clásicas y una categoría de canchas especiales (60 hoyos), 24 poderes, bots, turnos en el mismo equipo, salas en línea y un creador de mapas. Todo corre del lado del cliente; los gráficos, la música y los sonidos se generan por código.

**Jugar:** https://talcon-ro.github.io/golfazo/

## Modos

- **Casual:** una cancha de 6 hoyos, o un mapa propio con los hoyos que tenga.
- **Torneo:** 3, 6 o 9 hoyos, cada uno de una cancha distinta al azar y de más fácil a más difícil. El puntaje se suma y los poderes se conservan.
- De 1 a 8 jugadores: solitario, contra bots, pasando el turno o en línea.

Al terminar el último hoyo se juega el **hoyo 19**, la entrega de premios: las pelotas salen disparadas de un hoyo gigante y caen en las torres del podio, del último puesto al primero. Quien gana recibe la corona y levanta la copa. Se puede saltar con un clic, Enter o Esc. Después entra la tarjeta final con la notación del golf (redondel bajo el par, cuadrado sobre el par, doble si fueron dos o más), hasta tres premios de la partida y los botones **Votar siguiente campo**, **Jugar de nuevo** y **Volver al menú**. De ahí en más nada sigue solo.

### Canchas especiales

Tienen su propio estilo gráfico, no solo otros colores. La primera es **Barrio Rosquilla**: un domingo adentro de un dibujito animado, con colores planos, tres tonos de luz y contorno de tinta en todo lo que se ve. Son diseños propios inspirados en el género; no usan personajes, nombres, logos ni música de ninguna serie.

**Bahía Burbuja** es el futuro como se lo soñaba a mediados de los 2000 (Frutiger Aero): caminos de vidrio llenos de agua con burbujas, mar turquesa, islas de pasto brillante, una ciudad verde con molinos de viento, peces adentro de burbujas y cintas de aurora. Cada hoyo tiene su piso (hoja con rocío, ciudad, reproductor de música, acuario, globo de vidrio y aurora). Solo ahí cambian también la interfaz (paneles de vidrio, botones de gel, letra Hind), los efectos de sonido (gotas, burbujas y cristal) y la música. El creador tiene el mismo estilo, los seis pisos y sus adornos.

## Creador de mapas

Se entra desde el menú. Tiene todos los componentes del juego: 26 tipos de pieza y 74 adornos, con caminos, rampas, saltadores, bumpers, bloques móviles, aspas, ventiladores, portales, hoyos negros, tornados, cajas `?`, torres, personajes y decorado, más el ambiente (colores, cielo, hora, estilo de dibujito). Un mapa puede tener de un hoyo a los que uno quiera.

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

Durante la partida el día avanza de hoyo en hoyo (amanecer, día, tarde y noche, y una vez más si un hoyo dura más de 55 segundos). Cada momento tiene su luz y sus sonidos: pájaros a la mañana, chicharras a la tarde, grillos y alguna lechuza a la noche, siempre bajitos y con el volumen **Mundo**. En línea es la misma hora para todos. Cada tanto cruza el cielo alguna de las sorpresas del menú (globos, avioneta, ovni, ballena, luna, estrellas fugaces, fuegos artificiales, luciérnagas): buscan el pedazo de cielo libre que se ve y pasan siempre por detrás del hoyo, nunca por delante. La Bahía Burbuja queda como está, y los mapas del creador usan la hora y las sorpresas que eligió su autor.

## Menú

El menú se sortea cada vez que se abre: cancha (clásicas, especiales y tus mapas del creador que ya se puedan jugar, sin repetir hasta que salieron todas), hoyo, pelotas, poderes, hora del día y movimiento de la cámara. Mientras los bots juegan de fondo pasan cosas al azar (globos, un ovni, una avioneta, tormentas, nieve, fuegos artificiales y varias más) sin repetirse hasta que salieron todas. Arrastrar gira la cámara y muchas cosas se pueden tocar. Hay 12 secretos; cuando aparece el primero se suma un botón con la lista y las pistas. Con "reducir movimiento" activado en el sistema, el menú queda tranquilo. En una esquina están la versión y un enlace al repositorio en GitHub, para ver el código o descargarlo.

## Gráficos

En **Ajustes → Video**: automático, máximos, altos o bajos. En automático, si el juego se traba, baja de a poco la resolución, las sombras y el resplandor. **Máximos** suma pisos que reflejan, sombra suave donde las cosas se tocan, el fondo lejano apenas fuera de foco y más nitidez; si se traba mucho afloja solo la resolución. Esos efectos van en la partida y en el podio, no en el menú ni al editar, y las canchas de dibujito conservan su propio acabado.

## Pelotas de otros deportes

En cada hoyo, a cada jugador le puede tocar una pelota de otro deporte (una de cada tres veces, y en el mismo hoyo no se repiten): fútbol, futsal, básquet, vóley, handball, tenis, pádel, squash, ping-pong, golf, béisbol, sóftbol, waterpolo, pool (la bola 8), gimnasia rítmica o fitball. Es solo el aspecto: pesan, miden y ruedan igual. El borde brilla con el color de cada jugador, y en línea todos ven las mismas.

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
- Los que piden un lugar, una dirección o un rival (Teleport, Bumper Spawn, Black Hole Bumper, Tornado, Wind, Steal Power Up y Swap Places) muestran una vista previa en la cancha y se pueden cancelar sin gastarlos. Valen en cualquier parte de la cancha, también pegados al hoyo, encima o en la salida; van justo donde se apunta y nunca se corren solos: si ahí no entran, la vista previa se pone roja y no se gastan. Teleport también vale adentro del hoyo: la pelota emboca ahí mismo.
- Wind es una ráfaga fina: nace donde elijas y llega hasta el final del mapa, para el lado que marques. Mide lo mismo que el chorro de un ventilador (2,2, el ancho de la hélice) y se lleva a las pelotas que toca, también a las quietas y a las que esperan en la salida, hasta que algo las frene. A las de al lado no las mueve. Mientras el viento la arrastra no corre el reloj, y si la tira al vacío no suma golpe: vuelve y se queda firme hasta el próximo tiro.
- Si un bumper cae encima de una pelota quieta, la corre sin sumar golpes.
- Nada puede tapar un hoyo (`src/copa.ts`): los bumpers y agujeros negros se pueden pegar hasta media pelota del borde, para molestar, pero siempre queda por lo menos una entrada derecha. Más cerca no se puede, y nada se acomoda solo. En el creador vale para todas las piezas macizas: la que taparía un hoyo se ve en rojo y, si se suelta ahí, vuelve a su lugar.
- Con Super Size la pelota es más grande que el hoyo y no entra: queda trabada en la boca hasta que se le va el efecto. Ahí se achica, cae y cuenta, con los mismos golpes.

Hay 24 poderes: 7 personales, 2 dirigidos, 9 grupales y 6 de entorno. 23 siguen la lista de https://puttparty.fandom.com/wiki/Power-Up; Swap Places, que cambia tu pelota de lugar con la de un rival, es propio. El resto (canchas, personajes, iconos, música y sonidos) es propio. El proyecto no tiene relación con Discord.

## Desarrollo

```bash
npm install
```

```bash
npm run dev
```

```bash
npm test
```

```bash
npm run publicar
```

`npm test` acepta una parte: `npm test -- hoyos`, `reglas`, `partidas` o el `id` de una cancha. Juega cada hoyo con bots (también en espejo) y con cientos de tiros al azar para buscar pelotas trabadas o que atraviesen paredes, corre partidas completas y revisa reglas puntuales: rampas, saltadores, poderes, cambio de lugar y el sorteo de las cajas (`pruebas/reglas.ts`). También pasa los hoyos del juego por el formato de los mapas, los compara, y abre archivos dañados a propósito (`pruebas/mapas.ts`).

Todos los hoyos admiten hoyo en uno sin poderes. `pruebas/unos.json` guarda un tiro que entra en cada uno, y `npm test` lo repite tal cual, con pulso humano y en espejo. Si cambiás un hoyo, buscá su tiro de nuevo (también mide la dificultad con bots):

```bash
npm run unos -- plaza 3
```

Las miniaturas del creador (`src/editor/piezas.webp`, y `piezas.json` con el lugar de cada una) se regeneran con `node pruebas/fichas.cjs` mientras corre `npm run dev`; hace falta después de sumar una pieza o un adorno.

| Archivo                                                                | Qué hace                                                                                                                                                    |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/canchas.ts`, `src/nuevas.ts`, `src/especiales.ts`, `src/trazo.ts` | Las canchas clásicas, las que se sumaron después, las especiales y las herramientas con que se dibujan: por losas en coordenadas, o con un lápiz que avanza |
| `herramientas/unos.ts`, `pruebas/unos.ts`                              | Busca el hoyo en uno de cada hoyo y mide su dificultad; la prueba lo repite y cuida el carácter de cada cancha                                              |
| `src/mundo.ts`                                                         | Convierte los datos en geometría física, terreno y mapa de caminos                                                                                          |
| `src/fisica.ts`                                                        | Motor propio a 240 pasos por segundo: rodadura con giro, rampas, saltos, rebotes, viento, aspas, portales                                                   |
| `src/bot.ts`, `src/bot.worker.ts`                                      | Bots que prueban tiros con la física real, en un Web Worker                                                                                                 |
| `src/partida.ts`                                                       | Reglas, turnos, puntaje y poderes, sin gráficos                                                                                                             |
| `src/poderes.ts`, `src/iconos.ts`                                      | Los 24 poderes y todos los iconos                                                                                                                           |
| `src/mapa.ts`                                                          | Los mapas del creador: piezas, formato `.golfazo`, imán, avisos con arreglo y conversión a cancha                                                           |
| `src/guardado.ts`                                                      | Los mapas guardados en el navegador                                                                                                                         |
| `src/editor/`                                                          | El creador: `editor.ts` (lienzo y herramientas), `hojas.ts` (paneles y biblioteca), `paleta.ts` (las fichas)                                                |
| `src/editor/mano.ts`                                                   | El guante del creador: el puntero del mouse y la demostración de la primera vez. Los cuadros se rehacen con `pruebas/mano.cjs`                              |
| `src/oficiales/`, `herramientas/oficial.ts`                            | Las canchas que nacieron en el creador y la herramienta que las convierte                                                                                   |
| `src/menu.ts`                                                          | El director del menú: sorteo, cámara, frases y secretos                                                                                                     |
| `src/escena/logo.ts`                                                   | El nombre en 3D, hecho con las mismas torres de la cancha                                                                                                   |
| `src/escena/fenomenos.ts`                                              | Lo que pasa en el cielo del menú y, bien lejos, en las partidas                                                                                             |
| `src/alrededor.ts`                                                     | El paso del día y las sorpresas durante la partida                                                                                                          |
| `src/escena/campo.ts`                                                  | Los hoyos de una cancha en una sola escena, con mecanismos instanciados                                                                                     |
| `src/escena/adornos.ts`                                                | Decoración (casas, muebles, árboles, juguetes) y disfraces de los obstáculos                                                                                |
| `src/escena/tinta.ts`                                                  | El contorno negro de las canchas con estilo de dibujito                                                                                                     |
| `src/escena/materiales.ts`                                             | Texturas por shader: bloques, moco, hielo, niebla y hoyuelos                                                                                                |
| `src/escena/maximo.ts`                                                 | Lo que suman los gráficos máximos: reflejos en el piso, sombra de contacto y fondo fuera de foco                                                            |
| `src/escena/efectos.ts`                                                | Mira 3D, estela, partículas, viento, tornado, vidas de los bumpers                                                                                          |
| `src/escena/podio.ts`                                                  | El hoyo 19: la entrega de premios                                                                                                                           |
| `src/escena/modelos.ts`, `src/escena/personajes.ts`                    | La gente del fondo: las piezas con que se arma y lo que hace cada personaje                                                                                 |
| `src/escena/pelotas.ts`                                                | Las pelotas de otros deportes, dibujadas por código                                                                                                         |
| `src/red.ts`                                                           | Salas en línea con PeerJS (WebRTC)                                                                                                                          |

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

La cancha aparece sola en **Canchas especiales**, en los torneos, en la votación y en línea. La herramienta escribe `src/oficiales/<id>.json`, la foto en `public/canchas/<id>.jpg`, el índice `src/oficiales/indice.ts` y guarda el archivo original en `src/oficiales/mapas/`, así que se puede volver a abrir en el creador. Si cambia el formato de las canchas, `npm run oficial -- --rehacer` convierte todas de nuevo desde sus originales, y `npm run oficial -- --quitar id` saca una.

Antes de sumarlo conviene mirar el nombre del mapa y de los hoyos, porque se muestran tal cual a todo el mundo.

## Agregar una cancha especial a mano

1. Dibujá sus hoyos en `src/especiales.ts` con las mismas herramientas de las demás (`T`), del más fácil al más difícil, y sumala a `ESPECIALES`.
2. Agregá su tema en `src/escena/temas.ts` con el mismo `id`. Si el tema tiene `tinta`, la cancha se ve con contorno y luz plana.
3. Poné su foto en `public/canchas/<id>.jpg`.
4. Corré `npm run unos -- <id>` para encontrar sus hoyos en uno, y después `npm test -- <id>`.

Aparece sola en el menú, en los torneos y en la votación. También sale de fondo en el menú.

## Publicación

El sitio publicado vive en la carpeta `publicado/` y sale de `npm run publicar`. El workflow `.github/workflows/deploy.yml` vuelve a compilar y publica todo en cada push a `main`. Necesita, una sola vez, Settings → Pages → Source: "GitHub Actions".

Los archivos de las últimas 8 versiones se conservan en `publicado/assets/` (la lista está en `herramientas/versiones.json`): el creador y los bots se bajan recién al usarlos, y quien tenía el juego abierto desde antes sigue pidiendo los de su versión. Si igual falta alguno, el juego avisa, se actualiza y abre el creador solo.

El juego antes se llamaba Golpe Maestro 3D y vivía en otro repositorio, junto a un proyecto que no tenía nada que ver. El historial de commits de acá es el del juego desde el principio.

## En línea

Las salas usan el servidor público de PeerJS solo para que los navegadores se encuentren; después se conectan directamente entre sí. Quien crea la sala puede elegir también uno de sus mapas: le llega solo al resto. Tiene que dejar el juego abierto. En redes muy restringidas (algunas empresas o escuelas) la conexión directa puede fallar. Para usar un servidor propio, se agrega `?broker=host:puerto` a la dirección.
