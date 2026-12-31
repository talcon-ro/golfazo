/* Nada de lo que venga en un archivo puede romper el juego: se abre con lo que se entiende, o avisa */

import { aDatos } from '../../src/mapas/aDatos';
import { escribir, leer } from '../../src/mapas/archivo';
import { conectar } from '../../src/mapas/conectar';
import { deDatos } from '../../src/mapas/deDatos';
import { mapaNuevo } from '../../src/mapas/nuevo';
import { sinProblemas } from '../comun/comprobar';
import { HOYOS } from '../comun/hoyos';
import '../comun/azar';

const ARCHIVOS = 400;
const BASURA = ['', '9', '-', '"', '1e9', 'null', '{}', '[]', '.'];
const hastaUno = (n: number) => Math.floor(Math.random() * n);

/** Cambia un pedacito del texto por cualquier cosa */
function arruinar(texto: string): string {
  const donde = hastaUno(texto.length);
  const basura = BASURA[hastaUno(BASURA.length)];
  return texto.slice(0, donde) + basura + texto.slice(donde + hastaUno(4));
}

const { datos } = HOYOS.find(({ nombre }) => nombre === 'neon 3')!.mundo;
const sano = escribir({ ...mapaNuevo('b'), hoyos: [deDatos(datos)] });
const problemas: string[] = [];
let seAbren = 0;
for (let k = 0; k < ARCHIVOS; k++) {
  let texto = sano;
  for (let vez = 0; vez <= k % 9; vez++) {
    texto = arruinar(texto);
  }

  try {
    const { hoyos } = leer(texto);
    seAbren++;
    // armarlos lleva más tiempo: alcanza con unos cuantos
    if (k % 8 === 0) {
      for (const hoyo of hoyos) {
        conectar(aDatos(hoyo), hoyo);
      }
    }
  } catch (error) {
    // el aviso para quien juega habla del mapa; cualquier otro error es uno nuestro
    const { message } = error as Error;
    if (!/mapa/i.test(message)) {
      problemas.push(message);
    }
  }
}

sinProblemas(
  problemas,
  `${ARCHIVOS} archivos dañados: ${seAbren} se abren igual con lo que se entiende, el resto avisa`
);
