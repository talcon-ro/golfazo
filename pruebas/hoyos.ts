/* Banco de pruebas: cada hoyo se juega muchas veces con bots y tiros al azar.
   Uso: npx tsx pruebas/hoyos.ts salto 2 30   (cancha, hoyo, repeticiones) */

import { CANCHAS } from '../src/canchas/indice';
import type { DatosHoyo } from '../src/canchas/tipos';
import { golpear, nuevaBola } from '../src/fisica/bola';
import { nuevoEntorno } from '../src/fisica/entorno';
import { acomodar } from '../src/fisica/lugares';
import { compilar } from '../src/mundo/compilar';
import { espejar } from '../src/mundo/espejar';
import { distNav } from '../src/mundo/navegar';
import { copaCerca } from '../src/mundo/suelo';
import type { Mundo } from '../src/mundo/tipos';
import { tiroDeBot } from './comun/bots';
import { hayCamino, sobrePisoFalso } from './comun/lugares';
import { atravesoUnaPared, rodarHastaElFinal } from './comun/pelotas';
import './comun/azar';

const [, , canchaPedida, hoyoPedido, repeticiones = '12'] = process.argv;
/** Un bot que no emboca en esta cantidad de tiros se rinde */
const TIROS_MAXIMOS = 14;
/** Si algún bot no termina, se juega esta cantidad: así se sabe si es mala suerte o es el hoyo */
const MUESTRA_GRANDE = 20;

const entornoAlAzar = () => nuevoEntorno(Math.random() * 16);

/* ---------- lo que se prueba ---------- */

/** Lo básico: que se pueda llegar de la salida al hoyo y a cada caja "?". En un piso falso la caja es la carnada: se la
    agarra al pasar, pero después la pelota se cae */
function revisarCaminos(mundo: Mundo): string[] {
  if (!hayCamino(mundo, mundo.salida)) {
    return ['sin camino de la salida al hoyo'];
  }

  return mundo.bloques
    .filter(caja => !hayCamino(mundo, caja) && !sobrePisoFalso(mundo, caja))
    .map(({ x, z }) => `caja "?" donde no se puede llegar: ${x}, ${-z}`);
}

/** Un bot juega el hoyo entero, sin poderes. golpes: los que anota, con lo que sume la copa */
function jugarConUnBot(mundo: Mundo) {
  let bola = nuevaBola(mundo.salida);
  let caidas = 0;
  let elMasLargo = 0;
  for (let tiro = 1; tiro <= TIROS_MAXIMOS; tiro++) {
    const { b, fin } = tiroDeBot(mundo, bola, entornoAlAzar());
    elMasLargo = Math.max(elMasLargo, b.t);
    if (fin === 'hoyo') {
      return { emboco: true, golpes: tiro + copaCerca(mundo, b.p).suma, tiros: tiro, caidas, elMasLargo };
    }

    if (fin === 'caida') {
      caidas++;
    } else {
      bola = b;
    }
  }

  return { emboco: false, golpes: TIROS_MAXIMOS, tiros: TIROS_MAXIMOS, caidas, elMasLargo };
}
function jugarConBots(mundo: Mundo, partidas: number) {
  const empieza = performance.now();
  const hechas = Array.from({ length: partidas }, () => jugarConUnBot(mundo));
  if (partidas < MUESTRA_GRANDE && hechas.filter(({ emboco }) => emboco).length < partidas * 0.9) {
    while (hechas.length < MUESTRA_GRANDE) {
      hechas.push(jugarConUnBot(mundo));
    }
  }

  const sumar = (dato: 'golpes' | 'tiros' | 'caidas') => hechas.reduce((suma, p) => suma + p[dato], 0);
  const golpes = hechas.map(p => p.golpes).sort((a, b) => a - b);
  return {
    partidas: hechas.length,
    embocan: hechas.filter(({ emboco }) => emboco).length,
    media: sumar('golpes') / hechas.length,
    menos: golpes[0],
    mas: golpes[golpes.length - 1],
    caidas: sumar('caidas'),
    elMasLargo: Math.max(...hechas.map(p => p.elMasLargo)),
    milisegundosPorTiro: (performance.now() - empieza) / sumar('tiros')
  };
}

/** Tiros al azar encadenados, algunos con poderes: busca atrapes, paredes atravesadas y pelotas perdidas */
function tirarAlAzar(mundo: Mundo, tiros: number) {
  const cuenta = { atrapadas: 0, cruces: 0, caidas: 0, acomodadas: 0, elMasLargo: 0 };
  let bola = nuevaBola(mundo.salida);
  for (let k = 0; k < tiros; k++) {
    // cada tanto toca un poder. Son números primos entre sí, para que también se junten de a dos
    const ghost = k % 5 === 0;
    const sticky = k % 13 === 0;
    const zany = k % 23 === 0;
    const entorno = { ...entornoAlAzar(), moco: k % 11 === 0, hielo: k % 17 === 0 };
    const angulo = Math.random() * 6.283;
    const fuerza = 0.1 + Math.random() * 0.9;
    golpear(bola, Math.cos(angulo), Math.sin(angulo), fuerza, { ghost, sticky, zany });
    const { estado } = rodarHastaElFinal(mundo, bola, entorno, {
      enCadaPaso: antes => {
        if (!ghost && atravesoUnaPared(mundo, bola, antes)) {
          cuenta.cruces++;
        }
      }
    });
    cuenta.elMasLargo = Math.max(cuenta.elMasLargo, bola.t);
    if (estado === 'quieta') {
      const hizoFalta = acomodar(mundo, bola);
      cuenta.acomodadas += Number(hizoFalta && !ghost && !sticky);
      cuenta.atrapadas += Number(!hayCamino(mundo, bola.p));
    } else {
      cuenta.caidas += Number(estado === 'caida' && !ghost);
      bola = nuevaBola(mundo.salida);
    }
  }

  return cuenta;
}

/* ---------- un hoyo ---------- */

/** Prueba un hoyo, derecho o en espejo. Devuelve los problemas y el renglón con lo que se midió */
function probarHoyo(datos: DatosHoyo, espejo: boolean): { problemas: string[]; resumen: string } {
  const mundo = compilar(espejo ? espejar(datos) : datos);
  const problemas = revisarCaminos(mundo);
  if (problemas.length) {
    return { problemas, resumen: '' };
  }

  const bots = jugarConBots(mundo, espejo ? 2 : Number(repeticiones));
  const azar = tirarAlAzar(mundo, espejo ? 60 : 300);
  const alcanza = bots.partidas < MUESTRA_GRANDE ? 0.9 : 0.85;
  if (bots.embocan < bots.partidas * alcanza) {
    problemas.push(`solo ${bots.embocan}/${bots.partidas} completos`);
  }

  if (azar.atrapadas) {
    problemas.push(`${azar.atrapadas} atrapadas`);
  }

  if (azar.cruces) {
    problemas.push(`${azar.cruces} cruces de pared`);
  }

  // en una cancha con todas las paredes no debería caerse casi ninguna. Si va para abajo, alguna más: llegan muy rápido
  const cerrada =
    !datos.abiertos?.length && !datos.trampolines?.length && !datos.enlaces?.length && !mundo.falsos.length;
  const vaParaAbajo = mundo.caja.y0 < mundo.salida.y - 2;
  if (cerrada && azar.caidas > (vaParaAbajo ? 14 : 4)) {
    problemas.push(`${azar.caidas} caídas en cancha cerrada`);
  }

  const { nav, salida } = mundo;
  return {
    problemas,
    resumen: [
      `par ${datos.par}`,
      `media ${bots.media.toFixed(2)} (${bots.menos}–${bots.mas})`,
      `caídas ${bots.caidas} / azar ${azar.caidas}`,
      `acomodadas ${azar.acomodadas}`,
      `tiro más largo ${Math.max(bots.elMasLargo, azar.elMasLargo).toFixed(1)} s`,
      `${bots.milisegundosPorTiro.toFixed(0)} ms por tiro de bot`,
      `camino ${distNav(nav, salida.x, salida.z).toFixed(0)}`,
      `${mundo.cuantosTriangulos} triángulos`
    ].join(' | ')
  };
}

let conProblemas = 0;
for (const { id, hoyos } of CANCHAS.filter(cancha => !canchaPedida || cancha.id === canchaPedida)) {
  for (const [i, datos] of hoyos.entries()) {
    const numero = i + 1;
    if (hoyoPedido && hoyoPedido !== 'todos' && Number(hoyoPedido) !== numero) {
      continue;
    }

    const derecho = probarHoyo(datos, false);
    const enEspejo = probarHoyo(datos, true);
    console.log(`${id} ${numero} ${datos.nombre.padEnd(22)} ${derecho.resumen}`);
    const problemas = [...derecho.problemas, ...enEspejo.problemas.map(q => `${q} (en espejo)`)];
    if (problemas.length) {
      conProblemas++;
      console.log(`   ✗ ${id} ${numero}: ${problemas.join('; ')}`);
    }
  }
}

console.log(conProblemas ? `${conProblemas} hoyos con problemas` : 'Todos los hoyos pasan');
process.exitCode = conProblemas ? 1 : 0;
