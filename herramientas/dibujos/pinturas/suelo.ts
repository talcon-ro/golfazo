/* Las tres texturas de pincel del suelo, una al lado de la otra: pasto, copas de árboles vistas de arriba y aguada. Van en
   grises y se pueden repetir sin que se note la unión. El juego las junta en una sola textura, una por canal */
import { gris, lienzo, Pincel } from './pincel';

const LADO = 512;

/** Pinceladas cortas y paradas. Los manchones grandes de luz y de sombra los pone el juego, así no se repiten */
function pasto(p: Pincel) {
  fondo(p, 0.45);
  for (let i = 0; i < 3000; i++) {
    p.dar({
      x: p.entre(0, LADO),
      y: p.entre(0, LADO),
      largo: p.entre(22, 50),
      ancho: p.entre(4, 11),
      giro: Math.PI / 2 + p.entre(-0.34, 0.34),
      color: gris(p.entre(0.08, 0.92)),
      carga: 0.8
    });
  }
}

/** Copas bien juntas: grupos de toques redondos, oscuros abajo y con la luz arriba a la izquierda */
function follaje(p: Pincel) {
  const CUADROS = 9;
  const paso = LADO / CUADROS;
  fondo(p, 0.06);
  for (let i = 0; i < CUADROS * CUADROS; i++) {
    const x = ((i % CUADROS) + p.entre(0.1, 0.9)) * paso;
    const y = (Math.floor(i / CUADROS) + p.entre(0.1, 0.9)) * paso;
    copa(p, x, y, paso * p.entre(0.62, 0.95));
  }
}

function copa(p: Pincel, x: number, y: number, r: number) {
  /** de a una mano de pintura: cuántos toques, cuán claros, hacia dónde se corren y su tamaño */
  const MANOS = [
    [24, 0.1, 0.18, 0.55],
    [20, 0.36, 0, 0.42],
    [14, 0.62, -0.2, 0.34],
    [8, 0.92, -0.36, 0.26]
  ];
  for (const [cuantos, claro, corre, tamano] of MANOS) {
    for (let k = 0; k < cuantos; k++) {
      const a = p.tirar() * 7;
      const d = Math.sqrt(p.tirar()) * r * (0.95 - Math.abs(corre));
      const t = r * tamano * p.entre(0.7, 1.3);
      p.dar({
        x: x + Math.cos(a) * d + corre * r,
        y: y + Math.sin(a) * d + corre * r,
        largo: t,
        ancho: t * p.entre(0.5, 0.9),
        giro: p.entre(0, 3.1),
        color: gris(claro + p.entre(-0.07, 0.07)),
        carga: 0.92
      });
    }
  }
}

/** Aguada: manchas grandes con el borde del pincel a la vista, para la piedra, la tierra y los pisos */
function aguada(p: Pincel) {
  fondo(p, 0.5);
  /** de a una mano de pintura, cada vez más fina: cuántas, su largo, su ancho y cuánto tapa */
  const MANOS = [
    [150, 230, 80, 0.45],
    [130, 130, 40, 0.42],
    [90, 60, 15, 0.35]
  ];
  for (const [cuantas, largo, ancho, carga] of MANOS) {
    for (let i = 0; i < cuantas; i++) {
      p.dar({
        x: p.entre(0, LADO),
        y: p.entre(0, LADO),
        largo: largo * p.entre(0.6, 1.3),
        ancho: ancho * p.entre(0.6, 1.3),
        giro: p.entre(-0.4, 0.4) + (p.tirar() < 0.3 ? 0.9 : 0),
        color: gris(p.entre(0.08, 0.92)),
        carga
      });
    }
  }
}

function fondo({ c }: Pincel, claro: number) {
  c.fillStyle = gris(claro);
  c.fillRect(0, 0, LADO, LADO);
}

export function pintarSuelo(): HTMLCanvasElement {
  const tira = lienzo(LADO * 3, LADO);
  [pasto, follaje, aguada].forEach((pintar, i) => {
    const p = new Pincel(lienzo(LADO, LADO), 900 + i, { enX: true, enY: true });
    pintar(p);
    tira.drawImage(p.c.canvas, i * LADO, 0);
  });
  return tira.canvas;
}
