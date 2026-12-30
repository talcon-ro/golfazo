/* Por dónde se dibuja el aire del poder Viento: en tramos, y solo donde hay piso */
import { MEDIDAS } from '../../configuracion/medidas';
import type { Mundo } from '../../mundo/tipos';
import type { Corriente } from '../efectos/corrientes';

type Altura = (x: number, z: number) => number;
interface Punto {
  x: number;
  z: number;
}
const FUERZA = 7;

/** El punto que queda tanto hacia adelante y tanto hacia el costado, según para dónde sopla */
const correr = ({ x, z }: Punto, { x: dx, z: dz }: Punto, adelante: number, costado: number): Punto => ({
  x: x + dx * adelante - dz * costado,
  z: z + dz * adelante + dx * costado
});

/** La altura del piso más alto entre varios puntos, o null si en ninguno hay piso */
function masAlto(puntos: Punto[], altura: Altura): number | null {
  const alturas = puntos.map(({ x, z }) => altura(x, z)).filter(y => !Number.isNaN(y));
  return alturas.length ? Math.max(...alturas) : null;
}

/** Un chorro de aire, igual que el de un ventilador, desde donde nace hasta el final del mapa */
export function chorro(
  { caja, salida }: Mundo,
  altura: Altura,
  desde: Punto,
  hacia: Punto,
  maximo: number
): Corriente[] {
  const borde = 1.5;
  /** cuánto falta para salir del mapa por ese lado */
  const falta = (donde: number, rumbo: number, menor: number, mayor: number) => {
    if (Math.abs(rumbo) <= 1e-6) {
      return 1e9;
    }

    return ((rumbo > 0 ? mayor + borde : menor - borde) - donde) / rumbo;
  };
  const hastaElFinal = Math.min(
    falta(desde.x, hacia.x, caja.x0, caja.x1),
    falta(desde.z, hacia.z, caja.z0, caja.z1)
  );
  const recorrido = Math.max(6, hastaElFinal);
  const tramos = Math.min(maximo, Math.ceil(recorrido / 5));
  const largo = recorrido / tramos;
  let { y } = salida;
  return Array.from({ length: tramos }, (_, i) => {
    const puntos = [0.1, 0.35, 0.6, 0.85].flatMap(u =>
      [-0.35, 0, 0.35].map(v => correr(desde, hacia, (i + u) * largo, v * MEDIDAS.ANCHO_VIENTO))
    );
    // donde no hay piso sigue a la altura del último
    y = masAlto(puntos, altura) ?? y;
    return {
      ...correr(desde, hacia, i * largo, 0),
      y,
      dx: hacia.x,
      dz: hacia.z,
      largo: largo + 2,
      ancho: MEDIDAS.ANCHO_VIENTO,
      fuerza: FUERZA
    };
  });
}

/** Viento en todo el hoyo: líneas de aire repartidas parejo */
export function vendaval({ caja }: Mundo, altura: Altura, hacia: Punto, maximo: number): Corriente[] {
  const LARGO = 7.5;
  const ANCHO = 3.6;
  const centro = { x: (caja.x0 + caja.x1) / 2, z: (caja.z0 + caja.z1) / 2 };
  const anchoMapa = caja.x1 - caja.x0;
  const largoMapa = caja.z1 - caja.z0;
  // la mitad de lo que ocupa el mapa a lo largo y a lo ancho del viento
  const [dx, dz] = [Math.abs(hacia.x), Math.abs(hacia.z)];
  const medioLargo = (dx * anchoMapa + dz * largoMapa) / 2;
  const medioAncho = (dz * anchoMapa + dx * largoMapa) / 2;
  const filas = Math.ceil((2 * medioLargo) / LARGO);
  const columnas = Math.ceil((2 * medioAncho) / ANCHO);
  const lineas: Corriente[] = [];
  for (let i = 0; i < filas; i++) {
    for (let j = 0; j < columnas; j++) {
      const adelante = -medioLargo + ((i + 0.5) * 2 * medioLargo) / filas;
      const costado = -medioAncho + ((j + 0.5) * 2 * medioAncho) / columnas;
      const puntos = [-0.35, 0, 0.35].flatMap(u =>
        [-0.3, 0, 0.3].map(v => correr(centro, hacia, adelante + u * LARGO, costado + v * ANCHO))
      );
      const piso = masAlto(puntos, altura);
      if (piso !== null) {
        lineas.push({
          ...correr(centro, hacia, adelante - LARGO / 2, costado),
          y: piso + 0.15,
          dx: hacia.x,
          dz: hacia.z,
          largo: LARGO + 2,
          ancho: ANCHO,
          fuerza: FUERZA
        });
      }
    }
  }

  // si son demasiadas, se saltean parejo
  const cada = Math.max(1, lineas.length / maximo);
  return lineas.filter((_, i) => Math.floor(i / cada) !== Math.floor((i - 1) / cada));
}
