/* Convierte un mapa del creador en cancha oficial.
     npm run oficial -- ruta/mapa.golfazo              lo revisa, lo juega con bots y lo suma al juego
     npm run oficial -- ruta/mapa.golfazo --probar     solo lo revisa, sin tocar nada
     npm run oficial -- ruta/mapa.golfazo --id nombre  elige el nombre interno (si no, sale del nombre del mapa)
     npm run oficial -- ruta/mapa.golfazo --igual      lo suma aunque haya algo para corregir
     npm run oficial -- --quitar nombre                lo saca del juego
     npm run oficial -- --rehacer                      vuelve a convertir todos desde su archivo original */

import { existsSync, readFileSync } from 'node:fs';
import { CANCHAS } from '../src/canchas/indice';
import { leer } from '../src/mapas/archivo';
import { canchaDe } from '../src/mapas/cancha';
import type { Mapa } from '../src/mapas/tipos';
import { borrarOficial, escribirIndice, guardarOficial, leerOriginal, oficiales } from './oficial/archivos';
import { revisarMapa, type Revision } from './oficial/revisar';

/* ---------- lo que se escribió en la terminal ---------- */
const palabras = process.argv.slice(2);
const pide = (opcion: string) => palabras.includes(`--${opcion}`);
/** La palabra que sigue a una opción: --id nombre → "nombre" */
const valorDe = (opcion: string) =>
  pide(opcion) ? palabras[palabras.indexOf(`--${opcion}`) + 1] : undefined;
const archivoPedido = palabras.find(
  (palabra, i) => !palabra.startsWith('--') && !['--id', '--quitar'].includes(palabras[i - 1])
);

/** Explica qué pasó y termina con error */
function cortar(texto: string): never {
  console.error(`✗ ${texto}`);
  process.exit(1);
}

/* ---------- una función por cada cosa que se puede pedir ---------- */
function quitar(id: string) {
  if (!oficiales().includes(id)) {
    cortar(`No hay ninguna cancha oficial "${id}". Están: ${oficiales().join(', ') || 'ninguna'}.`);
  }

  borrarOficial(id);
  escribirIndice();
  console.log(`✓ ${id} ya no está en el juego.`);
}

function rehacer() {
  for (const id of oficiales()) {
    guardarOficial(id, leerOriginal(id));
    console.log(`✓ ${id}`);
  }

  escribirIndice();
}

function sumar(archivo: string | undefined) {
  if (!archivo) {
    cortar('Falta el archivo: npm run oficial -- ruta/mapa.golfazo');
  }

  if (!existsSync(archivo)) {
    cortar(`No existe ${archivo}.`);
  }

  const texto = readFileSync(archivo, 'utf8');
  const mapa = leerOCortar(texto);
  const id = elegirId(mapa);
  const autor = mapa.autor ? `, de ${mapa.autor}` : '';
  const cuantos = mapa.hoyos.length;
  console.log(`${mapa.nombre}${autor}: ${cuantos} hoyo${cuantos > 1 ? 's' : ''}`);

  const revision = revisarMapa(mapa, canchaDe({ i: 0, m: mapa }));
  mostrar(revision);
  const estaBien = !revision.graves.length;
  if (pide('probar')) {
    console.log(
      estaBien ? '\n✓ Está listo para ser oficial.' : '\nHay cosas para corregir antes de sumarlo.'
    );
    process.exitCode = estaBien ? 0 : 1;
    return;
  }

  if (!estaBien && !pide('igual')) {
    cortar('No lo sumé. Corregilo en el creador, o sumalo como está con --igual.');
  }

  guardarOficial(id, texto);
  escribirIndice();
  console.log(`\n✓ ${mapa.nombre} ya es oficial (${id}), en "Canchas especiales". Ahora:`);
  console.log(`  npm test -- ${id}\n  npm run publicar`);
}

/* ---------- los pasos de sumar ---------- */
function leerOCortar(texto: string): Mapa {
  try {
    return leer(texto);
  } catch (error) {
    return cortar((error as Error).message);
  }
}

/** El nombre interno: el que se pidió con --id o el del mapa. No puede ser el de otra cancha */
function elegirId(mapa: Mapa): string {
  const id = comoId(valorDe('id') ?? mapa.nombre);
  if (!id) {
    cortar('El mapa no tiene nombre. Elegí uno con --id.');
  }

  const yaEsOficial = oficiales().includes(id);
  if (!yaEsOficial && CANCHAS.some(cancha => cancha.id === id)) {
    cortar(`"${id}" ya es una cancha del juego. Elegí otro nombre con --id.`);
  }

  if (yaEsOficial && !pide('probar')) {
    if (leer(leerOriginal(id)).id !== mapa.id && !pide('igual')) {
      cortar(`Ya hay otra cancha oficial "${id}". Elegí otro nombre con --id, o reemplazala con --igual.`);
    }

    console.log(`Actualizo la cancha oficial "${id}".`);
  }

  return id;
}

/** "Mi Mapa Ñandú" → "mi-mapa-nandu": sirve de nombre de archivo */
const comoId = (nombre: string) =>
  nombre
    // separa cada letra de su tilde, para sacar solo la tilde
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 30);

function mostrar({ leves, graves }: Revision) {
  for (const texto of leves) {
    console.log(`  ! ${texto}`);
  }

  for (const texto of graves) {
    console.log(`  ✗ ${texto}`);
  }
}

/* ---------- acá arranca ---------- */
if (pide('quitar')) {
  quitar(valorDe('quitar') ?? '');
} else if (pide('rehacer')) {
  rehacer();
} else {
  sumar(archivoPedido);
}
