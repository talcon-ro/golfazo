/* Las copas que suman golpes: cada una agrega lo suyo y nada más, también en espejo, con Teleport, en un mapa
   del creador y en la otra pantalla de una partida en línea */

import { planear } from '../../src/bots/planear';
import { CANCHAS } from '../../src/canchas/indice';
import type { V3 } from '../../src/comun/tipos';
import { nuevaBola } from '../../src/fisica/bola';
import { nuevoEntorno } from '../../src/fisica/entorno';
import { simular } from '../../src/fisica/simular';
import { aDatos } from '../../src/mapas/aDatos';
import type { Pieza } from '../../src/mapas/tipos';
import { compilar } from '../../src/mundo/compilar';
import { copaCerca } from '../../src/mundo/suelo';
import { empacarAviso, recibirAviso } from '../../src/partida/enRed';
import { Partida } from '../../src/partida/partida';
import { usarPoder } from '../../src/partida/poderes';
import type { AvisoRed, Jugador } from '../../src/partida/tipos';
import { comprobar } from '../comun/comprobar';
import { correr, jugadores } from '../comun/partida';
import '../comun/azar';

const mal: string[] = [];
let n = 0;
const ic = CANCHAS.findIndex(c => c.hoyos.some(datos => datos.suma));
const emboca = (partida: Partida, a: Jugador, H: V3, tele: boolean) => {
  Object.assign(a, { golpes: 2, salio: true, reloj: 1e6 });
  if (tele) {
    a.poderes = ['teleport'];
    Object.assign(a.bola.p, { x: H.x, y: H.y + a.bola.r, z: H.z + 2 });
    if (!usarPoder(partida, a, 0, { p: { ...H } })) {
      return false;
    }
  } else {
    Object.assign(a, { bola: nuevaBola({ x: H.x, y: H.y, z: H.z + 0.9 }), golpes: 1 });
    partida.disparar(a, Math.PI / 2, 0.2);
  }

  correr(partida, 3);
  return true;
};

for (const [h, d] of CANCHAS[ic].hoyos.entries()) {
  for (const esp of [false, true]) {
    for (let i = 0; i < 5; i++) {
      for (const tele of [false, true]) {
        const cola: AvisoRed[] = [];
        const [A, B] = [0, 1].map(e => {
          const partida: Partida = new Partida(
            {
              modo: 'casual',
              canchas: [{ i: ic, espejo: esp }],
              turnos: false,
              jugadores: jugadores(2).map((f, k) => ({ ...f, tipo: k === e ? 'humano' : 'remoto' }))
            },
            aviso => {
              if ('j' in aviso && partida && partida.propio(aviso.j) && aviso.a !== 'fisica' && !e) {
                cola.push(JSON.parse(JSON.stringify(empacarAviso(aviso))));
              }
            },
            () => new Promise(() => {})
          );
          partida.iniciarHoyo(0, h);
          partida.empezar();
          return partida;
        });
        const x = d.hoyos[i][0] * (esp ? -1 : 1);
        const C = A.mundo.hoyos.find(q => Math.abs(q.x - x) < 0.01)!;
        const a = A.jugadores[0];
        const q = `${h + 1}${esp ? ' en espejo' : ''} copa ${i}${tele ? ' con Teleport' : ''}`;
        cola.length = 0;
        n++;
        if (C.suma !== d.suma![i]) {
          mal.push(`${q}: dice +${C.suma}`);
        }

        if (!emboca(A, a, C, tele) || !a.embocada || a.golpes !== 2 + C.suma) {
          mal.push(`${q}: ${a.fase}, ${a.golpes} golpes`);
        }

        for (const m of cola) {
          recibirAviso(B, m);
        }

        if (!B.jugadores[0].embocada || B.jugadores[0].golpes !== a.golpes) {
          mal.push(`${q}, en línea: ${B.jugadores[0].golpes}`);
        }
      }
    }
  }
}

// en igualdad, los bots van a la del medio
const m = compilar({
  nombre: 'x',
  par: 2,
  salida: [0, 1.5],
  hoyos: [
    [-1.6, 6],
    [0, 6],
    [1.6, 6]
  ],
  suma: [1, 0, 2],
  pisos: [{ p: [-4, 0, 4, 0, 4, 8, -4, 8], h: [0, 0, 0, 0] }]
});
let bien = 0;
const N = 40;
for (let k = 0; k < N; k++) {
  const bola = nuevaBola(m.salida);
  const q = planear(m, bola, {}, nuevoEntorno(0));
  const r = simular(m, bola, Math.cos(q.angulo), -Math.sin(q.angulo), q.fuerza, {}, nuevoEntorno(0));
  if (r.fin === 'hoyo' && !copaCerca(m, r.b.p).suma) {
    bien++;
  }
}

if (m.hoyos[0].suma) {
  mal.push('la primera copa no es la que menos suma');
}

if (bien < N * 0.9) {
  mal.push(`los bots fueron a la del medio ${bien} de ${N}`);
}

const M2 = aDatos({
  nombre: 'x',
  par: 2,
  piezas: [
    { i: 1, t: 'recto', x: 0, v: 0, h: 0, g: 0, an: 9, la: 12 },
    { i: 2, t: 'salida', x: 0, v: -4, h: 0, g: 0 },
    { i: 3, t: 'hoyo', x: -2, v: 3, h: 0, g: 0, mas: 2 },
    { i: 4, t: 'hoyo', x: 2, v: 3, h: 0, g: 0 }
  ] as Pieza[]
});
if (
  compilar(M2)
    .hoyos.map(q => q.suma)
    .join() !== '0,2'
) {
  mal.push('el creador no guarda lo que suma cada copa');
}

comprobar(
  !mal.length,
  `copas que suman: ${n} embocadas en las cinco copas, derecho y en espejo, rodando y con Teleport, iguales en las dos pantallas; los bots eligen la del medio ${bien} de ${N}${mal.length ? ' | MAL ' + mal.length + ': ' + mal.slice(0, 6).join('; ') : ''}`
);
