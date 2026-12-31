/* Las manijas de la pieza elegida, y la medida que se está cambiando */

import { con } from '../../mapas/piezas';
import type { Editor } from '../editor';
import { r2, type Manija, type GestoManija } from '../tipos';
import { BLANCO, dibujarRedondel, dibujarRotulo, ELEGIDO, TINTA } from './pincel';

const RADIO: Partial<Record<Manija['dibujo'], number>> = { mas: 9, punto: 11 };

/** Una manija: punto, flecha, giro o altura. `activa`: el mouse está encima o se la está moviendo */
export function dibujarAsa(ed: Editor, manija: Manija, activa: boolean) {
  const pincel = ed.pincel;
  const elegida = manija.dibujo === 'punto' && manija.nombre === 'v' + ed.puntoElegido;
  const apagada = manija.dibujo === 'mas' ? '#ffffffcc' : BLANCO;
  pincel.save();
  pincel.translate(manija.pantallaX, manija.pantallaY);
  dibujarRedondel(pincel, [0, 0, RADIO[manija.dibujo] ?? 17], activa || elegida ? ELEGIDO : apagada, TINTA);
  pincel.strokeStyle = pincel.fillStyle = TINTA;
  pincel.lineCap = pincel.lineJoin = 'round';
  pincel.lineWidth = 3;
  ICONO[manija.dibujo]?.(pincel, manija.giro ?? 0);
  pincel.restore();
}

type Dibujar = (pincel: CanvasRenderingContext2D, angulo: number) => void;
/** Los vértices no llevan dibujo: son un círculo y nada más */
const ICONO: Partial<Record<Manija['dibujo'], Dibujar>> = {
  flecha: dobleFlecha,
  va: dobleFlecha,
  alto: pincel => dobleFlecha(pincel, -Math.PI / 2),
  gira: pincel => {
    pincel.beginPath();
    pincel.arc(0, 0, 7.5, -2.4, 1.6);
    pincel.stroke();
    punta(pincel, -1, 7.5, Math.PI, 5);
  },
  mas: pincel => {
    pincel.lineWidth = 2.5;
    pincel.beginPath();
    pincel.moveTo(-4, 0);
    pincel.lineTo(4, 0);
    pincel.moveTo(0, -4);
    pincel.lineTo(0, 4);
    pincel.stroke();
  }
};
function dobleFlecha(pincel: CanvasRenderingContext2D, angulo: number) {
  pincel.rotate(angulo);
  punta(pincel, 8, 0, 0);
  punta(pincel, -8, 0, Math.PI);
  pincel.beginPath();
  pincel.moveTo(-5, 0);
  pincel.lineTo(5, 0);
  pincel.stroke();
}
function punta(pincel: CanvasRenderingContext2D, x: number, y: number, angulo: number, tamano = 5.5) {
  pincel.save();
  pincel.translate(x, y);
  pincel.rotate(angulo);
  pincel.beginPath();
  pincel.moveTo(tamano, 0);
  pincel.lineTo(-tamano * 0.7, tamano * 0.85);
  pincel.lineTo(-tamano * 0.7, -tamano * 0.85);
  pincel.closePath();
  pincel.fill();
  pincel.restore();
}

/** Al lado del dedo. En modo fácil no hay números, salvo la altura */
export function dibujarMedida(ed: Editor, gesto: GestoManija) {
  const pieza = ed.pieza(gesto.pieza);
  if (!pieza || !ed.cursor || (ed.facil && gesto.manija !== 'alza')) {
    return;
  }

  const texto = MEDIDA[gesto.manija]?.(con(pieza));
  if (texto) {
    dibujarRotulo(ed, texto, ed.cursor);
  }
}
type Medida = (completa: ReturnType<typeof con>) => string;
const largo: Medida = completa => `${r2(completa.la)}`;
const ancho: Medida = completa => `${r2(completa.an)}`;
const MEDIDA: Partial<Record<string, Medida>> = {
  fin: largo,
  ini: largo,
  largo,
  largo2: largo,
  punta0: largo,
  punta1: largo,
  ancho,
  anchoT: ancho,
  arco: completa => `${r2(Math.abs(completa.gr))}°`,
  gira: completa => `${r2(((completa.g % 360) + 360) % 360)}°`,
  rampa: completa => `${completa.su > 0 ? '+' : ''}${r2(completa.su)}`,
  alza: completa => `${r2(completa.h)}`,
  radio: completa => `${r2(completa.r)}`,
  radio2: completa => `${r2(completa.ri)}`,
  tam: completa => `×${r2(completa.s)}`,
  salto: completa => `${r2(completa.al)}`,
  va: completa => `${r2(completa.rx)} ; ${r2(completa.rv)}`
};
