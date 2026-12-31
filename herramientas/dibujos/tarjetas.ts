/* Rehace las fotos de las tarjetas de las canchas (public/canchas/*.jpg). Todas, o solo las que se nombren:
   npm run dibujar:tarjetas -- jardin */

import { CANCHAS } from '../../src/canchas/indice';
import { conPagina, rutaDelProyecto } from './pagina';

/** Desde dónde se saca cada foto. hoyo: el primero es 0. dist: qué tan lejos. pitch y yaw: altura y giro de la cámara */
interface Foto {
  hoyo: number;
  dist: number;
  pitch: number;
  yaw: number;
  /** a qué punto del hoyo mira [x, altura, v]. Si falta, al medio de la cancha */
  en?: [number, number, number];
  /** por dónde anduvo la pelota, para que se vea el piso fantasma: [x, v]. Si falta, no hay pelota */
  rastro?: [number, number][];
}
const COMUN: Foto = { hoyo: 0, dist: 50, pitch: 0.78, yaw: 1.2 };
const FOTOS: Record<string, Foto> = {
  plaza: COMUN,
  rebote: COMUN,
  salto: COMUN,
  ventolera: COMUN,
  neon: COMUN,
  puertas: COMUN,
  rosquilla: { hoyo: 0, dist: 34, pitch: 0.62, yaw: 1.2, en: [8, 0, 4] },
  bahia: { hoyo: 4, dist: 40, pitch: 0.5, yaw: 2.2 },
  jardin: { hoyo: 1, dist: 44, pitch: 0.8, yaw: 1.2 },
  cascada: { hoyo: 1, dist: 38, pitch: 0.85, yaw: 1.3 },
  islas: { hoyo: 2, dist: 40, pitch: 0.8, yaw: 1.2 },
  cuerda: { hoyo: 4, dist: 34, pitch: 0.8, yaw: 1.2, en: [0, 0, -10] },
  campo: { hoyo: 4, dist: 44, pitch: 0.86, yaw: 1.2, en: [0, 0, 11] },
  navidad: { hoyo: 0, dist: 32, pitch: 0.55, yaw: 1.2, en: [0, 0, 14] },
  anime: { hoyo: 0, dist: 34, pitch: 0.2, yaw: 1.3, en: [-1.5, 2, 8] },
  fantasma: {
    hoyo: 1,
    dist: 25,
    pitch: 0.72,
    yaw: 1.2,
    en: [4.6, 0, 8],
    rastro: [
      [-0.8, 6.6],
      [-1, 8.2],
      [-1.2, 9.8],
      [0.4, 10.2],
      [2, 10.4],
      [3.4, 10.5]
    ]
  }
};

const pedidas = process.argv.slice(2);
await conPagina('visor.html', [520, 400], async pagina => {
  for (const id of pedidas.length ? pedidas : Object.keys(FOTOS)) {
    const { hoyo, ...camara } = FOTOS[id];
    const cancha = CANCHAS.findIndex(c => c.id === id);
    const opciones = JSON.stringify({ general: !camara.en, cuadros: 12, sinBola: !camara.rastro, ...camara });
    await pagina.evaluate(`void visor(${cancha}, ${hoyo}, ${opciones})`);
    await pagina.screenshot({ path: rutaDelProyecto(`public/canchas/${id}.jpg`), type: 'jpeg', quality: 82 });
    console.log(id);
  }
});
