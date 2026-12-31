/* Ramitas, flores y pastos sueltos. Cada árbol se arma con muchas de estas láminas. Van en grises: el juego les pone el
   color. Son ocho casilleros: arriba hojas, hojas, flores y flores de cerezo sueltas; abajo pastos, pastos, florcitas y juncos */
import { gris, lienzo, Pincel, type Lienzo } from './pincel';

const CASILLERO = 512;
/** Lo que se deja vacío en cada borde, para que un dibujo no se meta en el de al lado */
const MARGEN = 14;

type Dibujo = (c: Lienzo, tirar: () => number) => void;
const entre = (tirar: () => number, desde: number, hasta: number) => desde + tirar() * (hasta - desde);

/** Una hoja con punta. (x, y): donde nace */
function hoja(c: Lienzo, x: number, y: number, largo: number, ancho: number, giro: number, claro: number) {
  c.save();
  c.translate(x, y);
  c.rotate(giro);
  c.fillStyle = gris(claro);
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(largo * 0.4, -ancho, largo, 0);
  c.quadraticCurveTo(largo * 0.4, ancho, 0, 0);
  c.fill();
  c.restore();
}

/** Una flor de cinco pétalos, vista de cualquier lado */
function florcita(c: Lienzo, x: number, y: number, radio: number, giro: number, claro: number) {
  c.save();
  c.translate(x, y);
  c.rotate(giro);
  c.scale(1, 0.72);
  c.fillStyle = gris(claro);
  for (let i = 0; i < 5; i++) {
    c.beginPath();
    c.ellipse(
      Math.cos(i * 1.257) * radio * 0.56,
      Math.sin(i * 1.257) * radio * 0.56,
      radio * 0.52,
      radio * 0.42,
      i * 1.257,
      0,
      7
    );
    c.fill();
  }

  c.restore();
}

/** Un racimo: lo de atrás en sombra y bien tupido, lo de adelante a la luz y más ralo, cargado para arriba y la izquierda */
function racimo(
  poner: (c: Lienzo, tirar: () => number, x: number, y: number, afuera: number, claro: number) => void
): Dibujo {
  return (c, tirar) => {
    const medio = CASILLERO / 2;
    const CAPAS = [
      { cuantas: 260, lejos: 0.35, claro: [0.02, 0.22], corre: 0.02 },
      { cuantas: 170, lejos: 0.37, claro: [0.3, 0.5], corre: -0.01 },
      { cuantas: 120, lejos: 0.32, claro: [0.56, 0.74], corre: -0.045 },
      { cuantas: 70, lejos: 0.26, claro: [0.84, 1], corre: -0.085 }
    ];
    // el racimo no es un círculo: son cuatro o cinco bultos
    const bultos = Array.from({ length: 6 }, (_, i) => ({
      a: i * 1.05 + entre(tirar, -0.3, 0.3),
      r: entre(tirar, 0.1, 0.2)
    }));
    for (const { cuantas, lejos, claro, corre } of CAPAS) {
      for (let i = 0; i < cuantas; i++) {
        const bulto = bultos[Math.floor(tirar() * bultos.length)];
        const a = tirar() * Math.PI * 2;
        const d = Math.sqrt(tirar()) * lejos * 0.55;
        const x = medio + (Math.cos(bulto.a) * bulto.r + Math.cos(a) * d + corre) * CASILLERO;
        const y = medio + (Math.sin(bulto.a) * bulto.r + Math.sin(a) * d + corre * 1.2) * CASILLERO;
        poner(c, tirar, x, y, Math.atan2(y - medio, x - medio), entre(tirar, claro[0], claro[1]));
      }
    }
  };
}

const deHojas = (largo: number, ancho: number) =>
  racimo((c, tirar, x, y, afuera, claro) => {
    const l = largo * entre(tirar, 0.7, 1.25);
    hoja(c, x, y, l, l * ancho, afuera + entre(tirar, -1.1, 1.1), claro);
  });
const deFlores = racimo((c, tirar, x, y, _, claro) =>
  florcita(c, x, y, entre(tirar, 10, 19), tirar() * 7, claro)
);

/** Un penacho de pasto: muchas hojas finas que nacen de abajo y se abren */
const penacho =
  (cuantas: number, grueso: number, abre: number, conFlor = false): Dibujo =>
  (c, tirar) => {
    for (let i = 0; i < cuantas; i++) {
      const adelante = i / cuantas;
      const u = entre(tirar, -1, 1);
      const x = CASILLERO * (0.5 + u * 0.3);
      const alto = CASILLERO * entre(tirar, 0.42, 0.93) * (1 - Math.abs(u) * 0.34);
      const punta = Math.max(
        6,
        Math.min(CASILLERO - 6, x + (u * abre + entre(tirar, -0.13, 0.13)) * CASILLERO)
      );
      const ancho = grueso * entre(tirar, 0.6, 1.2);
      // la claridad máxima queda para las flores: el juego las reconoce por eso
      const claro = Math.min(conFlor ? 0.82 : 1, 0.04 + adelante * 0.62 + tirar() * 0.3);
      const pintura = c.createLinearGradient(0, CASILLERO, 0, CASILLERO - alto);
      pintura.addColorStop(0, gris(claro * 0.3));
      pintura.addColorStop(0.5, gris(claro * 0.8));
      pintura.addColorStop(1, gris(claro));
      c.fillStyle = pintura;
      c.beginPath();
      c.moveTo(x - ancho, CASILLERO - 2);
      c.quadraticCurveTo(x - ancho * 0.6, CASILLERO - alto * 0.62, punta, CASILLERO - alto);
      c.quadraticCurveTo(x + ancho * 0.8, CASILLERO - alto * 0.56, x + ancho, CASILLERO - 2);
      c.fill();
      if (conFlor && i % 6 === 5) {
        florcita(c, punta, CASILLERO - alto, entre(tirar, 12, 20), tirar() * 7, 1);
      }
    }
  };

/** Pétalos sueltos, para que el borde de la copa no sea parejo */
const sueltos: Dibujo = (c, tirar) => {
  deFlores(c, tirar);
  for (let i = 0; i < 60; i++) {
    const a = tirar() * 7;
    const d = CASILLERO * entre(tirar, 0.3, 0.45);
    hoja(
      c,
      CASILLERO / 2 + Math.cos(a) * d,
      CASILLERO / 2 + Math.sin(a) * d,
      17,
      7,
      tirar() * 7,
      entre(tirar, 0.4, 1)
    );
  }
};

const DIBUJOS: Dibujo[] = [
  deHojas(46, 0.3),
  deHojas(36, 0.44),
  deFlores,
  sueltos,
  penacho(130, 7, 0.17),
  penacho(80, 6, 0.24),
  penacho(75, 5, 0.16, true),
  penacho(46, 10, 0.08)
];

export function pintarPlantas(): HTMLCanvasElement {
  const hoja8 = lienzo(CASILLERO * 4, CASILLERO * 2);
  DIBUJOS.forEach((dibujar, i) => {
    const p = new Pincel(lienzo(CASILLERO, CASILLERO), 300 + i * 17);
    dibujar(p.c, p.tirar);
    const util = CASILLERO - MARGEN * 2;
    // los pastos apoyan justo en el borde de abajo
    const abajo = i > 3 ? MARGEN : 0;
    const x = (i % 4) * CASILLERO + MARGEN;
    const y = Math.floor(i / 4) * CASILLERO + MARGEN + abajo;
    hoja8.drawImage(p.c.canvas, x, y, util, util);
  });
  return hoja8.canvas;
}
