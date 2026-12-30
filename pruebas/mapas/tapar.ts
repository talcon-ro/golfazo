/* En el creador nada tapa un hoyo ni se corre solo: lo que ya estaba vuelve a su lugar, y lo que aparece sin que nadie
   elija dónde busca un lugar libre */

import { aDatos } from '../../src/mapas/aDatos';
import { avisos } from '../../src/mapas/avisos';
import { DEF } from '../../src/mapas/piezas';
import { despejar, foto, tapan, tapones } from '../../src/mapas/tapar';
import type { HoyoMapa, Pieza, Tipo } from '../../src/mapas/tipos';
import { compilar } from '../../src/mundo/compilar';
import { suelo } from '../../src/mundo/suelo';
import { comprobar, sinProblemas } from '../comun/comprobar';
import '../comun/azar';

const TIPOS: Tipo[] = [
  'bumper',
  'negro',
  'tornado',
  'salto',
  'portal',
  'aspa',
  'muro',
  'caja',
  'movil',
  'adorno'
];
/** Lo más lejos que se puede ir una pieza que busca lugar */
const LEJOS = 7;

const problemas: string[] = [];
const seFueA = new Map<string, number>();
let sueltas = 0;
let volvieron = 0;
let buscaronLugar = 0;
let laMasLenta = 0;

/** Un hoyo con su camino, la salida y la copa */
const hoyoCon = (camino: Partial<Pieza>, salida: number, copa: { x?: number; v: number }): HoyoMapa => ({
  nombre: '',
  par: 0,
  piezas: [
    { i: 1, t: 'recto', x: 0, v: 0, h: 0, g: 0, ...camino },
    { i: 2, t: 'salida', x: 0, v: salida, h: 0, g: 0 },
    { i: 3, t: 'hoyo', x: 0, h: 0, g: 0, ...copa }
  ]
});
/** Una pieza de ese tipo encima de (x, v) o pegada, cada vez en otra posición */
function piezaEncima(t: Tipo, k: number, { x, v }: { x: number; v: number }): Pieza {
  const angulo = k * 2.4;
  const distancia = (k % 6) * 0.35;
  return {
    ...DEF[t],
    ...(t === 'adorno' ? { r: 1 } : {}),
    ...(t === 'movil' ? { rx: k % 2 } : {}),
    i: 90 + k,
    t,
    x: x + Math.cos(angulo) * distancia,
    v: v + Math.sin(angulo) * distancia,
    h: 0,
    g: k * 37
  };
}

/** Hace un cambio en el hoyo (mover cambia o agrega una pieza y la devuelve), deja que el creador despeje y revisa cómo quedó */
function soltar(hoyo: HoyoMapa, nombre: string, mover: () => Pieza) {
  const fotoDeAntes = foto(hoyo.piezas);
  const { i } = mover();
  const recienPuesta = { ...hoyo.piezas.find(p => p.i === i)! };
  const tapaba = tapones(hoyo, fotoDeAntes).some(p => p.i === i);
  const empieza = performance.now();
  despejar(hoyo, fotoDeAntes);
  laMasLenta = Math.max(laMasLenta, performance.now() - empieza);
  sueltas++;
  const pieza = hoyo.piezas.find(p => p.i === i);
  if (!pieza) {
    problemas.push(`${nombre} desapareció`);
    return;
  }

  const estabaAntes = fotoDeAntes.get(i);
  const texto = JSON.stringify(pieza);
  if (!tapaba && texto !== JSON.stringify(recienPuesta)) {
    problemas.push(`${nombre} se corrió sin tapar nada`);
  }

  if (tapaba && estabaAntes) {
    volvieron++;
    if (texto !== estabaAntes) {
      problemas.push(`${nombre} no volvió a su lugar`);
    }
  }

  if (tapaba && !estabaAntes) {
    buscaronLugar++;
    const metros = Math.hypot(pieza.x - recienPuesta.x, pieza.v - recienPuesta.v);
    seFueA.set(nombre, Math.max(seFueA.get(nombre) ?? 0, metros));
    if (metros > LEJOS) {
      problemas.push(`${nombre} se fue a ${metros.toFixed(1)}`);
    }
  }

  if (!estabaAntes && tapan(hoyo).some(par => par.p === pieza || par.h === pieza)) {
    problemas.push(`${nombre} queda tapando`);
  }

  const mundo = compilar(aDatos(hoyo, true), true);
  if (pieza.t !== 'hoyo' && Number.isNaN(suelo(mundo, pieza.x, -pieza.v))) {
    problemas.push(`${nombre} quedó en el aire`);
  }
}

/** Una pieza nueva puesta encima del hoyo, en caminos rectos angostos, anchos y redondos */
function piezasNuevas() {
  const CAMINOS: Partial<Pieza>[] = [
    { t: 'disco', r: 6 },
    { la: 14, an: 4.4 },
    { la: 14, an: 7 }
  ];
  for (const t of TIPOS) {
    for (let k = 0; k < 36; k++) {
      const copa = { x: 0, v: k % 2 ? 1.5 : 0 };
      const hoyo = hoyoCon({ ...CAMINOS[k % 3], g: (k % 4) * 20 }, -3, copa);
      soltar(hoyo, t, () => {
        const nueva = piezaEncima(t, k, copa);
        hoyo.piezas.push(nueva);
        return nueva;
      });
    }
  }
}
/** Al revés: se arrastra el hoyo hasta abajo de una pieza que ya estaba. Un tornado no cuenta: se mueve */
function elHoyoAbajo() {
  for (const t of TIPOS.filter(tipo => tipo !== 'tornado')) {
    for (let k = 0; k < 12; k++) {
      const hoyo = hoyoCon({ la: 20, an: 7 }, -8, { v: 7 });
      const pieza = piezaEncima(t, k, { x: 0, v: -1 });
      hoyo.piezas.push(pieza);
      soltar(hoyo, 'hoyo', () => Object.assign(hoyo.piezas[2], { x: pieza.x, v: pieza.v }));
    }
  }
}
/** De a varios bumpers alrededor: el último no puede cerrar la única entrada que queda */
function rodearDeBumpers() {
  for (let k = 0; k < 20; k++) {
    const hoyo = hoyoCon({ la: 20, an: 9 }, -8, { v: 2 });
    for (let j = 0; j < 9; j++) {
      soltar(hoyo, 'rodeo', () => {
        const angulo = ((j + k * 0.13) * Math.PI) / 3.5;
        const x = Math.cos(angulo) * 1.55;
        const v = 2 + Math.sin(angulo) * 1.55;
        const bumper: Pieza = { i: 10 + j, t: 'bumper', x, v, h: 0, g: 0 };
        hoyo.piezas.push(bumper);
        return bumper;
      });
    }

    if (tapan(hoyo).length) {
      problemas.push(`rodeo ${k} cerrado`);
    }
  }
}

piezasNuevas();
elHoyoAbajo();
rodearDeBumpers();
const distancias = [...seFueA].map(([nombre, metros]) => `${nombre} ${metros.toFixed(1)}`).join(', ');
sinProblemas(
  problemas,
  `nada tapa un hoyo: ${sueltas} piezas soltadas encima o pegadas, ${volvieron} volvieron a donde estaban y ${buscaronLugar} recién creadas buscaron lugar (${distancias}), ${laMasLenta.toFixed(0)} ms la peor`
);

/** Un mapa guardado antes de esta regla puede tener algo pegado al hoyo */
function unMapaViejo() {
  const hoyo = hoyoCon({ la: 14 }, -5, { v: 3 });
  const bumper: Pieza = { i: 4, t: 'bumper', x: 0.9, v: 3, h: 0, g: 0 };
  hoyo.piezas.push(bumper);
  const fotoDeAntes = foto(hoyo.piezas);
  bumper.c = 2;
  const nadaSeCorrio = !despejar(hoyo, fotoDeAntes) && hoyo.piezas[3].x === 0.9;
  comprobar(
    nadaSeCorrio && avisos(hoyo).some(aviso => aviso.id === 'estrecho'),
    'un mapa viejo con algo pegado al hoyo no se toca solo: avisa y ofrece correrlo'
  );
}
unMapaViejo();
