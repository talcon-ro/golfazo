/* Las manijas de la pieza elegida, y la medida que se está cambiando */

import { con } from '../../mapas/piezas';
import type { Editor } from '../editor';
import { r2, type Manija, type GestoManija } from '../tipos';
import { BLANCO, dibujarRedondel, dibujarRotulo, ELEGIDO, TINTA } from './pincel';

const RADIO: Partial<Record<Manija['dibujo'], number>> = { mas: 9, punto: 11 };

/** Una manija: punto, flecha, giro o altura. `activa`: el mouse está encima o se la está moviendo */
export function dibujarAsa(ed: Editor, a: Manija, activa: boolean) {
  const c = ed.pincel;
  const elegida = a.dibujo === 'punto' && a.nombre === 'v' + ed.puntoElegido;
  const apagada = a.dibujo === 'mas' ? '#ffffffcc' : BLANCO;
  c.save();
  c.translate(a.pantallaX, a.pantallaY);
  dibujarRedondel(c, [0, 0, RADIO[a.dibujo] ?? 17], activa || elegida ? ELEGIDO : apagada, TINTA);
  c.strokeStyle = c.fillStyle = TINTA;
  c.lineCap = c.lineJoin = 'round';
  c.lineWidth = 3;
  ICONO[a.dibujo]?.(c, a.giro ?? 0);
  c.restore();
}

type Dibujar = (c: CanvasRenderingContext2D, angulo: number) => void;
/** Los vértices no llevan dibujo: son un círculo y nada más */
const ICONO: Partial<Record<Manija['dibujo'], Dibujar>> = {
  flecha: dobleFlecha,
  va: dobleFlecha,
  alto: c => dobleFlecha(c, -Math.PI / 2),
  gira: c => {
    c.beginPath();
    c.arc(0, 0, 7.5, -2.4, 1.6);
    c.stroke();
    punta(c, -1, 7.5, Math.PI, 5);
  },
  mas: c => {
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(-4, 0);
    c.lineTo(4, 0);
    c.moveTo(0, -4);
    c.lineTo(0, 4);
    c.stroke();
  }
};
function dobleFlecha(c: CanvasRenderingContext2D, angulo: number) {
  c.rotate(angulo);
  punta(c, 8, 0, 0);
  punta(c, -8, 0, Math.PI);
  c.beginPath();
  c.moveTo(-5, 0);
  c.lineTo(5, 0);
  c.stroke();
}
function punta(c: CanvasRenderingContext2D, x: number, y: number, angulo: number, tamano = 5.5) {
  c.save();
  c.translate(x, y);
  c.rotate(angulo);
  c.beginPath();
  c.moveTo(tamano, 0);
  c.lineTo(-tamano * 0.7, tamano * 0.85);
  c.lineTo(-tamano * 0.7, -tamano * 0.85);
  c.closePath();
  c.fill();
  c.restore();
}

/** Al lado del dedo. En modo fácil no hay números, salvo la altura */
export function dibujarMedida(ed: Editor, g: GestoManija) {
  const p = ed.pieza(g.pieza);
  if (!p || !ed.cursor || (ed.facil && g.manija !== 'alza')) {
    return;
  }

  const texto = MEDIDA[g.manija]?.(con(p));
  if (texto) {
    dibujarRotulo(ed, texto, ed.cursor);
  }
}
type Medida = (p: ReturnType<typeof con>) => string;
const largo: Medida = p => `${r2(p.la)}`;
const ancho: Medida = p => `${r2(p.an)}`;
const MEDIDA: Partial<Record<string, Medida>> = {
  fin: largo,
  ini: largo,
  largo,
  largo2: largo,
  punta0: largo,
  punta1: largo,
  ancho,
  anchoT: ancho,
  arco: p => `${r2(Math.abs(p.gr))}°`,
  gira: p => `${r2(((p.g % 360) + 360) % 360)}°`,
  rampa: p => `${p.su > 0 ? '+' : ''}${r2(p.su)}`,
  alza: p => `${r2(p.h)}`,
  radio: p => `${r2(p.r)}`,
  radio2: p => `${r2(p.ri)}`,
  tam: p => `×${r2(p.s)}`,
  salto: p => `${r2(p.al)}`,
  va: p => `${r2(p.rx)} ; ${r2(p.rv)}`
};
