# Golpe Maestro 3D

Minigolf 3D para el navegador: 6 canchas de islas flotantes, 36 hoyos, poderes, bots, turnos en el mismo equipo y salas en línea. Todo corre del lado del cliente; los gráficos, la música y los sonidos se generan por código.

**Jugar:** https://talcon-ro.github.io/golpe-maestro-3d/

## Modos

- **Casual:** una cancha de 6 hoyos. Al terminar se vota la próxima y el puntaje arranca de cero.
- **Torneo:** 3, 6 o 9 canchas al azar. El puntaje se suma y los poderes se conservan. Con 9, las tres últimas van en espejo.
- De 1 a 8 jugadores: solitario, contra bots, pasando el turno o en línea.

Con una sola persona (y en línea), todos tiran a la vez. Con dos o más personas en el mismo equipo se juega por turnos.

## Controles

| Acción | Mouse o dedo | Teclado |
| --- | --- | --- |
| Apuntar y tirar | Arrastrar hacia atrás desde la pelota y soltar | Flechas para apuntar; mantener y soltar Espacio |
| Girar la cámara | Arrastrar desde cualquier otro lado | |
| Acercar | Rueda o pellizco | |
| Cámara de seguimiento / vista aérea | Botón de cámara | C |
| Volver detrás de la pelota | Botón de mira | F |
| Usar poderes | Tocar el poder | 1, 2, 3 |

## Reglas

- Gana quien suma menos golpes. Máximo 10 por hoyo.
- Caer al vacío suma 1 golpe y la pelota vuelve a donde estaba.
- Hay un reloj por jugador en cada hoyo (60 s más 20 s por cada golpe del par). Si se agota, se anotan 10.
- Los cubos `?` dan un poder al azar. Se llevan hasta 3; con el inventario lleno, el poder se pierde.
- Los poderes dañinos afectan a todos los rivales, salvo Manotazo, que le saca un poder a quien elijas.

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
npm run build
```

`npm test` juega cada hoyo con bots (también en espejo) y con cientos de tiros al azar para buscar pelotas trabadas o que atraviesen paredes, y después corre partidas completas.

| Archivo | Qué hace |
| --- | --- |
| `src/canchas.ts` | Los 36 hoyos, solo datos |
| `src/mundo.ts` | Convierte los datos en geometría física, terreno y mapa de caminos |
| `src/fisica.ts` | Motor propio a 120 pasos por segundo: rampas, saltos, rebotes, viento, aspas, portales |
| `src/bot.ts`, `src/bot.worker.ts` | Bots que prueban tiros con la física real, en un Web Worker |
| `src/partida.ts` | Reglas, turnos, puntaje y poderes, sin gráficos |
| `src/escena/` | Todo lo que se ve, con Three.js |
| `src/red.ts` | Salas en línea con PeerJS (WebRTC) |

## Publicación

El sitio publicado vive en la carpeta `golpe-maestro-3d/` de la raíz del repositorio y sale de `npm run build`. El workflow `.github/workflows/deploy.yml` vuelve a compilar y publicar el sitio completo en cada push a `main`.

## En línea

Las salas usan el servidor público de PeerJS solo para que los navegadores se encuentren; después se conectan directamente entre sí. Quien crea la sala tiene que dejar el juego abierto. En redes muy restringidas (algunas empresas o escuelas) la conexión directa puede fallar. Para usar un servidor propio, se agrega `?broker=host:puerto` a la dirección.
