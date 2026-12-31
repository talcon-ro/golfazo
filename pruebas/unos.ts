/* Cada hoyo del juego admite hoyo en uno sin poderes, y cada cancha conserva su carácter.
   Repite los tiros guardados en unos.json, también en espejo, y los vuelve a hacer con pulso humano. Si un hoyo cambió
   y su tiro ya no entra: npm run unos -- <cancha> <hoyo>
   Uso: tsx pruebas/unos.ts [cancha] */

import { claveDeCopas, leerUnos } from '../herramientas/unos/archivo';
import { enUno, type Uno } from '../herramientas/unos/buscar';
import { normal } from '../src/bots/planear';
import { CANCHAS } from '../src/canchas/indice';
import type { DatosHoyo, Piso } from '../src/canchas/tipos';
import { nuevaBola } from '../src/fisica/bola';
import { nuevoEntorno } from '../src/fisica/entorno';
import { simular } from '../src/fisica/simular';
import { compilar } from '../src/mundo/compilar';
import { espejar } from '../src/mundo/espejar';
import type { Mundo } from '../src/mundo/tipos';
import './comun/azar';

/** Con pulso humano, el tiro tiene que entrar al menos esta parte de las veces */
const MINIMO = 0.04;

const soloEsta = process.argv[2];
const canchas = CANCHAS.filter(cancha => !soloEsta || cancha.id === soloEsta);
probarHoyosEnUno();
probarCadaCopa();
probarCaracter();

function probarHoyosEnUno() {
  const tiros = leerUnos();
  const fallas: string[] = [];
  let probados = 0;
  let masDificil = { entra: 1, cual: '' };
  for (const { id, hoyos } of canchas) {
    for (const [i, datos] of hoyos.entries()) {
      const cual = `${id} ${i + 1}`;
      const uno = tiros[id]?.[i];
      probados++;
      if (!uno) {
        fallas.push(`${cual}: falta su tiro de hoyo en uno`);
        continue;
      }

      if (!entra(compilar(datos), uno)) {
        fallas.push(`${cual}: el tiro guardado ya no entra`);
        continue;
      }

      for (const enEspejo of [false, true]) {
        const parte = conPulsoHumano(compilar(enEspejo ? espejar(datos) : datos), uno, enEspejo);
        if (parte < MINIMO) {
          const donde = `${cual}${enEspejo ? ' en espejo' : ''}`;
          fallas.push(
            `${donde}: con pulso humano entra el ${(parte * 100).toFixed(1)} %, y el mínimo es 4 %`
          );
        }

        if (parte < masDificil.entra) {
          masDificil = { entra: parte, cual };
        }
      }
    }
  }

  const deCada100 = (masDificil.entra * 100).toFixed(0);
  decir(
    `hoyo en uno: ${probados} hoyos, todos con un tiro que entra sin poderes, también en espejo. Sabiendo el tiro, el más difícil es ${masDificil.cual} (entra ${deCada100} de cada 100)`,
    fallas
  );
}

/** Donde las copas dan distinto puntaje, a cada una se llega con un solo tiro: a la que no suma y a las demás */
function probarCadaCopa() {
  const tiros = leerUnos();
  const fallas: string[] = [];
  let probadas = 0;
  for (const { id, hoyos } of canchas) {
    for (const [i, datos] of hoyos.entries()) {
      for (const [copa, suma] of (datos.suma ?? []).entries()) {
        const cual = `${id} ${i + 1}, copa ${copa + 1} (+${suma})`;
        const uno = tiros[claveDeCopas(id, i + 1)]?.[copa];
        probadas++;
        if (!uno) {
          fallas.push(`${cual}: falta su tiro`);
          continue;
        }

        for (const enEspejo of [false, true]) {
          const parte = conPulsoHumano(compilar(enEspejo ? espejar(datos) : datos), uno, enEspejo, [copa]);
          if (parte < MINIMO) {
            fallas.push(`${cual}${enEspejo ? ' en espejo' : ''}: entra el ${(parte * 100).toFixed(1)} %`);
          }
        }
      }
    }
  }

  if (probadas) {
    decir(`copas con puntaje: a las ${probadas} se llega de un solo tiro, también en espejo`, fallas);
  }
}

/** copas: a cuáles se le apunta. Si no se aclara, a las que no suman */
function entra(mundo: Mundo, [angulo, fuerza, reloj]: Uno, enEspejo = false, copas?: number[]): boolean {
  const hacia = enEspejo ? Math.PI - angulo : angulo;
  const bola = nuevaBola(mundo.salida);
  const entorno = nuevoEntorno(Math.max(0, reloj));
  return enUno(
    mundo,
    simular(mundo, bola, Math.cos(hacia), -Math.sin(hacia), Math.min(1, fuerza), {}, entorno),
    copas
  );
}
/** Qué parte de las veces entra con el error de una mano */
function conPulsoHumano(
  mundo: Mundo,
  [angulo, fuerza, reloj]: Uno,
  enEspejo: boolean,
  copas?: number[]
): number {
  const tanda = (veces: number) => {
    let entraron = 0;
    for (let i = 0; i < veces; i++) {
      const conError: Uno = [
        angulo + normal() * 0.012,
        fuerza * (1 + normal() * 0.025),
        reloj + normal() * 0.1
      ];
      if (entra(mundo, conError, enEspejo, copas)) {
        entraron++;
      }
    }

    return entraron / veces;
  };

  // cerca del mínimo, 200 tiros no alcanzan para saber: el azar solo da vuelta el resultado
  const rapida = tanda(200);
  return rapida < 0.1 ? tanda(2000) : rapida;
}

/** De lado a lado, en metros */
function anchoDe({ p }: Piso) {
  const x = p.filter((_, i) => i % 2 === 0);
  return Math.max(...x) - Math.min(...x);
}

/** La pieza que distingue a cada cancha está en todos sus hoyos, y no usa las que son de otras */
function probarCaracter() {
  const cuantos = (datos: DatosHoyo, lista: Lista) => (datos[lista] as unknown[] | undefined)?.length ?? 0;
  type Lista = keyof DatosHoyo;
  const CARACTER: Record<string, { tiene: (datos: DatosHoyo) => boolean; ajeno: Lista[] }> = {
    rebote: {
      tiene: datos => cuantos(datos, 'bumpers') > 1,
      ajeno: ['trampolines', 'ventiladores', 'portales', 'moviles', 'aspas']
    },
    salto: {
      tiene: datos => cuantos(datos, 'trampolines') > 0,
      ajeno: ['ventiladores', 'portales', 'moviles', 'aspas']
    },
    ventolera: {
      tiene: datos => cuantos(datos, 'ventiladores') > 0,
      ajeno: ['trampolines', 'portales', 'moviles', 'aspas']
    },
    neon: {
      tiene: datos => cuantos(datos, 'moviles') + cuantos(datos, 'aspas') > 0,
      ajeno: ['trampolines', 'ventiladores', 'portales', 'bumpers']
    },
    puertas: {
      tiene: datos => cuantos(datos, 'portales') > 0,
      ajeno: ['trampolines', 'ventiladores', 'moviles']
    },
    rosquilla: {
      tiene: datos =>
        cuantos(datos, 'impulsos') > 0 && cuantos(datos, 'cajas') + cuantos(datos, 'moviles') > 0,
      ajeno: ['trampolines', 'ventiladores', 'portales']
    },
    jardin: { tiene: datos => cuantos(datos, 'muros') > 2, ajeno: ['portales'] },
    cascada: { tiene: datos => cuantos(datos, 'suma') === 5, ajeno: ['trampolines', 'portales'] },
    islas: { tiene: datos => cuantos(datos, 'pasos') > 0, ajeno: ['trampolines', 'portales'] },
    cuerda: { tiene: datos => cuantos(datos, 'abiertos') > 1, ajeno: ['trampolines', 'portales', 'pasos'] },
    fantasma: {
      tiene: datos => datos.pisos.some(piso => piso.i),
      ajeno: ['trampolines', 'portales', 'pasos']
    },
    campo: { tiene: datos => datos.pisos.some(piso => anchoDe(piso) > 12), ajeno: ['portales', 'pasos'] },
    navidad: {
      tiene: datos => datos.pisos.some(piso => piso.f) || (datos.adornos?.length ?? 0) > 1,
      ajeno: ['trampolines', 'portales', 'pasos', 'ventiladores']
    },
    anime: {
      tiene: datos => (datos.adornos?.length ?? 0) > 1,
      ajeno: ['trampolines', 'portales', 'pasos', 'ventiladores']
    }
  };
  const fallas: string[] = [];
  for (const { id, hoyos } of canchas) {
    const caracter = CARACTER[id];
    if (!caracter) {
      continue;
    }

    for (const [i, datos] of hoyos.entries()) {
      if (!caracter.tiene(datos)) {
        fallas.push(`${id} ${i + 1} no tiene su pieza`);
      }

      const deOtras = caracter.ajeno.filter(lista => cuantos(datos, lista));
      fallas.push(...deOtras.map(lista => `${id} ${i + 1} usa ${lista}`));
    }
  }

  decir('carácter: cada cancha tiene su pieza en los seis hoyos y no usa las de las otras', fallas);
}

function decir(que: string, fallas: string[]) {
  console.log(`${fallas.length ? '✗' : '✓'} ${que}${fallas.length ? ': ' + fallas.join('; ') : ''}`);
  if (fallas.length) {
    process.exitCode = 1;
  }
}
