/* Los mapas del creador se guardan y se abren sin perder nada: los hoyos del juego pasan enteros por el formato, y un
   mapa con todas las piezas y todos los adornos vuelve idéntico */

import { ADORNOS } from '../../src/escena/adornos/adornos';
import { aDatos } from '../../src/mapas/aDatos';
import { escribir, leer } from '../../src/mapas/archivo';
import { avisos } from '../../src/mapas/avisos';
import { conectar } from '../../src/mapas/conectar';
import { deDatos } from '../../src/mapas/deDatos';
import { mapaNuevo } from '../../src/mapas/nuevo';
import { DEF } from '../../src/mapas/piezas';
import type { HoyoMapa, Mapa, Pieza, Tipo } from '../../src/mapas/tipos';
import { compilar } from '../../src/mundo/compilar';
import { distNav } from '../../src/mundo/navegar';
import type { Mundo } from '../../src/mundo/tipos';
import { comprobar, sinProblemas } from '../comun/comprobar';
import { HOYOS } from '../comun/hoyos';
import '../comun/azar';

const guardarYAbrir = (mapa: Mapa) => leer(escribir(mapa));

/** El mismo objeto con las claves en orden alfabético y sin las vacías: así se comparan dos por lo que dicen */
function ordenado(valor: unknown): unknown {
  if (Array.isArray(valor)) {
    return valor.map(ordenado);
  }

  if (valor && typeof valor === 'object') {
    return Object.fromEntries(
      Object.entries(valor)
        .filter(([, dato]) => dato !== undefined)
        .sort(([a], [b]) => (a < b ? -1 : 1))
        .map(([clave, dato]) => [clave, ordenado(dato)])
    );
  }

  return valor;
}
const sonIguales = (a: unknown, b: unknown) => JSON.stringify(ordenado(a)) === JSON.stringify(ordenado(b));

/* ---------- los hoyos del juego ---------- */

function areaDelPiso({ piso }: Mundo): number {
  let area = 0;
  for (let i = 0; i < piso.length; i += 9) {
    const [ax, , az, bx, , bz, cx, , cz] = piso.slice(i, i + 9);
    area += Math.abs((bx - ax) * (cz - az) - (cx - ax) * (bz - az)) / 2;
  }

  return area;
}
/** Metros de borde con pared, o sin pared */
const metrosDeBorde = ({ costados }: Mundo, conPared: boolean) =>
  costados
    .filter(({ pared }) => pared === conPared)
    .reduce((suma, { a, b }) => suma + Math.hypot(a.x - b.x, a.z - b.z), 0);
const deLaSalidaAlHoyo = ({ nav, salida }: Mundo) => distNav(nav, salida.x, salida.z);

/** Lo que se compara entre el hoyo escrito a mano y el que vuelve del formato, y cuánto se tolera de diferencia */
const MEDIDAS_DEL_HOYO: [nombre: string, medir: (mundo: Mundo) => number, tolera: number][] = [
  ['área', areaDelPiso, 0.2],
  ['paredes', mundo => metrosDeBorde(mundo, true), 2],
  ['bordes abiertos', mundo => metrosDeBorde(mundo, false), 2],
  ['camino', deLaSalidaAlHoyo, 0.8],
  ['cajas', mundo => mundo.cajas.length, 0],
  ['portales', mundo => mundo.portales.length, 0],
  ['bordes portal', mundo => mundo.pasos.length, 0],
  ['altura', mundo => mundo.salida.y, 0.01]
];

/** El mismo hoyo sin nada escrito a mano: los huecos, los saltadores y el par tienen que salir solos */
const sinAyudas = (hoyo: HoyoMapa): HoyoMapa => ({
  ...hoyo,
  par: 0,
  piezas: hoyo.piezas.map(pieza => (pieza.t === 'salto' ? { ...pieza, dx: undefined, dv: undefined } : pieza))
});

function losHoyosDelJuego() {
  const cambiaron: string[] = [];
  const sinCamino: string[] = [];
  const parLejano: string[] = [];
  const diferencias: number[] = [];
  const tiempos: number[] = [];
  for (const { nombre, mundo } of HOYOS) {
    const { datos } = mundo;
    const mapa: Mapa = { ...mapaNuevo('x'), hoyos: [deDatos(datos)] };
    const [hoyo] = guardarYAbrir(mapa).hoyos;
    if (!sonIguales(hoyo, mapa.hoyos[0])) {
      cambiaron.push(`${nombre}: el archivo cambió algo`);
    }

    const deVuelta = compilar({ ...aDatos(hoyo), enlaces: datos.enlaces }, true);
    for (const [que, medir, tolera] of MEDIDAS_DEL_HOYO) {
      const [antes, ahora] = [medir(mundo), medir(deVuelta)];
      if (!(Math.abs(antes - ahora) <= tolera)) {
        cambiaron.push(`${nombre}: ${que} ${antes.toFixed(2)} → ${ahora.toFixed(2)}`);
      }
    }

    const empieza = performance.now();
    const solo = sinAyudas(hoyo);
    const datosSolos = aDatos(solo);
    const conSaltos = conectar(datosSolos, solo);
    tiempos.push(performance.now() - empieza);
    if (!(deLaSalidaAlHoyo(conSaltos) < Infinity)) {
      sinCamino.push(nombre);
    }

    const diferencia = Math.abs(datosSolos.par - datos.par);
    diferencias.push(diferencia);
    if (diferencia > 2) {
      parLejano.push(`${nombre} (${datosSolos.par} contra ${datos.par})`);
    }
  }

  const media = tiempos.reduce((suma, ms) => suma + ms, 0) / tiempos.length;
  sinProblemas(cambiaron, `${HOYOS.length} hoyos del juego pasan por el formato de mapa y quedan iguales`);
  sinProblemas(
    sinCamino,
    `en los ${HOYOS.length} se encuentra solo el camino de la salida al hoyo, con sus saltos. Media ${media.toFixed(0)} ms, peor ${Math.max(...tiempos).toFixed(0)}`
  );
  // el par automático solo mira el largo; los hoyos del juego además cuentan obstáculos, así que alcanza con que no se
  // aleje más de dos (salvo Gran salto, donde el largo se hace volando)
  const cuantosA = (distancia: number) => diferencias.filter(d => d === distancia).length;
  comprobar(
    parLejano.length <= 1,
    `par calculado contra el elegido a mano: igual en ${cuantosA(0)}, a uno en ${cuantosA(1)}, a dos en ${cuantosA(2)}${parLejano.length ? `, a más en ${parLejano.join(', ')}` : ''}`
  );
}

/* ---------- un mapa con todo ---------- */

/** Todas las piezas, dadas vuelta y con decimales, y todos los adornos */
function todasLasPiezas(): Pieza[] {
  const deCadaTipo = (Object.keys(DEF) as Tipo[]).map((t, i): Pieza => ({
    i: i + 1,
    t,
    x: (i % 6) * 7.123,
    v: Math.floor(i / 6) * 7.77,
    h: (i % 5) * 0.37,
    g: i * 23.5,
    ...DEF[t],
    col: '#12ab9f',
    cw: '#ff00aa',
    gru: 3,
    fija: true,
    hie: t === 'recto' || undefined,
    fan: t === 'disco' || undefined,
    po: t === 'cubo' ? ['ghost', 'ice'] : undefined,
    ab: t === 'recto' ? ['b', 'i'] : undefined
  }));
  const adornos = Object.keys(ADORNOS).map((q, k): Pieza => ({
    i: 100 + k,
    t: 'adorno',
    q,
    x: k,
    v: -20,
    h: -3,
    g: k * 7,
    s: 1.25,
    c: 2
  }));
  return [...deCadaTipo, ...adornos];
}
function mapaConTodo(): Mapa {
  const mapa = mapaNuevo('Todo junto', 'Prueba');
  return {
    ...mapa,
    lema: 'Con "comillas" y ñandú',
    amb: {
      ...mapa.amb,
      tema: 'neon',
      col: { piso: '#123456', cielo1: '#abcdef' },
      tinta: true,
      estrellas: false,
      hora: 'noche',
      luz: 1.3,
      torres: 0.5,
      gente: 2,
      bicho: false,
      musica: 3,
      sucesos: ['ovni', 'nieve'],
      cada: 22
    },
    hoyos: [
      {
        nombre: 'Uno',
        par: 4,
        piezas: todasLasPiezas(),
        hielo: true,
        moco: true,
        poderes: ['swap'],
        reloj: -1,
        col: { piso: '#00ff00' }
      },
      mapa.hoyos[0]
    ]
  };
}

function elMapaConTodo() {
  const mapa = mapaConTodo();
  const unaVez = guardarYAbrir(mapa);
  const dosVeces = guardarYAbrir(unaVez);
  const kilobytes = escribir(mapa).length / 1024;
  comprobar(
    sonIguales(unaVez, mapa) && sonIguales(dosVeces, mapa),
    `un mapa con las ${Object.keys(DEF).length} piezas y los ${Object.keys(ADORNOS).length} adornos se guarda y se abre idéntico (${kilobytes.toFixed(0)} KB)`
  );

  const [hoyo] = mapa.hoyos;
  const errores: string[] = [];
  try {
    conectar(aDatos(hoyo), hoyo);
    avisos(hoyo);
  } catch (error) {
    errores.push(String(error));
  }

  sinProblemas(errores, 'ese hoyo se arma sin errores');
}

losHoyosDelJuego();
elMapaConTodo();
