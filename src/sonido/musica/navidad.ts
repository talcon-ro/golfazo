/* Música de Nochebuena: villancicos de siempre en una cajita de música. Son melodías muy viejas, sin dueño */

import { eco, tono } from '../instrumentos';
import { mesa } from '../mesa';
import { afinar, type Toque } from './notas';

interface Villancico {
  /** pasos por minuto. El paso es la nota más corta de la melodía */
  pulso: number;
  /** pasos de cada compás */
  compas: number;
  /** cada nota: su lugar en la escala mayor (1 = do, 8 = do de arriba, 0 = silencio) y cuántos pasos dura */
  melodia: string;
  /** un acorde por compás: el lugar en la escala de su nota más grave */
  acordes: string;
}

const VILLANCICOS: Villancico[] = [
  // Noche de paz (Gruber, 1818)
  {
    pulso: 250,
    compas: 6,
    melodia:
      '5:3 6:1 5:2 3:6 5:3 6:1 5:2 3:6 9:4 9:2 7:6 8:4 8:2 5:6 6:4 6:2 8:3 7:1 6:2 5:3 6:1 5:2 3:6 6:4 6:2 8:3 7:1 6:2 5:3 6:1 5:2 3:6 9:4 9:2 11:3 9:1 7:2 8:6 10:6 8:3 5:1 3:2 5:3 4:1 2:2 1:6 0:6',
    acordes: '1 1 1 1 5 5 1 1 4 4 1 1 4 4 1 1 5 5 1 1 1 5 1 1'
  },
  // Cascabel (Pierpont, 1857)
  {
    pulso: 270,
    compas: 8,
    melodia:
      '3:2 3:2 3:4 3:2 3:2 3:4 3:2 5:2 1:3 2:1 3:8 4:2 4:2 4:3 4:1 4:2 3:2 3:2 3:1 3:1 3:2 2:2 2:2 3:2 2:4 5:4 3:2 3:2 3:4 3:2 3:2 3:4 3:2 5:2 1:3 2:1 3:8 4:2 4:2 4:3 4:1 4:2 3:2 3:2 3:1 3:1 5:2 5:2 4:2 2:2 1:8 0:8',
    acordes: '1 1 1 1 4 1 5 5 1 1 1 1 4 1 5 1 1'
  },
  // Al mundo paz (Mason, 1839)
  {
    pulso: 350,
    compas: 8,
    melodia:
      '8:4 7:3 6:1 5:6 4:2 3:4 2:4 1:6 5:2 6:6 6:2 7:6 7:2 8:6 8:2 8:2 7:2 6:2 5:2 5:3 4:1 3:2 8:2 8:2 7:2 6:2 5:2 5:3 4:1 3:2 3:2 3:2 3:2 3:2 3:1 4:1 5:6 4:1 3:1 2:2 2:2 2:2 2:1 3:1 4:6 3:1 2:1 1:2 8:4 6:2 5:3 4:1 3:2 4:2 3:4 2:4 1:8 0:8',
    acordes: '1 1 5 1 4 5 1 1 1 1 1 1 1 5 5 1 1 5 1 1'
  }
];

/** Semitonos de cada nota de la escala mayor */
const MAYOR = [0, 2, 4, 5, 7, 9, 11];
const semitonosDe = (grado: number) => MAYOR[(grado - 1) % 7] + 12 * Math.floor((grado - 1) / 7);
/** Sol, a la altura de una cajita de música */
const RAIZ = 392;

/** Un villancico, paso por paso: qué nota empieza en cada uno, o 0 */
function desplegar({ melodia }: Villancico): number[] {
  return melodia.split(' ').flatMap(nota => {
    const [grado, dura] = nota.split(':').map(Number);
    return [grado, ...Array.from({ length: dura - 1 }, () => 0)];
  });
}

const LISTOS = VILLANCICOS.map(cual => ({
  ...cual,
  notas: desplegar(cual),
  bajos: cual.acordes.split(' ').map(Number)
}));

let cual = 0;
let desde = 0;

/** Toca un paso y devuelve cuánto dura. Al terminar un villancico sigue con el próximo */
export function tocarNavidad(toque: Toque, cuando: number): number {
  if (toque.paso < desde || !toque.paso) {
    desde = 0;
  }

  if (toque.paso - desde >= LISTOS[cual].notas.length) {
    cual = (cual + 1) % LISTOS.length;
    desde = toque.paso;
  }

  const { notas, bajos, compas, pulso } = LISTOS[cual];
  const paso = toque.paso - desde;
  const grado = notas[paso];
  if (grado) {
    cajita(afinar(RAIZ, semitonosDe(grado)), 0.24, cuando);
  }

  const enCompas = paso % compas;
  const bajo = bajos[Math.min(bajos.length - 1, Math.floor(paso / compas))];
  acompanar(bajo, enCompas, cuando);
  if (enCompas % (compas / 2) === 0) {
    cascabel(enCompas ? 0.012 : 0.022, cuando);
  }

  return 60 / pulso;
}

/** Cuánto sube cada nota del acorde, en lugares de la escala. Suena una cada dos pasos */
const ARPEGIO = [0, 2, 4, 2];

/** El acorde, de a una nota: al empezar el compás la más grave, y después las otras */
function acompanar(bajo: number, enCompas: number, cuando: number) {
  if (enCompas % 2) {
    return;
  }

  const salida = mesa!.musica;
  if (!enCompas) {
    const grave = afinar(RAIZ / 4, semitonosDe(bajo));
    tono({ de: grave, dura: 1.1, volumen: 0.34, onda: 'triangle', cuando, salida, ataque: 0.012 });
    return;
  }

  const nota = afinar(RAIZ / 2, semitonosDe(bajo + ARPEGIO[enCompas / 2]));
  tono({ de: nota, dura: 0.5, volumen: 0.09, cuando, salida });
}

/** Una púa de cajita de música: la nota, un brillo agudo que se apaga enseguida y un poco de sala */
function cajita(nota: number, volumen: number, cuando: number) {
  const salida = mesa!.musica;
  tono({ de: nota, dura: 0.95, volumen, cuando, salida, ataque: 0.003 });
  tono({ de: nota * 3.01, dura: 0.16, volumen: volumen * 0.2, cuando, salida, ataque: 0.002 });
  tono({ de: nota, dura: 0.6, volumen: volumen * 0.3, cuando, salida: eco(salida), ataque: 0.003 });
}

/** Cascabeles de trineo: varios agudos muy cortos y muy bajitos */
function cascabel(volumen: number, cuando: number) {
  for (const nota of [5200, 6350, 7480]) {
    tono({ de: nota, dura: 0.07, volumen, cuando, salida: mesa!.musica, ataque: 0.002 });
  }
}
