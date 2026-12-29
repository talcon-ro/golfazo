# Golfazo

Minigolf 3D para el navegador: 6 canchas de torres gigantes, 36 hoyos, 23 poderes, bots, turnos en el mismo equipo y salas en línea. Todo corre del lado del cliente; los gráficos, la música y los sonidos se generan por código.

**Jugar:** https://talcon-ro.github.io/golfazo/

## Modos

- **Casual:** una cancha de 6 hoyos.
- **Torneo:** 3, 6 o 9 canchas al azar. El puntaje se suma y los poderes se conservan. Con 9, las tres últimas van en espejo.
- De 1 a 8 jugadores: solitario, contra bots, pasando el turno o en línea.

Al terminar el último hoyo aparece la ceremonia: un podio 3D con las pelotas festejando, la tabla final y los botones **Votar siguiente campo**, **Jugar de nuevo** y **Volver al menú**. Nada sigue solo.

Con una sola persona (y en línea), todos tiran a la vez. Con dos o más personas en el mismo equipo se juega por turnos.

## Controles

| Acción | Mouse o dedo | Teclado |
| --- | --- | --- |
| Apuntar y tirar | Arrastrar hacia atrás con el botón izquierdo o un dedo, desde cualquier parte de la pantalla, y soltar | Flechas para apuntar; mantener y soltar Espacio |
| Cancelar un tiro o un poder | Clic derecho, o apoyar un segundo dedo | Esc |
| Girar la cámara | Arrastrar con el botón derecho o con dos dedos | Q, E |
| Acercar | Rueda o pellizco | |
| Cámara de seguimiento / vista aérea | Botón de cámara | C |
| Volver detrás de la pelota | Botón de mira | F |
| Usar poderes | Doble clic (o doble toque) en el casillero; un solo clic explica qué hace | 1, 2, 3 |
| Ocultar la interfaz | Botón del ojo | H |
| Tabla de puntajes | Copa de la tarjeta | T |

## Menú

El menú se sortea cada vez que se abre: cancha, hoyo, pelotas, poderes, hora del día y movimiento de la cámara. Mientras los bots juegan de fondo pasan cosas al azar (globos, un ovni, una avioneta, tormentas, nieve, fuegos artificiales y varias más) sin repetirse hasta que salieron todas. Arrastrar gira la cámara y muchas cosas se pueden tocar. Hay 12 secretos; cuando aparece el primero se suma un botón con la lista y las pistas. Con "reducir movimiento" activado en el sistema, el menú queda tranquilo.

## Reglas

- Gana quien suma menos golpes. No hay máximo de golpes por hoyo.
- Caer al vacío suma 1 golpe y la pelota vuelve a donde estaba.
- Hay un reloj por jugador en cada hoyo (60 s más 20 s por cada golpe del par). Si se agota sin embocar, se anotan los golpes que llevaba más 2, y nunca menos que el par más 3.
- Los cubos `?` dan un poder al azar. Se llevan hasta 3; con el inventario lleno, el poder se pierde.
- La fuerza se lee en las puntas blancas de la mira: de 0 a 10, una por cada décima. Con menos de una punta no hay tiro.
- La mira va y viene de lado a lado con un vaivén suave: el tirador dorado marca el centro y las puntas se balancean a los costados. La pelota sale para donde estén las puntas al soltar. Con Chip Shot la mira dibuja el arco por el aire y dónde cae.
- En una rampa la pelota nunca se queda quieta. Los saltadores no tienen dirección propia: la pelota sigue para donde venía.
- Los bumpers de la cancha son fijos. Los que pone un jugador tienen 3 vidas, a la vista en tres luces y un contador.
- Los poderes se usan con la pelota quieta. Después de embocar se pueden seguir usando los grupales, el dirigido y los de entorno, mientras el resto juega.
- Los que piden un lugar, una dirección o un rival (Teleport, Bumper Spawn, Black Hole Bumper, Tornado, Wind y Steal Power Up) muestran una vista previa en la cancha y se pueden cancelar sin gastarlos. Valen en cualquier parte de la cancha, también pegados al hoyo, encima o en la salida; contra una pared o fuera del borde se acomodan solos en el lugar más cercano.
- Si un bumper cae encima de una pelota quieta, la corre sin sumar golpes.

Los 23 poderes siguen la lista de https://puttparty.fandom.com/wiki/Power-Up: 7 personales, 1 dirigido, 9 grupales y 6 de entorno. El resto (canchas, personajes, iconos, música y sonidos) es propio. El proyecto no tiene relación con Discord.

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

`npm test` juega cada hoyo con bots (también en espejo) y con cientos de tiros al azar para buscar pelotas trabadas o que atraviesen paredes, corre partidas completas y revisa reglas puntuales: rampas, saltadores y poderes (`pruebas/reglas.ts`).

| Archivo | Qué hace |
| --- | --- |
| `src/canchas.ts`, `src/trazo.ts` | Los 36 hoyos y el lápiz con que se dibujan |
| `src/mundo.ts` | Convierte los datos en geometría física, terreno y mapa de caminos |
| `src/fisica.ts` | Motor propio a 240 pasos por segundo: rodadura con giro, rampas, saltos, rebotes, viento, aspas, portales |
| `src/bot.ts`, `src/bot.worker.ts` | Bots que prueban tiros con la física real, en un Web Worker |
| `src/partida.ts` | Reglas, turnos, puntaje y poderes, sin gráficos |
| `src/poderes.ts`, `src/iconos.ts` | Los 23 poderes y todos los iconos |
| `src/menu.ts` | El director del menú: sorteo, cámara, frases y secretos |
| `src/escena/logo.ts` | El nombre en 3D, hecho con las mismas torres de la cancha |
| `src/escena/fenomenos.ts` | Lo que pasa en el cielo del menú |
| `src/escena/campo.ts` | Los 6 hoyos de una cancha en una sola escena, con mecanismos instanciados |
| `src/escena/materiales.ts` | Texturas por shader: bloques, moco, hielo, niebla y hoyuelos |
| `src/escena/efectos.ts` | Mira 3D, estela, partículas, viento, tornado, vidas de los bumpers |
| `src/escena/podio.ts` | La ceremonia final |
| `src/red.ts` | Salas en línea con PeerJS (WebRTC) |

## Publicación

El sitio publicado vive en la carpeta `golfazo/` de la raíz del repositorio y sale de `npm run publicar`. El workflow `.github/workflows/deploy.yml` vuelve a compilar y publicar el sitio completo en cada push a `main`.

El juego antes se llamaba Golpe Maestro 3D. La carpeta `golpe-maestro-3d/` solo redirige a la dirección nueva, para que los enlaces viejos sigan andando.

## En línea

Las salas usan el servidor público de PeerJS solo para que los navegadores se encuentren; después se conectan directamente entre sí. Quien crea la sala tiene que dejar el juego abierto. En redes muy restringidas (algunas empresas o escuelas) la conexión directa puede fallar. Para usar un servidor propio, se agrega `?broker=host:puerto` a la dirección.
