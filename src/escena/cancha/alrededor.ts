/* Lo que rodea a los hoyos: torres, tribunas, bloques gigantes de fondo y los lugares para el público */
import * as THREE from 'three';
import type { Ambientacion } from '../../canchas/tipos';
import { GRADO, TAU } from '../../comun/numeros';
import type { V3 } from '../../comun/tipos';
import { adentro, distSeg } from '../../mundo/geometria';
import { suelo } from '../../mundo/suelo';
import { ADORNOS } from '../adornos/adornos';
import { PASTO, PASTO_OSCURO, VEREDA } from '../barrio/colores';
import { rumbo as haciaHoyo } from '../camara/rumbo';
import type { Sitio } from '../personajes/tipos';
import { ponerCintas } from '../navidad/regalos';
import { aclara, ALTO_TORRE, oscurece, type HoyoEnObra, type Obra } from './obra';

const VERDE = '#86bb67';
const GRIS = '#d3d0e2';

/** ¿Hay algún borde de la cancha a menos de esa distancia? */
export const bordeCerca = (poligonos: V3[][], x: number, z: number, distancia: number) =>
  poligonos.some(p =>
    p.some((a, i) => {
      const b = p[(i + 1) % p.length];
      return distSeg(x, z, a.x, a.z, b.x, b.z) < distancia;
    })
  );

/** Torres puestas a mano en el mapa. Su color es un número: 0 a 2 los de la cancha, 3 verde, 4 gris, 5 el de la pared */
export function ponerTorres(obra: Obra, { mundo, origen, colorPared }: HoyoEnObra) {
  const { mono, pueblo, anime } = obra.tema;
  const COLORES = [...mono, pueblo ? PASTO_OSCURO : VERDE, pueblo ? VEREDA : GRIS];
  for (const [x, v, ancho, largo, y, grados, color, propio] of mundo.datos.torres ?? []) {
    const lado = propio || (COLORES[color] ?? colorPared);
    obra.macizo.cubo({
      x: x + origen.x,
      z: -v + origen.z,
      ancho,
      largo,
      abajo: y + origen.y - ALTO_TORRE,
      arriba: y + origen.y,
      lado,
      tapa:
        pueblo && color === 3 && !propio ? new THREE.Color(PASTO) : aclara(lado, color === 3 ? 0.12 : 0.25),
      canto: 0.08,
      // en el anime también van los de pasto: el shader les dibuja el borde que cuelga sobre la piedra
      ventanas: (anime || (pueblo && color !== 3)) && color !== 5,
      giro: grados * GRADO
    });
    const techo = { x: x + origen.x, y: y + origen.y, z: -v + origen.z };
    obra.ocupado.push({ ...techo, r: Math.hypot(ancho, largo) / 2 + 0.4 });
    if (color === 3 && !propio) {
      obra.lomas.push({ ...techo, ancho, largo, giro: grados * GRADO });
    }
  }
}

/** Adornos puestos a mano en el mapa */
export function ponerAdornosDelMapa(obra: Obra, { mundo, origen }: HoyoEnObra) {
  for (const [id, x, v, y, grados, tamano, variante] of mundo.datos.adornos ?? []) {
    const adorno = ADORNOS[id];
    if (!adorno) {
      continue;
    }

    const lugar = { x: x + origen.x, y: y + origen.y, z: -v + origen.z };
    obra.adornos.push({
      id,
      variante,
      ...lugar,
      giro: grados * GRADO,
      escala: [tamano, tamano, tamano]
    });
    if (!adorno.plano) {
      const r = adorno.radio * tamano;
      obra.ocupado.push({ x: lugar.x, z: lugar.z, r, y: lugar.y + adorno.radio * tamano * 1.7 });
    }
  }
}

/** Un pilar para un espectador */
function ponerPilar(obra: Obra, { x, y, z }: V3, lado: string, canto: number) {
  obra.macizo.cubo({
    x,
    z,
    ancho: 2.2,
    largo: 2.2,
    abajo: y - ALTO_TORRE,
    arriba: y,
    lado,
    tapa: aclara(lado, 0.25),
    canto,
    ventanas: obra.tema.pueblo || obra.tema.anime
  });
  obra.pilares.push({ x, y, z });
  obra.ocupado.push({ x, z, r: 1.5, y: y + 2.4 });
}

/** Las tribunas que pide el hoyo (`gradas`), con el color de las torres */
export function ponerTribunas(obra: Obra, { mundo, origen, numero }: HoyoEnObra) {
  for (const [x, v, y] of mundo.datos.gradas ?? []) {
    const lado = obra.tema.mono[(numero + obra.pilares.length) % 3];
    ponerPilar(obra, { x: x + origen.x, y: y + origen.y, z: -v + origen.z }, lado, 0.09);
  }
}

/** Cubos que salen de los costados de la torre del hoyo */
export function ponerCubosSalientes(obra: Obra, { mundo, origen, colorPared }: HoyoEnObra) {
  const { azar, tema } = obra;
  const tramos = mundo.paredes
    .flatMap(pared => pared.adentroX.map((_, i) => ({ p: pared, i, j: (i + 1) % pared.adentroX.length })))
    .filter(q => (q.p.cerrada || q.j) && !q.p.flota[q.i]);
  if (tema.tinta || obra.aero || !tramos.length) {
    return;
  }

  const cuantos = Math.min(26, 8 + tramos.length);
  let puestos = 0;
  for (let intento = 0; intento < 90 && puestos < cuantos; intento++) {
    const { p, i, j } = tramos[(azar() * tramos.length) | 0];
    const dx = p.afueraX[j] - p.afueraX[i];
    const dz = p.afueraZ[j] - p.afueraZ[i];
    const largo = Math.hypot(dx, dz);
    if (largo < 1.4) {
      continue;
    }

    const lado = 0.45 + azar() * 0.95;
    const donde = 0.5 + (azar() - 0.5) * Math.max(0, 1 - lado / largo);
    const nx = -dz / largo;
    const nz = dx / largo;
    const x = p.afueraX[i] + dx * donde + nx * (lado / 2 - 0.12);
    const z = p.afueraZ[i] + dz * donde + nz * (lado / 2 - 0.12);
    const y = Math.min(p.alturas[i], p.alturas[j]) - 0.5 - Math.pow(azar(), 1.4) * 9;
    if (bordeCerca(mundo.contornos, x + nx * lado * 0.4, z + nz * lado * 0.4, lado * 0.45)) {
      continue;
    }

    puestos++;
    const claro = azar() < 0.5;
    obra.macizo.cubo({
      x: x + origen.x,
      z: z + origen.z,
      ancho: lado,
      largo: lado,
      abajo: y - lado + origen.y,
      arriba: y + origen.y,
      lado: claro ? aclara(colorPared, 0.1 + azar() * 0.18) : oscurece(colorPared, azar() * 0.16),
      tapa: aclara(colorPared, 0.22),
      giro: Math.atan2(-nz, nx)
    });
  }
}

/** Preguntas sobre el lugar que queda alrededor de los hoyos */
export interface Alrededor {
  /** ¿Entra algo de ese radio sin tocar la cancha ni lo que ya está puesto? */
  libre: (x: number, z: number, r: number) => boolean;
  /** ¿Taparía lo que mira la cámara? */
  estorba: (x: number, z: number) => boolean;
}

/** Por dónde mira la cámara: detrás de la salida y de cada tramo hasta el hoyo. Ahí no va público que la tape */
function vistasDeCamara(obra: Obra) {
  return obra.lugares.flatMap(({ mundo, origen }) => {
    const vistas: { x: number; z: number; dx: number; dz: number; ancho: number }[] = [];
    let { x, z } = mundo.salida;
    for (let i = 0; i < 16 && !Number.isNaN(suelo(mundo, x, z)); i++) {
      const a = haciaHoyo(mundo, { x, z });
      const dx = Math.cos(a);
      const dz = -Math.sin(a);
      vistas.push({ x: x + origen.x, z: z + origen.z, dx, dz, ancho: i ? 2.6 : 4.6 });
      if (mundo.hoyos.some(copa => Math.hypot(copa.x - x, copa.z - z) < 2)) {
        break;
      }

      x += dx * 2;
      z += dz * 2;
    }

    return vistas;
  });
}

/** Junta lo que ya está puesto y desde dónde mira la cámara, para saber dónde entra algo nuevo sin tapar nada */
export function mirarAlrededor(obra: Obra): Alrededor {
  const vistas = vistasDeCamara(obra);
  return {
    libre: (x, z, r) =>
      obra.lugares.every(({ mundo, origen }) => {
        const [u, v] = [x - origen.x, z - origen.z];
        return (
          !bordeCerca(mundo.contornos, u, v, r) &&
          !mundo.contornos.some(contorno => adentro(contorno, u, v)) &&
          mundo.ventiladores.every(
            ventilador => Math.hypot(ventilador.x + origen.x - x, ventilador.z + origen.z - z) > r + 1
          )
        );
      }) && obra.ocupado.every(q => Math.hypot(q.x - x, q.z - z) > r + q.r),
    estorba: (x, z) =>
      vistas.some(v => {
        const atras = (v.x - x) * v.dx + (v.z - z) * v.dz;
        const alCostado = Math.abs((x - v.x) * v.dz - (z - v.z) * v.dx);
        const esLaSalida = v.ancho > 3;
        return atras > (esLaSalida ? -3 : 1) && atras < (esLaSalida ? 13 : 10) && alCostado < v.ancho;
      })
  };
}

/** Pilares con público cerca de la salida y de la bandera. gente: 0 nadie, 1 lo normal */
export function ponerPilaresConPublico(obra: Obra, { libre, estorba }: Alrededor, gente: number) {
  const { azar, tema } = obra;
  obra.lugares.forEach(({ mundo, origen }, k) => {
    const cuantos = Math.round((k % 2 ? 1 : 2) * gente);
    let puestos = 0;
    for (let intento = 0; intento < 160 && puestos < cuantos; intento++) {
      const a = azar() * TAU;
      const cerca = intento % 2 ? mundo.salida : mundo.hoyos[0];
      const d = 6 + azar() * 8;
      const x = cerca.x + origen.x + Math.cos(a) * d;
      const z = cerca.z + origen.z + Math.sin(a) * d;
      if (!libre(x, z, 2.7) || estorba(x, z)) {
        continue;
      }

      puestos++;
      const y = origen.y + cerca.y - 0.4 + azar() * 1.4;
      ponerPilar(obra, { x, y, z }, tema.mono[(k + puestos) % 3], 0.09);
    }
  });
}

interface Isla {
  x: number;
  y: number;
  z: number;
  ancho: number;
  largo: number;
  numero: number;
  lejos: boolean;
}

/** Lugares para la gente en una isla: separados, lejos del borde y sin tapar ninguna salida */
function poblar(obra: Obra, isla: Isla, estorba: Alrededor['estorba']) {
  const { azar } = obra;
  const { y, numero, lejos, ancho, largo } = isla;
  const lugares: Sitio[] = [];
  const cuantos = Math.min(5, 1 + (((ancho * largo) / 9) | 0));
  for (let intento = 0; intento < 40 && lugares.length < cuantos; intento++) {
    const x = isla.x + (azar() - 0.5) * (ancho - 1.9);
    const z = isla.z + (azar() - 0.5) * (largo - 1.9);
    if (estorba(x, z) || lugares.some(q => Math.hypot(q.x - x, q.z - z) < 2.1)) {
      continue;
    }

    lugares.push({ x, y, z, isla: numero, lejos });
  }

  obra.sitios.push(...lugares);
}

/** Cubos que salen de los costados de una isla de fondo */
function ponerSalientesDeIsla(obra: Obra, { x, y, z, ancho, largo }: Isla, lado: string) {
  const { azar } = obra;
  for (let s = 0; s < 4; s++) {
    const e = 0.8 + azar() * 1.4;
    const costado = (azar() * 4) | 0;
    const corrido = (azar() - 0.5) * ((costado % 2 ? ancho : largo) - e);
    const [cx, cz] = [
      [ancho / 2, corrido],
      [corrido, largo / 2],
      [-ancho / 2, corrido],
      [corrido, -largo / 2]
    ][costado];
    obra.macizo.cubo({
      x: x + cx,
      z: z + cz,
      ancho: e,
      largo: e,
      abajo: y - 2 - azar() * 7 - e,
      arriba: y - 1.5 - azar() * 3,
      lado,
      tapa: aclara(lado, 0.2)
    });
  }
}

/** Bloques gigantes de fondo: los primeros cerca de la cancha, los demás lejos. Arriba llevan un edificio o gente */
export function ponerIslasDeFondo(obra: Obra, { libre, estorba }: Alrededor, am?: Ambientacion) {
  if (obra.solo || obra.aero || obra.tema.pueblo) {
    return;
  }

  const { azar, tema, centro, radio, caja } = obra;
  const cuantas = Math.round(15 * (am?.torres ?? 1));
  const intentos = 700 * Math.max(1, cuantas / 15);
  let puestas = 0;
  for (let intento = 0; intento < intentos && puestas < cuantas; intento++) {
    const lejos = puestas > 6;
    const x = lejos
      ? centro.x + (azar() - 0.5) * radio * 4.4
      : caja.x0 - 14 + azar() * (caja.x1 - caja.x0 + 28);
    const z = lejos
      ? centro.z + (azar() - 0.5) * radio * 4.4
      : caja.z0 - 14 + azar() * (caja.z1 - caja.z0 + 28);
    const ancho = 3 + azar() * (lejos ? 12 : 5);
    const largo = 3 + azar() * (lejos ? 12 : 5);
    const r = Math.hypot(ancho, largo) / 2;
    if (!libre(x, z, r + 2.6)) {
      continue;
    }

    puestas++;
    obra.ocupado.push({ x, z, r: r + 1 });
    const y = lejos ? -3 + azar() * 7 : -2.5 + azar() * 3;
    const lado = tema.mono[puestas % 3];
    const isla: Isla = { x, y, z, ancho, largo, numero: puestas, lejos };
    const torre = {
      x,
      z,
      ancho,
      largo,
      abajo: y - 44,
      arriba: y,
      lado,
      tapa: aclara(lado, 0.22),
      canto: 0.12,
      ventanas: tema.anime
    };
    obra.macizo.cubo(torre);
    if (tema.navidad) {
      ponerCintas(obra, torre, puestas);
    }

    const entraEdificio = tema.fondo && Math.min(ancho, largo) > 5 && !estorba(x, z);
    const edificio = entraEdificio ? tema.fondo![(azar() * tema.fondo!.length) | 0] : '';
    if (edificio) {
      const e = Math.min(1.15, Math.min(ancho, largo) / 2 / ADORNOS[edificio].radio);
      obra.adornos.push({
        id: edificio,
        variante: (azar() * 5) | 0,
        x,
        y,
        z,
        giro: Math.atan2(centro.x - x, centro.z - z),
        escala: [e, e, e]
      });
    } else if (am?.gente ?? 1) {
      poblar(obra, isla, estorba);
    }

    ponerSalientesDeIsla(obra, isla, lado);
  }
}
