/* Los que están parados en los pilares y las islas, solos o uno arriba del otro. Miran la pelota, parpadean, reaccionan a lo que pasa y, mientras tanto, cada quien hace lo suyo */
import * as THREE from 'three';
import { clamp, giro } from '../../comun/numeros';
import type { Tema } from '../../configuracion/colores/tema';
import { cierreDeOjos, contarPestaneo } from '../comun/pestaneo';
import { SIN_CEJAS, type Gesto } from './cara';
import { altoDe, ponerBicho } from './cuerpos';
import { POSES_DE_ACTO, POSES_DE_ANIMO, sostener, type Cuerpo } from './poses';
import type { Acto, Animo, Bicho, Cuadro, Especie, Pila, Vecino } from './tipos';
import type { Tropa } from './tropa';
import { esVecino } from './vecinos';

const { sin, max, min, sqrt } = Math;

/** Lo que hace cada especie cuando no pasa nada: lo repetido sale más seguido */
const DE_VECINO: Acto[] = ['nada', 'nada', 'saluda', 'mira', 'mira', 'aplaude', 'charla', 'duerme'];
const ACTOS: Record<Exclude<Especie, Vecino>, Acto[]> = {
  maceta: ['nada', 'nada', 'saluda', 'mira', 'baila', 'aplaude', 'charla', 'duerme'],
  capi: ['nada', 'nada', 'nada', 'mira', 'mira', 'charla', 'duerme', 'duerme'],
  cubo: ['nada', 'nada', 'saluda', 'mira', 'baila', 'baila', 'charla'],
  hoyuelo: ['nada', 'saluda', 'saluda', 'mira', 'baila', 'aplaude', 'charla'],
  farol: ['nada', 'nada', 'mira', 'charla', 'duerme'],
  paraguas: ['nada', 'mira', 'mira', 'baila', 'charla']
};
/** A esta distancia de la pelota ya se pueden dormir */
const LEJOS_DE_LA_PELOTA = 14;

const base = new THREE.Vector3();
const lugar = new THREE.Matrix4();
const salto = new THREE.Matrix4();
const rotacion = new THREE.Quaternion();
const angulos = new THREE.Euler();
const tamano = new THREE.Vector3();

export function actualizarPila(pila: Pila, tropa: Tropa, tema: Tema, { dt, reloj, foco }: Cuadro) {
  const dx = foco.x - pila.x;
  const dz = foco.z - pila.z;
  pila.giro = giro(pila.giro, Math.atan2(dx, dz), min(1, dt * 1.8));
  const puedeDormir = Math.hypot(dx, dz) > LEJOS_DE_LA_PELOTA;
  base.set(pila.x, pila.y, pila.z);
  let ladeo = 0;
  for (const bicho of pila.bichos) {
    pasarElTiempo(bicho, dt);
    elegirActo(bicho, dt, puedeDormir, pila.bichos.length > 1);
    ladeo += sin(reloj * 1.1 + pila.fase + bicho.nivel * 0.55) * 0.03;
    const animo = bicho.tAnimo < 0 ? 'quieto' : bicho.animo;
    const acto = animo === 'quieto' ? bicho.acto : 'nada';
    const t = reloj + bicho.fase;
    const { cuerpo, gesto } = posar(bicho, { animo, acto, t, giro: pila.giro, ladeo });
    ubicar(cuerpo, pila.tamano);
    ponerBicho({ tropa, tema, bicho, lugar, cuerpo, gesto, t, animo, acto });
    base.set(0, altoDe(bicho.especie), bicho.especie === 'capi' ? -0.06 : 0).applyMatrix4(lugar);
  }
}

/** Ánimo, parpadeo y mirada */
function pasarElTiempo(bicho: Bicho, dt: number) {
  bicho.tAnimo += dt;
  if (bicho.animo !== 'quieto' && bicho.tAnimo > bicho.dura) {
    bicho.animo = 'quieto';
    bicho.tAnimo = 0;
  }

  bicho.faltaParpadeo = contarPestaneo(bicho.faltaParpadeo, dt);

  bicho.faltaMirada -= dt;
  if (bicho.faltaMirada < 0 && dt) {
    bicho.faltaMirada = 0.5 + Math.random() * 2.4;
    const alCentro = Math.random() < 0.5;
    bicho.miraA.x = alCentro ? 0 : Math.random() * 2 - 1;
    bicho.miraA.y = alCentro ? -0.25 : Math.random() * 1.2 - 0.7;
  }

  const k = min(1, dt * 14);
  bicho.mira.x += (bicho.miraA.x - bicho.mira.x) * k;
  bicho.mira.y += (bicho.miraA.y - bicho.mira.y) * k;
}

/** Alterna entre hacer algo y no hacer nada */
function elegirActo(bicho: Bicho, dt: number, puedeDormir: boolean, acompanado: boolean) {
  bicho.tActo += dt;
  bicho.faltaActo -= dt;
  if (bicho.faltaActo >= 0) {
    return;
  }

  const actos = esVecino(bicho.especie) ? DE_VECINO : ACTOS[bicho.especie];
  bicho.acto = bicho.acto === 'nada' ? actos[(Math.random() * actos.length) | 0] : 'nada';
  if ((bicho.acto === 'duerme' && !puedeDormir) || (bicho.acto === 'charla' && !acompanado)) {
    bicho.acto = 'mira';
  }

  bicho.tActo = 0;
  bicho.faltaActo = bicho.acto === 'duerme' ? 6 + Math.random() * 7 : 2.4 + Math.random() * 3.4;
}

/** Sube al empezar y baja al terminar: así ningún movimiento arranca de golpe */
const entrada = (pasaron: number, faltan: number, rapidez: number) =>
  clamp(pasaron * rapidez, 0, 1) * clamp(faltan * rapidez, 0, 1);

/** En qué pose y con qué cara va cada uno en este momento */
function posar(
  bicho: Bicho,
  ahora: { animo: Animo; acto: Acto; t: number; giro: number; ladeo: number }
): { cuerpo: Cuerpo; gesto: Gesto } {
  const { animo, acto, t } = ahora;
  const abre = 0.32 + sin(t * 1.7) * 0.08;
  const cuerpo: Cuerpo = {
    salto: 0,
    giro: ahora.giro + sin(t * 0.5) * 0.12,
    inclina: 0,
    ladea: ahora.ladeo,
    brazo1: { abre, adelanta: 0 },
    brazo2: { abre, adelanta: 0 },
    piernas: 0,
    gala: sin(t * 1.6) * 0.08,
    cabeza: sin(t * 0.9) * 0.06,
    estira: 1 + sin(t * 2.2) * 0.018
  };
  const gesto: Gesto = {
    parpado: cierreDeOjos(bicho.faltaParpadeo),
    boca: 'bSon',
    miraX: bicho.mira.x,
    miraY: bicho.mira.y,
    cejas: 0,
    pena: -0.08,
    ojos: 1
  };
  const esCarpincho = bicho.especie === 'capi';
  if (esCarpincho) {
    gesto.pena = 0.3;
    gesto.cejas = bicho.gala === 'gorra' || bicho.gala === 'lentes' ? SIN_CEJAS : -0.7;
  }

  if (esVecino(bicho.especie)) {
    // cara de "¿qué hiciste?", y ni quieren mirar los dos para el mismo lado
    gesto.pena = 0.22;
    gesto.cejas = 0.5;
  }

  const momento = {
    bicho,
    cuerpo,
    gesto,
    t,
    fuerzaAnimo: entrada(bicho.tAnimo, bicho.dura - bicho.tAnimo, 4),
    fuerzaActo: entrada(bicho.tActo, bicho.faltaActo, 2.6)
  };
  sostener(momento);
  (POSES_DE_ANIMO[animo] ?? POSES_DE_ACTO[acto])?.(momento);
  if (esCarpincho) {
    // siempre medio dormidos, y con la boca escondida abajo del hocico
    gesto.parpado = max(gesto.parpado, animo === 'festejo' || animo === 'emocion' ? 0.12 : 0.3);
    gesto.boca = gesto.boca === 'bSon' ? null : gesto.boca;
  }

  return { cuerpo, gesto };
}

/** Deja en `lugar` la matriz de quien está parado en `base` */
function ubicar(cuerpo: Cuerpo, talla: number) {
  const ancho = talla / sqrt(cuerpo.estira);
  rotacion.setFromEuler(angulos.set(cuerpo.inclina, cuerpo.giro, cuerpo.ladea, 'YXZ'));
  lugar.compose(base, rotacion, tamano.set(ancho, talla * cuerpo.estira, ancho));
  lugar.multiply(salto.makeTranslation(0, cuerpo.salto, 0));
}
