/* Los cúmulos de verano que dan toda la vuelta al cielo. Se pintan en grises, de sombra a luz: el color se lo pone el juego
   según la hora. La transparencia dice dónde hay nube */
import { gris, lienzo, Pincel } from './pincel';

/** Se pinta con las proporciones verdaderas y se guarda más angosto: a lo ancho hace falta menos detalle */
const ANCHO = 6528;
const ALTO = 768;
const GUARDADO = 4096;

/** El sol está arriba a la izquierda */
const SOL = { x: -0.55, y: -0.83 };

/** Un copete: primero el cuerpo a media luz, después la panza en sombra y al final la luz, con los toques más blancos arriba */
function copete(p: Pincel, x: number, y: number, r: number, fondo: number) {
  const toque = (lejos: number, chico: number, grande: number, claro: number, carga: number, corre = 0) => {
    const a = p.tirar() * Math.PI * 2;
    const d = Math.sqrt(p.tirar()) * r * lejos;
    const t = r * p.entre(chico, grande) * 2;
    p.dar({
      x: x + Math.cos(a) * d + SOL.x * r * corre,
      y: y + Math.sin(a) * d * 0.9 + SOL.y * r * corre,
      largo: t,
      ancho: t * p.entre(0.75, 1),
      giro: p.entre(-0.5, 0.5),
      color: gris(claro),
      carga,
      punta: true
    });
  };

  for (let i = 0; i < 12; i++) {
    toque(0.62, 0.45, 0.62, 0.5 - fondo * 0.16, 0.95);
  }

  for (let i = 0; i < 7; i++) {
    toque(0.55, 0.3, 0.5, 0.25 - fondo * 0.05, 0.4, -0.42);
  }

  for (let i = 0; i < 9; i++) {
    toque(0.5, 0.3, 0.5, 0.78 - fondo * 0.16, 0.7, 0.24);
  }

  for (let i = 0; i < 9; i++) {
    toque(0.42, 0.16, 0.34, 0.98 - fondo * 0.12, 0.85, 0.46);
  }
}

/** Una nube entera: montones de copetes, de atrás para adelante. Los de atrás llegan más alto */
function cumulo(p: Pincel, medio: number, base: number, ancho: number, alto: number) {
  const filas = 6;
  for (let fila = 0; fila < filas; fila++) {
    const cerca = fila / (filas - 1);
    const cuantos = Math.round((ancho / alto) * 3.4 + 4 + cerca * 4);
    for (let i = 0; i < cuantos; i++) {
      const u = p.entre(-1, 1);
      // la silueta: una torre corrida del medio y dos hombros
      const perfil = Math.max(
        Math.exp(-(((u + 0.16) / 0.34) ** 2)),
        0.62 * Math.exp(-(((u - 0.42) / 0.3) ** 2)),
        0.42 * Math.exp(-(((u + 0.66) / 0.26) ** 2))
      );
      const hasta = alto * perfil * (1 - cerca * 0.72);
      const r = alto * p.entre(0.09, 0.19) * (0.72 + 0.5 * perfil);
      copete(p, medio + u * ancho * 0.5, base - Math.max(0, hasta - r) * p.entre(0.72, 1), r, 1 - cerca);
    }
  }

  // la panza chata, deshecha en pinceladas a lo ancho
  for (let i = 0; i < 46; i++) {
    const u = p.entre(-0.56, 0.56);
    p.dar({
      x: medio + u * ancho,
      y: base + p.entre(-0.05, 0.1) * alto,
      largo: ancho * p.entre(0.12, 0.3),
      ancho: alto * p.entre(0.05, 0.1),
      giro: p.entre(-0.03, 0.03),
      color: gris(p.entre(0.12, 0.42)),
      carga: 0.6
    });
  }
}

export function pintarNubes(): HTMLCanvasElement {
  const p = new Pincel(lienzo(ANCHO, ALTO), 77, { enX: true });
  // hilachas altas, casi transparentes
  for (let grupo = 0; grupo < 16; grupo++) {
    const x = p.entre(0, ANCHO);
    const y = p.entre(20, ALTO * 0.5);
    const giro = p.entre(-0.14, 0.06);
    for (let i = 0; i < 16; i++) {
      p.dar({
        x: x + p.entre(-260, 260),
        y: y + p.entre(-26, 26),
        largo: p.entre(140, 420),
        ancho: p.entre(8, 30),
        giro,
        color: gris(0.95),
        carga: p.entre(0.08, 0.3)
      });
    }
  }

  // [medio, base, ancho, alto], en partes del ancho y del alto. Las grandes, donde mira la cámara al empezar los hoyos
  const NUBES = [
    [0.05, 0.78, 0.075, 0.3],
    [0.17, 0.84, 0.13, 0.62],
    [0.285, 0.9, 0.09, 0.32],
    [0.39, 0.86, 0.1, 0.44],
    [0.5, 0.8, 0.07, 0.24],
    [0.62, 0.86, 0.14, 0.7],
    [0.735, 0.92, 0.1, 0.36],
    [0.82, 0.8, 0.08, 0.36],
    [0.93, 0.88, 0.11, 0.5]
  ];
  for (const [medio, base, ancho, alto] of NUBES) {
    cumulo(p, medio * ANCHO, base * ALTO, ancho * ANCHO, alto * ALTO);
  }

  // una fila de nubes bajas y lejanas, sobre el horizonte
  for (let i = 0; i < 26; i++) {
    cumulo(
      p,
      ((i + p.entre(0.1, 0.9)) / 26) * ANCHO,
      ALTO * p.entre(0.95, 1),
      p.entre(200, 420),
      p.entre(46, 96)
    );
  }

  const angosto = lienzo(GUARDADO, ALTO);
  angosto.imageSmoothingQuality = 'high';
  angosto.drawImage(p.c.canvas, 0, 0, GUARDADO, ALTO);
  return angosto.canvas;
}
