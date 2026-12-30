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

| Qué                                                          | Dónde                            |
| ------------------------------------------------------------ | -------------------------------- |
| Fuerza del tiro, roce, rebotes, fuerza del viento            | `src/configuracion/fisica.ts`    |
| Tamaño de la pelota, del hoyo, de las paredes y los bumpers  | `src/configuracion/medidas.ts`   |
| Segundos por hoyo, golpes de castigo, cuánto dura cada poder | `src/configuracion/reglas.ts`    |
| Nombre, texto e ícono de un poder                            | `src/configuracion/poderes.ts`   |
| Qué hace un poder al usarlo                                  | `src/partida/poderes.ts`         |
| Cuánto se balancea la mira                                   | `src/partida/mira.ts`            |
| Puntería de los bots                                         | `ERROR` en `src/bots/planear.ts` |
| Cada cuánto toca una pelota de otro deporte                  | `src/escena/pelotas/sorteo.ts`   |
| Los puestos, los premios y los nombres de los golpes         | `src/partida/resultados.ts`      |
| Qué canchas salen en un torneo                               | `src/partida/torneo.ts`          |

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

| Qué                                                                                          | Dónde                                    |
| -------------------------------------------------------------------------------------------- | ---------------------------------------- |
| Cuánto brillan las cosas, cuánto resalta la pelota sobre el piso y los retoques de la imagen | `src/configuracion/graficos.ts`          |
| Colores que puede elegir cada jugador                                                        | `src/configuracion/colores/jugadores.ts` |
| El menú                                                                                      | `src/estilos/portada/`                   |
| Lo que se ve encima de la partida                                                            | `src/estilos/hud/` y `src/interfaz/hud/` |
| Las ventanas (ajustes, ayuda, jugadores, votación)                                           | `src/estilos/ventanas/`                  |
| La tabla final                                                                               | `src/estilos/final/`                     |
| Los íconos                                                                                   | `src/interfaz/iconos.ts`                 |
| El nombre en 3D                                                                              | `src/escena/logo/`                       |
| Las pelotas de otros deportes                                                                | `src/escena/pelotas/deportes.ts`         |
| Los personajes del fondo                                                                     | `src/escena/personajes/`                 |
| Los vecinos animales de Barrio Rosquilla                                                     | `src/escena/personajes/vecinos.ts`       |
| Casas, árboles, muebles y demás adornos                                                      | `src/escena/adornos/`                    |
| El pueblo que se ve abajo de Barrio Rosquilla, y su horizonte                                | `src/escena/barrio/`                     |
| Globos, ovni, avioneta y las otras sorpresas                                                 | `src/escena/sorpresas/`                  |
| El podio                                                                                     | `src/escena/podio/`                      |

### Sonido

| Qué                          | Dónde                             |
| ---------------------------- | --------------------------------- |
| Los efectos                  | `src/sonido/efectos.ts`           |
| La música de cada cancha     | `src/sonido/musica/partituras.ts` |
| Pájaros, chicharras, grillos | `src/sonido/ambiente/`            |
| La fanfarria del final       | `src/sonido/fanfarria.ts`         |

### Creador de mapas

| Qué                                   | Dónde                                         |
| ------------------------------------- | --------------------------------------------- |
| Las piezas que ofrece                 | `src/editor/paleta.ts`                        |
| Qué se puede cambiar de cada pieza    | `src/editor/hojas/propiedades/`               |
| Los paneles                           | `src/editor/hojas/`                           |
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

| Carpeta              | Qué tiene                                                                     |
| -------------------- | ----------------------------------------------------------------------------- |
| `src/configuracion/` | Los números, los poderes y los colores. Es lo que más se toca                 |
| `src/comun/`         | Azar, cuentas y memoria del navegador, para todos                             |
| `src/canchas/`       | Los hoyos. Solo datos                                                         |
| `src/mapas/`         | Los mapas del creador: guardarlos, revisarlos y convertirlos en cancha        |
| `src/mundo/`         | Convierte los datos de un hoyo en pisos, paredes y caminos                    |
| `src/fisica/`        | Cómo se mueve la pelota                                                       |
| `src/partida/`       | Las reglas: turnos, golpes y poderes. No dibuja nada, solo avisa qué pasó     |
| `src/bots/`          | Cómo elige su tiro un bot                                                     |
| `src/red/`           | La conexión entre jugadores en línea                                          |
| `src/escena/`        | Todo lo que se ve en 3D                                                       |
| `src/sonido/`        | Efectos, música y ambiente                                                    |
| `src/interfaz/`      | Botones, ventanas, tablas e íconos                                            |
| `src/estilos/`       | Los colores y tamaños de esos botones y ventanas                              |
| `src/menu/`          | Lo que pasa en el menú                                                        |
| `src/editor/`        | El creador de mapas                                                           |
| `src/juego/`         | Une todo lo anterior: escucha al jugador, mueve la partida y la dibuja        |
| `src/main.ts`        | Por donde arranca                                                             |
| `pruebas/`           | Lo que revisa que nada se haya roto                                           |
| `herramientas/`      | Programas de ayuda: publicar, buscar hoyos en uno, sacar fotos de las canchas |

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
