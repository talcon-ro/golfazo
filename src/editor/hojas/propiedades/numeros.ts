/* Lugar, altura, giro y medidas de lo elegido. Qué medidas tiene cada tipo de pieza está en MEDIDAS */

import { con, esCamino } from '../../../mapas/piezas';
import type { Pieza, Tipo } from '../../../mapas/tipos';
import type { Editor } from '../../editor';
import { girarElegidas } from '../../transformar';
import { numero, type Limites } from '../campoNumero';
import { cuadro } from '../campos';
import { cambiarElegidas, enComun } from './cambiar';

/* ---------- medidas de cada tipo de pieza ---------- */
/** dato: cómo se llama en la pieza */
type Medida = [dato: string, nombre: string, limites: Limites];
export const TAMANO: Limites = { paso: 0.1, min: 0.2, max: 200 };
const ANCHO: Medida = ['an', 'Ancho', TAMANO];
const LARGO: Medida = ['la', 'Largo', TAMANO];
const RADIO: Medida = ['r', 'Radio', TAMANO];
const ALTO: Medida = ['al', 'Alto', { paso: 0.1, min: 0.05, max: 40 }];
const SUBE: Medida = ['su', 'Sube o baja', { paso: 0.1, min: -60, max: 60 }];
const PAREJA: Medida = ['par', 'Pareja', { paso: 1, min: 0, max: 999 }];
const LADOS: Medida = ['n', 'Lados', { paso: 1, min: 3, max: 200 }];
const ARRANQUE: Medida = ['fase', 'Arranque (0 a 1)', { paso: 0.05, min: -10, max: 10 }];
const MEDIDAS: Partial<Record<Tipo, Medida[]>> = {
  hoyo: [['mas', 'Golpes que suma', { paso: 1, min: 0, max: 9 }]],
  recto: [ANCHO, LARGO, SUBE],
  curva: [ANCHO, RADIO, ['gr', 'Ángulo', { paso: 5, min: -720, max: 720, unidad: '°' }], SUBE],
  esquina: [ANCHO, LARGO, ['co', 'Corte', { paso: 0.1, min: 0, max: 100 }]],
  disco: [RADIO, LADOS],
  anillo: [
    RADIO,
    ['ri', 'Agujero', { paso: 0.1, min: 0, max: 200 }],
    ['gr', 'Vuelta', { paso: 5, min: -360, max: 360, unidad: '°' }],
    LADOS
  ],
  escalera: [ANCHO, LARGO, SUBE, ['n', 'Escalones', { paso: 1, min: 1, max: 200 }]],
  trazo: [ANCHO],
  muro: [LARGO],
  caja: [ANCHO, LARGO, ALTO],
  salto: [['al', 'Altura del salto', { paso: 0.1, min: 0.2, max: 40 }]],
  ventilador: [['la', 'Alcance', TAMANO], ANCHO, ['fz', 'Fuerza', { paso: 0.5, min: -200, max: 200 }]],
  aspa: [
    ['n', 'Brazos', { paso: 1, min: 1, max: 24 }],
    ['la', 'Largo de cada uno', TAMANO],
    ['per', 'Segundos por vuelta', { paso: 0.5, min: -600, max: 600 }],
    ARRANQUE
  ],
  impulso: [LARGO, ANCHO],
  movil: [
    ANCHO,
    LARGO,
    ALTO,
    ['rx', 'Recorrido a lo ancho', { paso: 0.1, min: -200, max: 200 }],
    ['rv', 'Recorrido a lo largo', { paso: 0.1, min: -200, max: 200 }],
    ['per', 'Segundos por ida y vuelta', { paso: 0.5, min: 0.4, max: 600 }],
    ARRANQUE
  ],
  portal: [PAREJA],
  paso: [LARGO, PAREJA],
  viento: [['fz', 'Fuerza', { paso: 0.5, min: 0, max: 200 }]],
  torre: [ANCHO, LARGO],
  adorno: [['s', 'Tamaño', { paso: 0.1, min: 0.05, max: 30, unidad: '×' }]]
};
/** Girarlas no cambia nada: son redondas o, como los bordes portal, se acomodan solas */
const NO_GIRAN: Tipo[] = ['paso', 'salida', 'hoyo', 'bumper', 'cubo', 'negro', 'tornado', 'gente', 'salto'];

/* ---------- actualizar sin volver a armar el panel ---------- */
let alDia: (() => void)[] = [];
export const empezarNumeros = () => {
  alDia = [];
};
export const ponerNumerosAlDia = () => alDia.forEach(ponerAlDia => ponerAlDia());
/** Un número que se actualiza solo cuando cambia el hoyo */
export function numeroVivo(...datos: Parameters<typeof numero>): HTMLElement {
  const campo = numero(...datos);
  alDia.push(campo.ponerAlDia);
  return campo.nodo;
}

/* ---------- lugar, altura, giro y medidas ---------- */
export function numeros(ed: Editor): HTMLElement {
  const { elegidas } = ed;
  const paso = ed.paso || 0.1;
  const campos = [dato(ed, 'X', 'x', { paso }), dato(ed, 'Y', 'v', { paso })];
  if (elegidas.some(pieza => esCamino(pieza) || ['torre', 'gente', 'adorno'].includes(pieza.t))) {
    campos.push(dato(ed, 'Altura', 'h', { paso: 0.1, min: -200, max: 200 }));
  }

  if (elegidas.length > 1 || !NO_GIRAN.includes(elegidas[0].t)) {
    campos.push(giro(ed));
  }

  if (elegidas.every(pieza => pieza.t === elegidas[0].t)) {
    campos.push(...(MEDIDAS[elegidas[0].t] ?? []).map(m => medida(ed, m)));
  }

  return cuadro('ed-nums', ...campos);
}
const dato = (ed: Editor, nombre: string, clave: 'x' | 'v' | 'h', limites: Limites) =>
  numeroVivo(
    nombre,
    () => enComun(ed, pieza => pieza[clave]),
    valor => cambiarElegidas(ed, clave, pieza => (pieza[clave] = valor)),
    limites
  );
/** Una sola gira con lo que tenga enganchado; varias toman todas el mismo ángulo */
function giro(ed: Editor): HTMLElement {
  const deUnaVuelta = (pieza: Pieza) => ((pieza.g % 360) + 360) % 360;
  return numeroVivo(
    'Giro',
    () => enComun(ed, deUnaVuelta),
    valor => {
      if (ed.una) {
        girarElegidas(ed, valor - deUnaVuelta(ed.una));
      } else {
        cambiarElegidas(ed, 'g', pieza => (pieza.g = valor));
      }
    },
    { paso: 5, min: -720, max: 720, unidad: '°' }
  );
}
type ConMedidas = Record<string, number>;
const medida = (ed: Editor, [clave, nombre, limites]: Medida) =>
  numeroVivo(
    nombre,
    () => enComun(ed, pieza => (con(pieza) as unknown as ConMedidas)[clave]),
    valor =>
      cambiarElegidas(ed, clave, pieza => {
        (pieza as unknown as ConMedidas)[clave] = valor;
        cuidarForma(pieza);
      }),
    limites
  );
/** El agujero no puede ser más grande que el anillo, ni el corte que la esquina */
function cuidarForma(pieza: Pieza) {
  const { ri, r, co, an: ancho, la: largo } = con(pieza);
  if (pieza.t === 'anillo') {
    pieza.ri = Math.min(ri, r - 0.3);
  } else if (pieza.t === 'esquina') {
    pieza.co = Math.min(co, Math.min(ancho, largo) - 0.1);
  }
}
