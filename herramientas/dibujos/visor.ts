/* Visor de canchas para revisar los gráficos: solo se usa en desarrollo */

import { NIVELES } from '../../src/configuracion/niveles';
import { CANCHAS } from '../../src/canchas/indice';
import type { V3 } from '../../src/comun/tipos';
import { MEDIDAS } from '../../src/configuracion/medidas';
import type { Apunte } from '../../src/escena/efectos/mira/fuerza';
import { Escena } from '../../src/escena/escena';
import { nuevoEntorno, type Entorno } from '../../src/fisica/entorno';
import { compilar } from '../../src/mundo/compilar';
import type { Mundo } from '../../src/mundo/tipos';
import type { Efectos } from '../../src/partida/tipos';
import '@fontsource/bungee/latin-400.css';

interface Opciones {
  /* la cámara */
  modo?: 1 | 2;
  yaw?: number;
  pitch?: number;
  dist?: number;
  /** adónde mira, en las medidas de la cancha: [x, altura, v]. Si falta, a la pelota */
  en?: [number, number, number];
  /** mira todos los hoyos juntos */
  general?: boolean;

  /* el momento */
  cuadros?: number;
  t?: number;
  entorno?: (en: Entorno, m: Mundo) => void;
  animo?: 'festejo' | 'lamento';

  /* la pelota y la mira */
  ef?: Efectos;
  rueda?: boolean;
  sinBola?: boolean;
  /** fuerza del tiro, de 0 a 1 */
  mira?: number;
  miras?: (p: V3, m: Mundo, a: number, en: Entorno, t: number) => Apunte[];
}

const DT = 1 / 30;
const VELOCIDAD = 7;
await document.fonts.load('40px Bungee');
const escena = new Escena(document.querySelector('canvas')!);
escena.ponerDetalle(NIVELES.alto);

const armadas = new Map<number, Mundo[]>();
function mundosDe(cancha: number): Mundo[] {
  const mundos = armadas.get(cancha) ?? CANCHAS[cancha].hoyos.map(d => compilar(d));
  armadas.set(cancha, mundos);
  return mundos;
}

/** Muestra un hoyo. Devuelve cuánto trabajo le dio a la placa de video */
function visor(cancha: number, hoyo: number, op: Opciones = {}) {
  const mundos = mundosDe(cancha);
  const m = mundos[hoyo];
  escena.cargar({
    mundos,
    hoyo,
    cancha: CANCHAS[cancha],
    clave: String(cancha),
    semilla: cancha + 1
  });
  const p = { x: m.salida.x, y: m.salida.y + MEDIDAS.RADIO_PELOTA, z: m.salida.z };
  const foco = focoDe(op, hoyo) ?? (op.rueda ? p : { ...p });
  ponerCamara(m, foco, op);
  if (op.animo) {
    escena.publico.reaccionar(op.animo, 9);
  }

  const entorno = nuevoEntorno(op.t ?? 1.2);
  op.entorno?.(entorno, m);
  const cajas = m.bloques.map(() => ({ vuelve: 0 }));
  const cuadros = op.cuadros ?? 4;
  for (let i = 0; i < cuadros; i++) {
    ponerPelota(p, op);
    ponerMira(p, m, entorno, op);
    escena.poderes.actualizar(entorno, i ? DT : 1.5);
    entorno.t += DT;
    if (i === cuadros - 1 || i < 2) {
      escena.dibujar(i ? DT : 0.5, { foco, rapida: true, tiempo: entorno.t, cajas, cerca: [9] });
    } else {
      escena.reloj += DT;
    }
  }

  const { render, memory } = escena.imagen.renderer.info;
  return { tri: render.triangles, llamadas: render.calls, geo: memory.geometries, tex: memory.textures };
}

function focoDe({ en, general }: Opciones, hoyo: number): V3 | undefined {
  if (general) {
    const { centro } = escena.campo;
    const origen = escena.campo.origenDe(hoyo);
    return { x: centro.x - origen.x, y: -origen.y, z: centro.z - origen.z };
  }

  return en && { x: en[0], y: en[1], z: -en[2] };
}
function ponerCamara(m: Mundo, foco: V3, op: Opciones) {
  const { cam } = escena;
  cam.nuevoHoyo(m, foco, false);
  cam.modo = op.modo ?? 1;
  cam.yaw = op.yaw ?? cam.yaw;
  cam.pitch = op.pitch ?? cam.pitch;
  cam.dist = op.dist || cam.dist;
}

function ponerPelota(p: V3, { rueda, sinBola, ef = {} }: Opciones) {
  const { yaw } = escena.cam;
  const v = rueda
    ? { x: Math.cos(yaw) * VELOCIDAD, y: 0, z: -Math.sin(yaw) * VELOCIDAD }
    : { x: 0, y: 0, z: 0 };
  p.x += v.x * DT;
  p.z += v.z * DT;
  if (sinBola) {
    return;
  }

  escena.bolas.poner(
    [
      {
        jugador: 0,
        color: 0,
        p,
        v,
        w: { x: 0, y: 0, z: 0 },
        radio: radioCon(ef),
        visible: true,
        rueda: !!rueda,
        cae: false,
        efectos: ef,
        propia: false,
        repele: false,
        gas: false
      }
    ],
    DT
  );
}
function radioCon(ef: Efectos): number {
  if (ef.super) {
    return MEDIDAS.RADIO_SUPER_SIZE;
  }

  return ef.fun ? MEDIDAS.RADIO_FUN_SIZE : MEDIDAS.RADIO_PELOTA;
}
function ponerMira(p: V3, m: Mundo, entorno: Entorno, { mira, miras }: Opciones) {
  if (mira === undefined) {
    return;
  }

  const { cam, reloj, altura } = escena;
  escena.mira.poner({
    p,
    radio: MEDIDAS.RADIO_PELOTA,
    fuerza: mira,
    tira: mira > 0,
    miras: miras?.(p, m, cam.yaw, entorno, reloj) ?? [{ dir: cam.yaw, jala: cam.yaw }],
    altura,
    t: reloj
  });
}

Object.assign(window, { esc: escena, visor });
document.title = 'listo';
