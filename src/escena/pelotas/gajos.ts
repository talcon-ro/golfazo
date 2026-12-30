/* La pelota de gajos de toda la vida: 12 pentágonos y 20 hexágonos */
import { mezclar, paso, tinta, unitario, type Direccion, type Dibujo } from './dibujo';

/** la proporción áurea: con ella salen los centros de los gajos */
const FI = (1 + Math.sqrt(5)) / 2;
const PENTAGONOS: Direccion[] = [-1, 1].flatMap(a =>
  [-1, 1].flatMap(b => [unitario([0, a, b * FI]), unitario([a, b * FI, 0]), unitario([b * FI, 0, a])])
);
const HEXAGONOS: Direccion[] = [
  ...[-1, 1].flatMap(a => [-1, 1].flatMap(b => [-1, 1].map(c => unitario([a, b, c])))),
  ...[-1, 1].flatMap(a =>
    [-1, 1].flatMap(b => [
      unitario([0, a / FI, b * FI]),
      unitario([a / FI, b * FI, 0]),
      unitario([b * FI, 0, a / FI])
    ])
  )
];
const CENTROS = [...PENTAGONOS, ...HEXAGONOS];

/** Qué gajo toca en un punto y cuánto falta para la costura */
function gajoEn(x: number, y: number, z: number): { gajo: number; costura: number } {
  let primero = -9;
  let segundo = -9;
  let gajo = 0;
  for (let i = 0; i < CENTROS.length; i++) {
    const [cx, cy, cz] = CENTROS[i];
    // los pentágonos son un poco más chicos
    const cercania = (cx * x + cy * y + cz * z) / (i < PENTAGONOS.length ? 1.0264 : 1);
    if (cercania > primero) {
      segundo = primero;
      primero = cercania;
      gajo = i;
    } else if (cercania > segundo) {
      segundo = cercania;
    }
  }

  return { gajo, costura: primero - segundo };
}

interface Gajos {
  pentagonos: string;
  hexagonos: (i: number) => string;
  costura: string;
  ancho?: number;
}
export const deGajos = ({ pentagonos, hexagonos, costura, ancho = 0.022 }: Gajos): Dibujo => {
  const colores = CENTROS.map((_, i) =>
    tinta(i < PENTAGONOS.length ? pentagonos : hexagonos(i - PENTAGONOS.length))
  );
  const hilo = tinta(costura);
  return (x, y, z) => {
    const aca = gajoEn(x, y, z);
    const k = paso(ancho * 0.45, ancho, aca.costura);
    return mezclar(hilo, colores[aca.gajo], k, 0.35 + 0.65 * k);
  };
};
