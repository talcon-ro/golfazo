/* Dibuja las fichas de la paleta del creador, todas en una sola imagen (la arma fichas.ts) */

import { NIVELES } from '../../src/configuracion/niveles';
import * as THREE from 'three';
import { TEMAS } from '../../src/configuracion/colores/canchas';
import type { Tema } from '../../src/configuracion/colores/tema';
import { COLS, FICHAS, LADO } from '../../src/editor/paleta';
import { ADORNOS } from '../../src/escena/adornos/adornos';
import { Escena } from '../../src/escena/escena';
import { entornoDe } from '../../src/fisica/entorno';
import { aDatos } from '../../src/mapas/aDatos';
import { esCamino } from '../../src/mapas/piezas';
import type { Pieza } from '../../src/mapas/tipos';
import { compilar } from '../../src/mundo/compilar';
import type { Mundo } from '../../src/mundo/tipos';
import { pedirLaminas } from '../../src/escena/anime/laminas';
import { centrar, encuadrar, HORA_DE_LA_FOTO, pisoPara } from './encuadre';
import '@fontsource/bungee/latin-400.css';

/** Se dibujan al doble y se achican al final, para que los bordes queden suaves */
const GRANDE = LADO * 2;
const FONDO = '#b4cbf2';
const TEMA: Tema = { ...TEMAS.plaza, cielo: [FONDO, FONDO], fuerzaSol: 2.7, ambiente: 0.85 };
const CLIMA = { hora: 'dia', torres: 0, gente: 1, bicho: false, musica: 0, sucesos: [], cada: 40 } as const;

await Promise.all([document.fonts.load('40px Bungee'), pedirLaminas()]);
const escena = new Escena(document.querySelector('canvas')!);
escena.ponerDetalle(NIVELES.alto);
/** Corta la torre de abajo de la pieza: en la ficha no hace falta */
const corte = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

const hoja = document.createElement('canvas');
hoja.width = COLS * GRANDE;
hoja.height = Math.ceil(FICHAS.length / COLS) * GRANDE;
const pincel = hoja.getContext('2d')!;
pincel.fillStyle = FONDO;
pincel.fillRect(0, 0, hoja.width, hoja.height);

/** Dibuja la ficha en su lugar de la hoja y devuelve cuál es */
async function ficha(i: number): Promise<string> {
  const { id, tipo: t, medidas: p } = FICHAS[i];
  const pieza = { i: 1, t, x: 0, v: 0, h: 0, g: 0, ...structuredClone(p) } as Pieza;
  if (pieza.t === 'viento') {
    pieza.fz = 0;
  }

  if (esCamino(pieza)) {
    centrar(pieza);
  }

  const piso = pisoPara(pieza);
  const mundo = mostrar(piso ? [piso, pieza] : [pieza], pieza, id, i);
  recortar(pieza);
  escena.cam.libre = encuadrar(pieza, id);
  ponerEnHora(pieza, mundo);
  await pegar(escena.foto(GRANDE, GRANDE, 0.95), i);
  return id;
}

function mostrar(piezas: Pieza[], pieza: Pieza, id: string, i: number): Mundo {
  const datos = aDatos({ nombre: '', par: 3, piezas }, true);
  if (pieza.mas) {
    // la copa que suma muestra su cartel de frente y va sin bandera
    datos.salida = [0, -1];
  }

  const mundo = compilar(datos, true);
  escena.cargar({
    mundos: [mundo],
    hoyo: 0,
    cancha: {
      id: 'x',
      nombre: '',
      lema: '',
      hoyos: [],
      tema: id === 'a-mando' ? { ...TEMA, cielo: ['#f4f7ff', '#f4f7ff'] } : TEMA,
      clima: { ...CLIMA, sucesos: [] }
    },
    clave: 'f' + i,
    semilla: 1,
    solo: true
  });
  if (pieza.mas) {
    escena.campo!.ocultarBanderas();
  }

  return mundo;
}
function recortar(pieza: Pieza) {
  corte.constant = esCamino(pieza) || pieza.t === 'torre' ? 1.1 : 0.45;
  const entera = pieza.t === 'adorno' || pieza.t === 'gente';
  escena.imagen.renderer.clippingPlanes = entera ? [] : [corte];
}
/** Lo que se mueve se dibuja en un momento en que se entienda qué es */
function ponerEnHora(pieza: Pieza, mundo: Mundo) {
  const anima = pieza.t === 'adorno' ? ADORNOS[pieza.q!].anima : undefined;
  escena.reloj = anima === 'vapor' ? 2.5 : HORA_DE_LA_FOTO;
  if (anima === 'flota') {
    escena.reloj = 0;
  }

  const entorno = entornoDe(mundo);
  entorno.t = pieza.t === 'movil' ? 1 : 0.6;
  escena.poderes.actualizar(entorno, 3);
  escena.poderes.actualizar(entorno, 0.3);
}
async function pegar(foto: string, i: number) {
  const dibujo = new Image();
  dibujo.src = foto;
  await dibujo.decode();
  pincel.drawImage(dibujo, (i % COLS) * GRANDE, Math.floor(i / COLS) * GRANDE);
}

/** La hoja terminada, a una vez y media el tamaño con que se ve en la paleta */
function imagen(): string {
  const final = document.createElement('canvas');
  final.width = (hoja.width / 2) * 1.5;
  final.height = (hoja.height / 2) * 1.5;
  const x = final.getContext('2d')!;
  x.imageSmoothingQuality = 'high';
  x.drawImage(hoja, 0, 0, final.width, final.height);
  return final.toDataURL('image/webp', 0.86);
}

Object.assign(window, { ficha, imagen, total: FICHAS.length });
document.title = 'listo';
