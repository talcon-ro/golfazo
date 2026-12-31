/* Lo que se ve y suena con las cajas "?" y los poderes */

import type { V3 } from '../../comun/tipos';
import { colorDe, PODERES, type IdPoder } from '../../configuracion/poderes';
import { aviso, insignia } from '../../interfaz/avisos';
import type { Jugador } from '../../partida/tipos';
import type { Sonido } from '../../sonido/efectos';
import { sonar } from '../../sonido/sonar';
import { esDeAca, juego, soltarMira, yo } from '../estado';
import { seOye } from '../oido';
import { cruzarPorElAire, olvidarCamino } from '../pelotas';
import { colorVivo, enElPiso, pintarPiso } from './comun';
import type { Datos } from './tipos';

/** Tocó un cubo "?". poder: el que salió, o null si ya tenía tres */
export function abrirCubo({ j: jugador, i, poder }: Datos<'bloque'>) {
  const { escena, partida, demo } = juego;
  const cubo = partida.mundo.bloques[i];
  if (!cubo) {
    return;
  }

  escena.chispas.emitir(24, {
    p: { x: cubo.x, y: cubo.y + 0.55, z: cubo.z },
    colores: ['#ffffff', '#ffe27a', poder ? colorDe(poder) : '#b9bfd0'],
    velocidad: 3,
    sube: 3.6,
    vida: 0.65,
    tamano: 0.15,
    luz: 1.4
  });
  if (demo) {
    return;
  }

  const anterior = elAnterior(jugador);
  recien = { jugador, cuando: performance.now(), nombre: poder ? PODERES[poder].nombre : '' };
  if (!anterior) {
    sonar('bloque', seOye(cubo, jugador));
  }

  if (esDeAca(jugador)) {
    aviso(queSalio(recien.nombre, anterior));
  }
}

/** El último poder que juntó alguien, y cuándo. Las cajas dobles dan dos a la vez: suenan una sola vez y se anuncian juntos */
let recien: { jugador?: Jugador; cuando: number; nombre: string } = { cuando: 0, nombre: '' };
/** El que acaba de salir de la misma caja. Vacío: este es el primero */
const elAnterior = (jugador: Jugador) =>
  recien.jugador === jugador && performance.now() - recien.cuando < 100 ? recien.nombre : '';

function queSalio(nombre: string, anterior: string): string {
  if (nombre) {
    return `Conseguiste ${anterior ? `${anterior} y ` : ''}${nombre}`;
  }

  return anterior
    ? `Conseguiste ${anterior}. El otro se perdió: ya tenés 3`
    : 'Ya tenés 3 poderes: este se perdió';
}

/** El sonido propio de algunos poderes, además del que tienen todos */
const SONIDOS: Partial<Record<IdPoder, Sonido>> = {
  swap: 'cambio',
  ice: 'hielo',
  walls: 'pegote',
  tornado: 'tornado',
  wind: 'viento',
  gas: 'gas',
  teleport: 'portal',
  steal: 'quita'
};

/** Alguien usó un poder */
export function verPoder(uso: Datos<'poder'>) {
  const { id, j: jugador, otro } = uso;
  soltarChispas(uso);
  if (id === 'teleport' || id === 'rewind') {
    aparecerEnOtroLado(uso);
  }

  if (id === 'swap' && otro) {
    cambiarDeLugar(jugador, otro);
  }

  if (juego.demo) {
    return;
  }

  const contraMi = meComplica(uso);
  sonarPoder(uso, contraMi);
  insignia(id, jugador, contraMi);
  anotarPoder(uso);
}

function soltarChispas({ id, j: jugador, p: lugar }: Datos<'poder'>) {
  const color = colorDe(id);
  const bola = jugador.bola.p;
  const donde = lugar ? enElPiso(lugar) : bola;
  juego.escena.chispas.emitir(26, {
    p: { ...donde, y: donde.y + 0.2 },
    colores: [color, '#ffffff'],
    velocidad: 2.8,
    sube: 3.6,
    vida: 0.7,
    tamano: 0.12,
    gravedad: 5,
    luz: 2
  });
  pintarPiso(enElPiso(bola), 1.4, color, 0.7);
}

/** Teleport y Rewind. de: dónde estaba */
function aparecerEnOtroLado({ j: jugador, de }: Datos<'poder'>) {
  const { escena, hoyo } = juego;
  if (de) {
    escena.chispas.emitir(22, {
      p: de,
      colores: ['#ffffff', colorVivo(jugador)],
      velocidad: 2,
      sube: 3,
      vida: 0.6,
      tamano: 0.1,
      gravedad: 0,
      luz: 2
    });
  }

  olvidarCamino(jugador.i);
  if (esDeAca(jugador)) {
    escena.cam.encarar(jugador.bola.p);
    hoyo.girado = false;
  }
}

/** Swap Places: las dos cruzan por el aire */
function cambiarDeLugar(jugador: Jugador, otro: Jugador) {
  const { escena, hoyo } = juego;
  const controlado = yo();
  for (const q of [jugador, otro]) {
    const de: V3 = cruzarPorElAire(q);
    escena.chispas.emitir(24, {
      p: de,
      colores: [colorVivo(q), '#ffffff', colorDe('swap')],
      velocidad: 2.6,
      sube: 4,
      vida: 0.7,
      tamano: 0.13,
      luz: 2.2
    });
    if (esDeAca(q) && (q === controlado || q === jugador)) {
      soltarMira();
      hoyo.girado = false;
      escena.cam.encarar(q.bola.p);
    }
  }

  escena.animar('emocion', 1.8, 0.8, jugador.bola.p);
}

/** Lo usó otro y le cae a quien juega acá */
function meComplica({ id, j: jugador, otro }: Datos<'poder'>): boolean {
  const controlado = yo();
  if (esDeAca(jugador) || !controlado || controlado.fase === 'listo') {
    return false;
  }

  return PODERES[id].clase === 'grupal' || otro === controlado;
}
function sonarPoder({ id, j: jugador }: Datos<'poder'>, contraMi: boolean) {
  const propio = SONIDOS[id];
  sonar('poder', esDeAca(jugador) ? 1 : 0.6);
  if (propio) {
    sonar(propio, 0.9);
  }

  if (contraMi) {
    if (id !== 'swap') {
      sonar('malo', 0.8);
    }

    juego.escena.cam.golpe(0.5);
  }
}

/** En el registro y, si le toca a alguien de este equipo, también en un cartel */
function anotarPoder({ id, j: jugador, otro, robado }: Datos<'poder'>) {
  const { hud, partida } = juego;
  const anotar = (texto: string) =>
    hud.anotar({ hoyo: partida.iTarjeta + 1, texto, a: jugador, b: otro, poder: id });
  if (id === 'steal') {
    anotar('{a} le sacó un poder a {b} con {p}');
    if (robado) {
      avisarRobo(jugador, otro, robado);
    }
  } else if (id === 'swap') {
    anotar('{a} cambió de lugar con {b} con {p}');
    if (esDeAca(jugador)) {
      aviso(`Cambiaste de lugar con ${otro?.nombre}`);
    } else if (otro && esDeAca(otro)) {
      aviso(`${jugador.nombre} cambió de lugar con vos`);
    }
  } else {
    anotar('{a} activó {p}');
  }
}
function avisarRobo(jugador: Jugador, otro: Jugador | undefined, robado: IdPoder) {
  const cual = PODERES[robado].nombre;
  if (esDeAca(jugador)) {
    aviso(`Le sacaste ${cual} a ${otro?.nombre}`);
  } else if (otro === yo()) {
    aviso(`${jugador.nombre} te sacó ${cual}`);
  }
}
