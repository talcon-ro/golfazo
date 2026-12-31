/* Dibuja los planos de todos los hoyos en un HTML, para revisar el diseño: npm run planos -- salida.html [cancha]
   Cada plano se ve de arriba, con la salida abajo. En estos dibujos (SVG) la medida es el metro */

import { writeFileSync } from 'node:fs';
import { CANCHAS } from '../../src/canchas/indice';
import type { DatosHoyo, Piso } from '../../src/canchas/tipos';
import type { V3 } from '../../src/comun/tipos';
import { compilar } from '../../src/mundo/compilar';
import { distNav } from '../../src/mundo/navegar';
import type { Mundo, Pared } from '../../src/mundo/tipos';

/** El tamaño más grande de un plano, en píxeles, y los metros libres que le quedan a cada lado */
const ANCHO_EN_PANTALLA = 520;
const ALTO_EN_PANTALLA = 470;
const MARGEN = 3;
const COLORES_DE_PORTAL = ['#f0f', '#fa0', '#0f0', '#0ff'];
const ESTILO = `<style>
  body { margin: 0; background: #223; color: #fff; font: 14px sans-serif; display: flex; flex-wrap: wrap; gap: 6px; padding: 6px }
  figure { margin: 0; background: #334; padding: 4px }
  svg { display: block }
</style>`;

const [, , archivo = 'planos.html', soloEsta] = process.argv;

function planoDe(datos: DatosHoyo, i: number): string {
  let mundo: Mundo;
  try {
    mundo = compilar(datos);
  } catch (error) {
    console.log(`${datos.nombre}: ${error}`);
    return `<figure>${datos.nombre}: ${error}</figure>`;
  }

  const { x0, x1, z0, z1 } = marcoDe(datos, mundo);
  const ancho = x1 - x0 + MARGEN * 2;
  const alto = z1 - z0 + MARGEN * 2;
  const escala = Math.min(ANCHO_EN_PANTALLA / ancho, ALTO_EN_PANTALLA / alto);
  const metros = distNav(mundo.nav, mundo.salida.x, mundo.salida.z).toFixed(0);
  return `<figure>
    <svg width="${ancho * escala}" height="${alto * escala}" viewBox="${x0 - MARGEN} ${z0 - MARGEN} ${ancho} ${alto}">
      ${[...torres(datos), ...pisosYParedes(mundo), ...mecanismos(mundo), ...loDemas(mundo), ...adornos(datos)].join('\n')}
    </svg>
    ${i + 1} ${datos.nombre} · par ${datos.par} · ${metros} metros
  </figure>`;
}
/** Lo que ocupan la cancha y sus torres */
function marcoDe(datos: DatosHoyo, { caja }: Mundo) {
  const marco = { ...caja };
  for (const [x, v, ancho, largo] of datos.torres ?? []) {
    const radio = Math.max(ancho, largo) / 2;
    marco.x0 = Math.min(marco.x0, x - radio);
    marco.x1 = Math.max(marco.x1, x + radio);
    marco.z0 = Math.min(marco.z0, -v - radio);
    marco.z1 = Math.max(marco.z1, -v + radio);
  }

  return marco;
}

/* ---------- las formas ---------- */
const enGrados = (dx: number, dz: number) => (Math.atan2(dz, dx) * 180) / Math.PI;
const enSuLugar = (x: number, z: number, grados: number) =>
  `transform="translate(${x} ${z}) rotate(${grados})"`;
const circulo = ({ x, z }: { x: number; z: number }, radio: number, pinta: string) =>
  `<circle cx="${x}" cy="${z}" r="${radio}" ${pinta}/>`;
const linea = (x1: number, z1: number, x2: number, z2: number, pinta: string) =>
  `<line x1="${x1}" y1="${z1}" x2="${x2}" y2="${z2}" ${pinta}/>`;
const rectangulo = (ancho: number, largo: number, pinta: string) =>
  `<rect x="${-ancho / 2}" y="${-largo / 2}" width="${ancho}" height="${largo}" ${pinta}/>`;
const poligono = (puntas: number[][], pinta: string) =>
  `<polygon points="${puntas.map(([x, z]) => `${x.toFixed(2)},${z.toFixed(2)}`).join(' ')}" ${pinta}/>`;

/* ---------- las partes del plano, de abajo hacia arriba ---------- */
const torres = (datos: DatosHoyo) =>
  (datos.torres ?? []).map(([x, v, ancho, largo, , grados]) =>
    rectangulo(ancho, largo, `fill="#8c4a" stroke="#8c4" stroke-width=".1" ${enSuLugar(x, -v, -grados)}`)
  );

const pisosYParedes = (mundo: Mundo) => [
  ...mundo.contornos.map((contorno, i) =>
    poligono(
      contorno.map(({ x, z }) => [x, z]),
      `fill="${colorDeAltura(contorno)}" fill-opacity="${seNota(mundo.datos.pisos[i])}" stroke="#0003" stroke-width=".04"`
    )
  ),
  ...mundo.paredes.map(pared => poligono(bordeDe(pared), 'fill="#fff" stroke="#222" stroke-width=".05"')),
  ...mundo.cajas.map(caja => poligono(caja.esquinas, `fill="${caja.muro ? '#fff' : '#f95'}"`)),
  ...mundo.bumpers.map(bumper => circulo(bumper, 0.52, 'fill="#f33"'))
];
/** Los fantasma van más apagados, y los falsos casi no están */
function seNota({ i: fantasma, n: falso }: Piso): number {
  if (falso) {
    return 0.08;
  }

  return fantasma ? 0.4 : 1;
}
/** Cuanto más alto el piso, más claro y más verde */
function colorDeAltura(contorno: V3[]): string {
  const altura = contorno.reduce((suma, { y }) => suma + y, 0) / contorno.length;
  return `hsl(${190 - altura * 28} 60% ${46 + altura * 6}%)`;
}
/** Va por el lado de adentro de la pared y vuelve por el de afuera */
function bordeDe({ adentroX, adentroZ, afueraX, afueraZ, cerrada }: Pared): number[][] {
  const adentro = adentroX.map((x, i) => [x, adentroZ[i]]);
  const afuera = afueraX.map((x, i) => [x, afueraZ[i]]);
  const cierre = cerrada ? [adentro[0], afuera[0]] : [];
  return [...adentro, ...cierre, ...afuera.reverse()];
}

const mecanismos = (mundo: Mundo) => [
  ...mundo.trampolines.map(
    ({ x, z, destino }) =>
      circulo({ x, z }, 0.8, 'fill="#ff0"') +
      linea(x, z, destino.x, destino.z, 'stroke="#ff0" stroke-width=".12" stroke-dasharray=".4"')
  ),
  ...mundo.portales.map(
    ({ x, z, dx, dz, color }, i) =>
      circulo({ x, z }, 0.66, `fill="${COLORES_DE_PORTAL[color % COLORES_DE_PORTAL.length]}"`) +
      linea(x, z, x + dx * 1.4, z + dz * 1.4, 'stroke="#fff" stroke-width=".15"') +
      `<text x="${x}" y="${z}" font-size="1">${i}</text>`
  ),
  // el viento sale de un extremo del rectángulo; el acelerador es una flecha
  ...mundo.ventiladores.map(
    ({ x, z, dx, dz, ancho, largo }) =>
      `<rect x="0" y="${-ancho / 2}" width="${largo}" height="${ancho}" fill="#fff3" ${enSuLugar(x, z, enGrados(dx, dz))}/>`
  ),
  ...mundo.impulsos.map(
    ({ x, z, dx, dz, ancho, largo }) =>
      `<path d="M${-largo / 2},${-ancho / 2}L${largo / 2},0L${-largo / 2},${ancho / 2}z" fill="#fd0" ${enSuLugar(x, z, enGrados(dx, dz))}/>`
  ),
  ...mundo.aspas.map(aspa => circulo(aspa, aspa.largo, 'fill="#f003"')),
  ...mundo.moviles.map(
    ({ x, z, ancho, largo, giro, recorridoX, recorridoZ }) =>
      rectangulo(ancho, largo, `fill="#f0a" ${enSuLugar(x, z, (-giro * 180) / Math.PI)}`) +
      linea(x - recorridoX, z - recorridoZ, x + recorridoX, z + recorridoZ, 'stroke="#f0a" stroke-width=".2"')
  )
];

const loDemas = (mundo: Mundo) => [
  ...mundo.bloques.map(({ x, z }) =>
    rectangulo(0.6, 0.6, `fill="#fff" stroke="#000" stroke-width=".08" ${enSuLugar(x, z, 0)}`)
  ),
  ...mundo.hoyos.map(copa => circulo(copa, 0.5, 'fill="#000" stroke="#ff0" stroke-width=".15"')),
  circulo(mundo.salida, 0.35, 'fill="#fff" stroke="#000" stroke-width=".1"')
];

const adornos = (datos: DatosHoyo) =>
  (datos.adornos ?? []).map(
    ([id, x, v]) => `<text x="${x}" y="${-v}" font-size=".7" fill="#ff8" text-anchor="middle">${id}</text>`
  );

/* ---------- acá arranca ---------- */
const planos = CANCHAS.filter(cancha => !soloEsta || cancha.id === soloEsta).flatMap(cancha =>
  cancha.hoyos.map(planoDe)
);
writeFileSync(archivo, ESTILO + planos.join('\n'));
console.log(`${planos.length} planos en ${archivo}`);
