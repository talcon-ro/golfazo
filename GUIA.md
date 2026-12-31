# ¿Dónde está cada cosa?

Guía para encontrar y cambiar algo a mano, sin conocer el código. Qué es el juego y cómo se juega está en el [README](README.md).

## Antes de tocar

```bash
npm install
```

```bash
npm run dev
```

El segundo comando abre el juego en tu compu y muestra cada cambio al guardar. Hace falta [Node](https://nodejs.org) 22 o más nuevo.

## Quiero cambiar…

### Números y reglas

| Qué                                                           | Dónde                            |
| ------------------------------------------------------------- | -------------------------------- |
| Fuerza del tiro, roce, rebotes, fuerza del viento             | `src/configuracion/fisica.ts`    |
| Tamaño de la pelota, del hoyo, de las paredes y los bumpers   | `src/configuracion/medidas.ts`   |
| Segundos por hoyo, golpes de castigo, cuánto dura cada poder  | `src/configuracion/reglas.ts`    |
| Nombre, texto e ícono de un poder                             | `src/configuracion/poderes.ts`   |
| Qué hace un poder al usarlo                                   | `src/partida/poderes.ts`         |
| Lo que corre a una pelota quieta: aspas, tornados, viento     | `src/partida/empujones.ts`       |
| El roce entre dos pelotas, para que no se encimen             | `src/partida/roces.ts`           |
| Por dónde se puede correr a una quieta sin perjudicarla       | `src/fisica/caminoFirme.ts`      |
| Cuánto se balancea la mira                                    | `src/partida/mira.ts`            |
| Puntería de los bots                                          | `ERROR` en `src/bots/planear.ts` |
| Cada cuánto toca una pelota de otro deporte                   | `src/escena/pelotas/sorteo.ts`   |
| Los puestos y los nombres de los golpes                       | `src/partida/resultados.ts`      |
| Las medallas del podio: cuáles hay y a quién le toca cada una | `src/partida/medallas.ts`        |
| Lo que se cuenta de cada jugador para darle su medalla        | `src/partida/cuentas.ts`         |
| Qué canchas salen en un torneo                                | `src/partida/torneo.ts`          |
| Los hoyos especiales: cuáles hay y cada cuánto tocan          | `src/partida/especiales.ts`      |
| Dónde caen las cajas `?` en cada partida                      | `src/mapas/repartirCajas.ts`     |

### Último Hoyo, el modo aparte

Tiene sus propias reglas y no toca las del golf: se puede cambiar todo esto sin miedo a romper lo demás.

| Qué                                                               | Dónde                                                                               |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Corazones, guardianes, escudos, bochitas y cuánto dura            | `src/configuracion/ultimoHoyo.ts`                                                   |
| Los personajes y sus tres habilidades                             | `src/configuracion/personajes.ts`                                                   |
| Qué se vende en la tiendita y a cuánto                            | `src/configuracion/objetos.ts`                                                      |
| Las reglas: una parte por archivo                                 | `src/ultimoHoyo/`                                                                   |
| La arena                                                          | `src/canchas/arenas.ts`                                                             |
| Lo que se ve: guardianes, escudos y disfraces; ventanas y botones | `src/escena/ultimoHoyo/`, `src/interfaz/ultimoHoyo/` y `src/estilos/ultimoHoyo.css` |
| Qué pasa en pantalla con cada cosa                                | `src/juego/ultimoHoyo/`                                                             |

Después de cambiar un número, `npm run equilibrio` hace jugar cientos de partidas entre bots y dice cuánto gana cada personaje, cada objeto y cada esquina, y cuánto duran. También prueba un número sin guardarlo: `npm run equilibrio -- 400 2 GUARDIAN.VIDA=60`.

### Canchas

| Qué                                       | Dónde                                                                     |
| ----------------------------------------- | ------------------------------------------------------------------------- |
| Los hoyos de una cancha                   | `src/canchas/`: un archivo por cancha, por ejemplo `src/canchas/plaza.ts` |
| El nombre, la frase y el orden en el menú | `src/canchas/indice.ts`                                                   |
| Los colores mientras se juega             | `src/configuracion/colores/canchas.ts`                                    |
| El nivel de gráficos: qué lleva cada uno  | `src/configuracion/niveles.ts`                                            |
| Los estilos: normal, menos y nada cuqui   | `src/configuracion/estilos.ts` y `src/estilos/menosCuqui.css`             |
| La foto de la tarjeta                     | `public/canchas/`: se llama igual que el `id` de la cancha                |
| Qué significa cada número de un hoyo      | `src/canchas/tipos.ts`                                                    |

### Textos

| Qué                                               | Dónde                           |
| ------------------------------------------------- | ------------------------------- |
| Las frases que pasan debajo del nombre            | `src/menu/frases.ts`            |
| Los botones del menú                              | `src/juego/pantallas/inicio.ts` |
| La ayuda                                          | `src/interfaz/ayuda.ts`         |
| Los secretos y sus pistas                         | `src/menu/secretos.ts`          |
| Los nombres de los bots                           | `src/interfaz/armado/nicks.ts`  |
| El título y la descripción al compartir el enlace | `index.html`                    |

### Aspecto

| Qué                                                                                          | Dónde                                                       |
| -------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Cuánto brillan las cosas, cuánto resalta la pelota sobre el piso y los retoques de la imagen | `src/configuracion/graficos.ts`                             |
| Colores que puede elegir cada jugador                                                        | `src/configuracion/colores/jugadores.ts`                    |
| El menú                                                                                      | `src/estilos/portada/`                                      |
| Lo que se ve encima de la partida                                                            | `src/estilos/hud/` y `src/interfaz/hud/`                    |
| Las ventanas (ajustes, ayuda, jugadores, votación)                                           | `src/estilos/ventanas/`                                     |
| La tabla final                                                                               | `src/estilos/final/`                                        |
| Los íconos                                                                                   | `src/interfaz/iconos.ts`                                    |
| El nombre en 3D                                                                              | `src/escena/logo/`                                          |
| Las pelotas de otros deportes                                                                | `src/escena/pelotas/deportes.ts`                            |
| Los personajes del fondo                                                                     | `src/escena/personajes/`                                    |
| Los vecinos animales de Barrio Rosquilla                                                     | `src/escena/personajes/vecinos.ts`                          |
| Los espíritus de Colina Sakura: el farol y el paraguas                                       | `src/escena/personajes/espiritus.ts`                        |
| El valle de Colina Sakura, con su tren y sus luciérnagas                                     | `src/escena/anime/`                                         |
| Los títulos de episodio de Colina Sakura                                                     | `src/interfaz/episodio.ts` y `src/estilos/hud/episodio.css` |
| Casas, árboles, muebles y demás adornos                                                      | `src/escena/adornos/`                                       |
| El pueblo que se ve abajo de Barrio Rosquilla, y su horizonte                                | `src/escena/barrio/`                                        |
| Globos, ovni, avioneta y las otras sorpresas                                                 | `src/escena/sorpresas/`                                     |
| Los papelitos al embocar                                                                     | `src/escena/festejo.ts`                                     |
| El podio                                                                                     | `src/escena/podio/`                                         |

### Sonido

| Qué                           | Dónde                             |
| ----------------------------- | --------------------------------- |
| Los efectos                   | `src/sonido/efectos.ts`           |
| La música de cada cancha      | `src/sonido/musica/partituras.ts` |
| Los instrumentos de la música | `src/sonido/musica/voces.ts`      |
| Pájaros, chicharras, grillos  | `src/sonido/ambiente/`            |
| La fanfarria del final        | `src/sonido/fanfarria.ts`         |

### Creador de mapas

| Qué                                   | Dónde                                         |
| ------------------------------------- | --------------------------------------------- |
| Las piezas que ofrece                 | `src/editor/paleta.ts`                        |
| Qué se puede cambiar de cada pieza    | `src/editor/hojas/propiedades/`               |
| Los paneles                           | `src/editor/hojas/`                           |
| La barra de lo elegido                | `src/editor/barraDeLoElegido.ts`              |
| La mano que muestra cómo se usa       | `src/editor/mano/`                            |
| Los gestos con el mouse y con el dedo | `src/editor/gestos/`                          |
| Los atajos del teclado                | `src/editor/teclado.ts`                       |
| El archivo `.golfazo` y los avisos    | `src/mapas/archivo.ts`, `src/mapas/avisos.ts` |

## Cuatro ejemplos

**Que el viento empuje más.** En `src/configuracion/fisica.ts`, subí `SOPLO`:

```ts
SOPLO: 1.35, // probá con 1.6
```

**Más tiempo por hoyo.** En `src/configuracion/reglas.ts`, son 60 segundos más 20 por cada golpe del par:

```ts
export const relojHoyo = (par: number) => 60 + par * 20;
```

**Otra frase en el menú.** En `src/menu/frases.ts`, agregá un renglón a la lista `FRASES`, entre comillas y con una coma al final.

**Mover un bumper.** Cada hoyo tiene su lista, en su archivo de `src/canchas/`. El primer número es a la derecha o a la izquierda y el segundo, qué tan lejos de la salida:

```ts
bumpers: [
  [-1.4, 16.9],
  [3.6, 15]
];
```

Todos los hoyos se pueden embocar de un solo tiro sin poderes, y las pruebas repiten ese tiro. Si cambiás un hoyo o la física, puede que ya no entre. Este comando busca uno nuevo, con el `id` de la cancha y el número de hoyo:

```bash
npm run unos -- plaza 1
```

## Cómo está armado

La física, las reglas y los bots no saben nada del dibujo ni de los botones. Por eso se puede cambiar cómo se ve el juego sin romper cómo se juega, y las pruebas corren sin abrir el navegador.

| Carpeta              | Qué tiene                                                                 |
| -------------------- | ------------------------------------------------------------------------- |
| `src/configuracion/` | Los números, los poderes y los colores. Es lo que más se toca             |
| `src/comun/`         | Azar, cuentas y memoria del navegador, para todos                         |
| `src/canchas/`       | Los hoyos. Solo datos                                                     |
| `src/mapas/`         | Los mapas del creador: guardarlos, revisarlos y convertirlos en cancha    |
| `src/mundo/`         | Convierte los datos de un hoyo en pisos, paredes y caminos                |
| `src/fisica/`        | Cómo se mueve la pelota                                                   |
| `src/partida/`       | Las reglas: turnos, golpes y poderes. No dibuja nada, solo avisa qué pasó |
| `src/ultimoHoyo/`    | Las reglas de Último Hoyo, el modo aparte                                 |
| `src/bots/`          | Cómo elige su tiro un bot                                                 |
| `src/red/`           | La conexión entre jugadores en línea                                      |
| `src/escena/`        | Todo lo que se ve en 3D                                                   |
| `src/sonido/`        | Efectos, música y ambiente                                                |
| `src/interfaz/`      | Botones, ventanas, tablas e íconos                                        |
| `src/estilos/`       | Los colores y tamaños de esos botones y ventanas                          |
| `src/menu/`          | Lo que pasa en el menú                                                    |
| `src/editor/`        | El creador de mapas                                                       |
| `src/juego/`         | Une todo lo anterior: escucha al jugador, mueve la partida y la dibuja    |
| `src/main.ts`        | Por donde arranca                                                         |
| `pruebas/`           | Lo que revisa que nada se haya roto: un archivo por tema                  |
| `herramientas/`      | Programas de ayuda: publicar, buscar hoyos en uno, planos y fotos         |

## Cómo leer el código

Todo está en castellano: los nombres dicen qué guarda cada cosa o qué hace cada función, y cada archivo empieza contando para qué está. Un buen recorrido para entender el juego es:

1. `src/canchas/plaza.ts`: un hoyo escrito con pocas palabras.
2. `src/mundo/compilar.ts`: cómo esos datos se convierten en pisos, paredes y caminos.
3. `src/fisica/paso.ts`: un pasito de la pelota. Se repite 240 veces por segundo.
4. `src/partida/partida.ts`: de quién es el turno y cuándo termina un hoyo.
5. `src/juego/cuadro/`: lo que pasa en cada cuadro que se dibuja.

### Lugares y medidas

Las distancias van en metros y los tiempos, en segundos. Los ángulos van en grados en los hoyos y en las piezas del creador, y en radianes en la física y el dibujo. Hay dos maneras de decir dónde está algo:

| Dónde                              | Cómo                                                                                                        |
| ---------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| En los hoyos y en el creador       | `x` a la derecha, `v` hacia adelante y `h` la altura. La salida suele estar cerca del (0, 0)                |
| En el mundo, la física y el dibujo | `x` a la derecha, `y` para arriba y `z` hacia atrás. Es la de Three.js: `z` es `v` con el signo dado vuelta |

### Letras sueltas

Se usan solo donde se repiten mucho, y siempre quieren decir lo mismo:

| Letra              | Qué es                                                                                          |
| ------------------ | ----------------------------------------------------------------------------------------------- |
| `i`, `j`, `k`      | El número de orden en una lista                                                                 |
| `t`, `dt`          | Un tiempo, y los segundos que pasaron desde el cuadro anterior                                  |
| `a`, `b`           | Las dos cosas que se comparan, o las dos puntas de un tramo                                     |
| `dx`, `dz`         | Lo que hay de una cosa a otra, o hacia dónde apunta algo                                        |
| `l`, `s`           | Un lugar visto desde una pieza o desde el lápiz: a la derecha y hacia adelante                  |
| `p`, `v`, `w`, `r` | En la física: lugar, velocidad, giro y radio de la pelota. Están todas en `src/fisica/tipos.ts` |
| `ed`               | El creador de mapas que está abierto                                                            |

Los datos que se guardan o viajan en línea también tienen nombres cortos, para ocupar menos: los de una pieza están en `src/mapas/tipos.ts`, los de un hoyo en `src/canchas/tipos.ts` y los que viajan en línea en `src/partida/tipos.ts`. Esos no se pueden cambiar: los mapas ya guardados y quien tenga la versión anterior abierta dejarían de entenderlos.

### Costumbres

- Cada función hace una sola cosa y cabe en la pantalla. Lo que se repite va en `src/comun/`, `src/mundo/geometria.ts` o el archivo `comun.ts` de su carpeta.
- Los comentarios cuentan lo que el código no dice: el porqué, la unidad de medida o un caso raro.
- Los números que se puedan querer cambiar van en `src/configuracion/`, no perdidos en el medio.
- `src/fisica/` se ejecuta miles de veces por segundo: ahí no se arman listas ni objetos nuevos en cada paso.

## Antes de publicar

1. Ordená el código y revisalo:

   ```bash
   npm run formato
   ```

   ```bash
   npm run revisar
   ```

2. Corré las pruebas. Se puede pedir solo una parte, como `npm test -- reglas` o `npm test -- plaza`:

   ```bash
   npm test
   ```

3. Subí la versión, que es la que se ve en una esquina del menú, y compilá:

   ```bash
   npm version patch --no-git-tag-version
   ```

   ```bash
   npm run publicar
   ```

4. Guardá los cambios en la rama `main`. GitHub repite todos los controles y, si algo falla o la versión es la misma de antes, no publica: queda en línea la anterior.
