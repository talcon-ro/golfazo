/* La costura de las pelotas de tenis y de béisbol: una sola curva que da toda la vuelta */
import { aclarar, grano, mezclar, paso, tinta, unitario, type Direccion, type Dibujo } from './dibujo';

const PUNTOS = 220;
const COSTURA: Direccion[] = Array.from({ length: PUNTOS }, (_, i) => {
  const t = (i / PUNTOS) * Math.PI * 2;
  return unitario([
    0.72 * Math.cos(t) + 0.28 * Math.cos(3 * t),
    0.72 * Math.sin(t) - 0.28 * Math.sin(3 * t),
    2 * Math.sqrt(0.72 * 0.28) * Math.sin(2 * t)
  ]);
});

/** Lejos que queda la costura (en radianes) y cuál de sus puntos es el más cercano */
function costuraMasCercana(x: number, y: number, z: number): { lejos: number; punto: number } {
  let cercania = -9;
  let punto = 0;
  const probar = (i: number) => {
    const [cx, cy, cz] = COSTURA[i];
    const esta = cx * x + cy * y + cz * z;
    if (esta > cercania) {
      cercania = esta;
      punto = i;
    }
  };

  // primero uno de cada cuatro, y después los vecinos del mejor
  for (let i = 0; i < PUNTOS; i += 4) {
    probar(i);
  }

  const mejor = punto;
  for (let i = mejor - 3; i <= mejor + 3; i++) {
    probar((i + PUNTOS) % PUNTOS);
  }

  return { lejos: Math.acos(Math.min(1, cercania)), punto };
}

/** Peluda, con la costura lisa. sello: el redondel impreso de la marca */
export const deFelpa = (colorFelpa: string, colorCostura: string, colorSello?: string): Dibujo => {
  const felpa = tinta(colorFelpa);
  const costura = tinta(colorCostura);
  const sello = colorSello && tinta(colorSello);
  const enSello = (x: number, y: number, z: number) => {
    const r = Math.hypot(x, y);
    return Math.abs(z) > 0.9 && ((r < 0.26 && r > 0.18) || r < 0.1);
  };

  return (x, y, z, liso) => {
    if (sello && enSello(x, y, z)) {
      return [sello[0], sello[1], sello[2], 1];
    }

    const k = paso(0.045, 0.075, costuraMasCercana(x, y, z).lejos);
    const pelo = liso ? 1 : 0.95 + 0.07 * grano(x, y, z, 46);
    return mezclar(costura, aclarar(felpa, pelo), k, 0.4 + 0.5 * k + 0.1 * pelo);
  };
};

/** De cuero, con puntadas en V a los dos lados de la costura */
export const deCuero = (colorCuero: string, colorHilo: string): Dibujo => {
  const cuero = tinta(colorCuero);
  const hilo = tinta(colorHilo);
  const surco = aclarar(cuero, 0.82);
  return (x, y, z) => {
    const { lejos, punto } = costuraMasCercana(x, y, z);
    const puntada = ((punto / PUNTOS) * 54 + lejos * 5 + 9) % 1;
    return lejos > 0.02 && lejos < 0.125 && puntada < 0.46
      ? [hilo[0], hilo[1], hilo[2], 0.9]
      : mezclar(surco, cuero, paso(0.008, 0.026, lejos), 0.4 + 0.6 * paso(0.008, 0.03, lejos));
  };
};
