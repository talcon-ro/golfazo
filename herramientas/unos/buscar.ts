/* Busca el tiro que hace hoyo en uno. Primero prueba muchos al azar, después mejora los que pasaron cerca y al final se
   queda con el que más error de pulso perdona */

import { normal } from '../../src/bots/planear';
import { FISICA } from '../../src/configuracion/fisica';
import { copiaBola, golpear, nuevaBola } from '../../src/fisica/bola';
import { nuevoEntorno } from '../../src/fisica/entorno';
import { paso } from '../../src/fisica/paso';
import { simular } from '../../src/fisica/simular';
import { copaCerca } from '../../src/mundo/suelo';
import type { Mundo } from '../../src/mundo/tipos';

/** Un tiro desde la salida: hacia dónde (radianes), fuerza de 0 a 1 y en qué segundo del reloj de los mecanismos */
export type Uno = [angulo: number, fuerza: number, reloj: number];
/** Un tiro que casi entra, y cuánto le faltó */
interface Candidato {
  tiro: Uno;
  falta: number;
}

/** Rumbos que se prueban en cada vuelta, repartidos en el círculo */
const RUMBOS = 210;
/** Cuántos de los que pasaron cerca se guardan para mejorar */
const CANDIDATOS = 80;
/** Más lejos que esto del hoyo, el tiro no se guarda */
const CERCA = 2.5;

/** Entró en un solo golpe: las copas que suman no cuentan */
export const enUno = (mundo: Mundo, { fin, b }: { fin: string; b: { p: { x: number; z: number } } }) =>
  fin === 'hoyo' && !copaCerca(mundo, b.p).suma;

/** ¿Este tiro hace hoyo en uno? */
export function entra(mundo: Mundo, [angulo, fuerza, reloj]: Uno): boolean {
  const entorno = nuevoEntorno(((reloj % 60) + 60) % 60);
  const fuerzaPosible = Math.min(1, Math.max(0.1, fuerza));
  const bola = nuevaBola(mundo.salida);
  return enUno(mundo, simular(mundo, bola, Math.cos(angulo), -Math.sin(angulo), fuerzaPosible, {}, entorno));
}

/** Cuánto le faltó a un tiro para entrar. 0: entró */
function loQueFalto(mundo: Mundo, [angulo, fuerza, reloj]: Uno): number {
  const bola = copiaBola(nuevaBola(mundo.salida));
  const entorno = nuevoEntorno(reloj);
  golpear(bola, Math.cos(angulo), -Math.sin(angulo), fuerza, {});
  let menor = 99;
  let estado = 'rueda';
  for (let cuadro = 0; estado === 'rueda' && cuadro < 3600; cuadro++) {
    estado = paso(mundo, bola, entorno);
    entorno.t += FISICA.PASO;
    if (cuadro % 4 !== 0) {
      continue;
    }

    for (const hoyo of mundo.hoyos) {
      if (!hoyo.suma && Math.abs(bola.p.y - hoyo.y) < 0.8) {
        const alBorde = Math.max(0, Math.hypot(bola.p.x - hoyo.x, bola.p.z - hoyo.z) - 0.4);
        // si pasa muy rápido por arriba tampoco entra
        const pasada = Math.max(0, Math.hypot(bola.v.x, bola.v.z) - 7) * 0.12;
        menor = Math.min(menor, alBorde + pasada);
      }
    }
  }

  return enUno(mundo, { fin: estado, b: bola }) ? 0 : menor + 0.01;
}

/** Busca durante tantos segundos y devuelve el tiro que más error tolera, con qué parte de las veces entra */
export function buscar(mundo: Mundo, segundos = 14): { uno: Uno; firme: number } | null {
  const empezo = Date.now();
  const van = () => (Date.now() - empezo) / 1000;
  const seMueveAlgo = mundo.aspas.length > 0 || mundo.moviles.length > 0;
  const { entraron, candidatos } = probarAlAzar(mundo, seMueveAlgo, () => van() < segundos * 0.6);
  entraron.push(...mejorar(mundo, candidatos, seMueveAlgo, () => van() < segundos));
  return elMasFirme(mundo, entraron, seMueveAlgo);
}

function probarAlAzar(mundo: Mundo, seMueveAlgo: boolean, hayTiempo: () => boolean) {
  const relojes = seMueveAlgo ? [0, 0.25, 0.5, 0.75].map(parte => parte * mundo.ciclo + 0.3) : [0];
  const entraron: Uno[] = [];
  let candidatos: Candidato[] = [];
  while (hayTiempo()) {
    for (const reloj of relojes) {
      const corrido = Math.random() * 0.03;
      for (let i = 0; i < RUMBOS; i++) {
        const angulo = corrido + (i * 2 * Math.PI) / RUMBOS;
        // más tiros fuertes que suaves: los hoyos son largos
        const fuerza = 1 - Math.pow(Math.random(), 1.3) * 0.8;
        const tiro: Uno = [angulo, fuerza, reloj];
        const falta = loQueFalto(mundo, tiro);
        if (!falta) {
          entraron.push(tiro);
        } else if (falta < CERCA) {
          candidatos.push({ tiro, falta });
        }
      }

      candidatos = candidatos.sort((a, b) => a.falta - b.falta).slice(0, CANDIDATOS);
    }
  }

  return { entraron, candidatos };
}

/** Le hace cambios chicos a cada candidato y se queda con los que lo acercan. Devuelve los que entraron */
function mejorar(mundo: Mundo, candidatos: Candidato[], seMueveAlgo: boolean, hayTiempo: () => boolean) {
  const entraron: Uno[] = [];
  for (let intento = 0; hayTiempo() && candidatos.length; intento++) {
    const candidato = candidatos[intento % candidatos.length];
    const [angulo, fuerza, reloj] = candidato.tiro;
    // cambios grandes en la primera vuelta, cada vez más chicos, y vuelta a empezar
    const vuelta = Math.floor(intento / candidatos.length);
    const cambio = 0.06 / (1 + (vuelta % 5));
    const tiro: Uno = [
      angulo + normal() * cambio,
      Math.min(1, Math.max(0.12, fuerza + normal() * cambio)),
      seMueveAlgo ? reloj + normal() * 0.15 : 0
    ];
    const falta = loQueFalto(mundo, tiro);
    if (!falta) {
      entraron.push(tiro);
      candidato.falta = 0;
    } else if (falta < candidato.falta) {
      Object.assign(candidato, { tiro, falta });
    }
  }

  return entraron;
}

/** Qué parte de las veces entra errándole a la mano: 0,7° de puntería, 2,5 % de fuerza y una décima de segundo */
function firmeza(mundo: Mundo, [angulo, fuerza, reloj]: Uno, seMueveAlgo: boolean, veces: number): number {
  let entraron = 0;
  for (let i = 0; i < veces; i++) {
    const conError: Uno = [
      angulo + normal() * 0.012,
      fuerza * (1 + normal() * 0.025),
      reloj + (seMueveAlgo ? normal() * 0.1 : 0)
    ];
    if (entra(mundo, conError)) {
      entraron++;
    }
  }

  return entraron / veces;
}
/** Una prueba rápida con muchos y otra larga con los ocho mejores */
function elMasFirme(mundo: Mundo, tiros: Uno[], seMueveAlgo: boolean) {
  const medir = (cuales: Uno[], veces: number) =>
    cuales
      .map(uno => ({ uno, firme: firmeza(mundo, uno, seMueveAlgo, veces) }))
      .sort((a, b) => b.firme - a.firme);
  const mezclados = tiros.sort(() => Math.random() - 0.5).slice(0, 120);
  const ochoMejores = medir(mezclados, 16)
    .slice(0, 8)
    .map(({ uno }) => uno);
  for (const { uno, firme } of medir(ochoMejores, 160)) {
    // se guarda con cuatro decimales: tiene que seguir entrando así
    const redondeado = uno.map(numero => Math.round(numero * 1e4) / 1e4) as Uno;
    if (entra(mundo, redondeado)) {
      return { uno: redondeado, firme };
    }
  }

  return null;
}
