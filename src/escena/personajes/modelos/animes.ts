/* El público de Colina Sakura: animalitos de anime, de cabeza grande, ojos altos con brillos y cachetes rosados. Son diseños
   propios. El cuerpo es el de los vecinos (vecinos.ts), más chico. Lo que va en blanco toma el color de cada uno */
import { TAU } from '../../../comun/numeros';
import { flor } from '../../adornos/animePiezas';
import { aLosLados, caja, cono, fundir, trio, type Pieza } from '../../comun/piezas';
import { aro, BLANCO, capsula, esfera, torno } from './piezas';

const TINTA = '#2f2536';
const ROSADO = '#e79aa3';
const CREMA = '#fbf1e0';

/** La cabeza redonda de todos. El cero es la base del cráneo */
const craneo = (): Pieza => ({
  forma: esfera(0.34, 20, 15),
  color: BLANCO,
  lugar: [0, 0.24, 0],
  escala: [1.1, 0.95, 0.96]
});

/** Oreja en punta. adentro: el color de la parte de adentro, o null para la de afuera, que toma el del pelo */
const oreja = (lado: number, alto: number, abre: number, adentro: string | null): Pieza => ({
  forma: cono(adentro ? 0.075 : 0.125, adentro ? alto * 0.72 : alto, 4),
  color: adentro ?? BLANCO,
  lugar: trio(lado * 0.225, 0.5 + alto * 0.2, adentro ? 0.055 : 0),
  giro: trio(0, Math.PI / 4, -lado * abre),
  escala: trio(1, 1, adentro ? 0.5 : 0.7)
});

const cachetes = (): Pieza[] =>
  aLosLados(lado => ({
    forma: esfera(0.055, 10, 7),
    color: ROSADO,
    lugar: trio(lado * 0.235, 0.1, 0.235),
    giro: trio(0, lado * 0.75, 0),
    escala: trio(1.15, 0.6, 0.35)
  }));

const nariz = (y = 0.125, z = 0.335): Pieza => ({
  forma: esfera(0.024, 9, 6),
  color: TINTA,
  lugar: [0, y, z],
  escala: [1.25, 0.8, 0.7]
});

/** Hocico y cejas claras, del color de la panza */
const mancha = (x: number, y: number, z: number, radio: number, escala: [number, number, number]): Pieza => ({
  forma: esfera(radio, 13, 9),
  color: CREMA,
  lugar: [x, y, z],
  escala
});

const juntar = (...piezas: (Pieza | Pieza[])[]) => fundir(piezas.flat(), true);

/** Las vueltas de la paja del sombrero: el radio de cada una, y a qué altura */
const VUELTAS_DE_PAJA = [
  [0.18, 0.758],
  [0.33, 0.66],
  [0.45, 0.53]
];

export const ANIMES = {
  /** Pata de adelante, con la mano redonda */
  anPata: () =>
    juntar(
      { forma: capsula(0.068, 0.3), color: BLANCO, lugar: [0, -0.2, 0] },
      { forma: esfera(0.105, 12, 9), color: BLANCO, lugar: [0, -0.39, 0.035], escala: [0.95, 0.72, 1.15] }
    ),
  anPie: () => juntar({ forma: esfera(0.11, 12, 9), color: BLANCO, escala: [0.95, 0.62, 1.4] }),
  anOjo: () =>
    juntar(
      { forma: esfera(0.1, 14, 11), color: TINTA, escala: [0.74, 1.12, 0.3] },
      // la pestaña de arriba, que hace la mirada
      { forma: capsula(0.013, 0.1, 6), color: TINTA, lugar: [0, 0.108, 0.012], giro: [0, 0, Math.PI / 2] }
    ),
  /** El color del ojo, y encima los dos brillos */
  anIris: () =>
    juntar({
      forma: esfera(0.08, 12, 9),
      color: BLANCO,
      lugar: [0, -0.034, 0.012],
      escala: [0.72, 0.84, 0.3]
    }),
  anBrillos: () =>
    juntar(
      { forma: esfera(0.042, 10, 7), color: TINTA, lugar: [0, 0, 0.026], escala: [0.8, 1.25, 0.4] },
      { forma: esfera(0.031, 9, 7), color: BLANCO, lugar: [-0.024, 0.05, 0.034], escala: [0.9, 1.15, 0.4] },
      { forma: esfera(0.015, 7, 5), color: BLANCO, lugar: [0.024, -0.058, 0.034], escala: [1, 1, 0.4] }
    ),

  anShiba: () =>
    juntar(
      craneo(),
      aLosLados(lado => oreja(lado, 0.24, 0.3, null))
    ),
  anShibaDet: () =>
    juntar(
      aLosLados(lado => [
        oreja(lado, 0.24, 0.3, '#f0d3bd'),
        mancha(lado * 0.17, 0.1, 0.2, 0.15, [1, 0.85, 0.75]),
        mancha(lado * 0.1, 0.4, 0.262, 0.035, [1.2, 0.8, 0.5])
      ]),
      mancha(0, 0.09, 0.27, 0.105, [1.1, 0.8, 0.8]),
      nariz(0.13, 0.355),
      cachetes()
    ),

  anMichi: () =>
    juntar(
      craneo(),
      aLosLados(lado => oreja(lado, 0.27, 0.22, null))
    ),
  anMichiDet: () =>
    juntar(
      aLosLados(lado => oreja(lado, 0.27, 0.22, ROSADO)),
      nariz(),
      cachetes(),
      // tres rayitas en la frente y dos bigotes por lado
      [-1, 0, 1].map((i): Pieza => ({
        forma: capsula(0.014, 0.07, 6),
        color: '#7d6a72',
        lugar: [i * 0.055, 0.485 - Math.abs(i) * 0.012, 0.235],
        giro: [-0.75, 0, 0]
      })),
      aLosLados(lado =>
        [0, 1].map(i => ({
          forma: caja(0.13, 0.009, 0.009),
          color: TINTA,
          lugar: trio(lado * 0.37, 0.12 - i * 0.045, 0.15),
          giro: trio(0, lado * 0.5, -lado * (0.12 - i * 0.24))
        }))
      )
    ),

  anConejo: () =>
    juntar(
      craneo(),
      aLosLados(lado => ({
        forma: capsula(0.078, 0.3, 10),
        color: BLANCO,
        lugar: trio(lado * 0.13, 0.7, -0.03),
        giro: trio(-0.08, 0, -lado * 0.16),
        escala: trio(1, 1, 0.6)
      }))
    ),
  anConejoDet: () =>
    juntar(
      aLosLados(lado => ({
        forma: capsula(0.043, 0.24, 8),
        color: ROSADO,
        lugar: trio(lado * 0.13, 0.7, 0.004),
        giro: trio(-0.08, 0, -lado * 0.16),
        escala: trio(1, 1, 0.55)
      })),
      { ...nariz(), color: '#c86a78' },
      cachetes()
    ),

  anZorro: () =>
    juntar(
      craneo(),
      aLosLados(lado => oreja(lado, 0.34, 0.26, null))
    ),
  anZorroDet: () =>
    juntar(
      aLosLados(lado => [
        oreja(lado, 0.34, 0.26, '#4c3a44'),
        mancha(lado * 0.2, 0.09, 0.16, 0.17, [0.9, 0.8, 0.8])
      ]),
      mancha(0, 0.085, 0.29, 0.085, [1, 0.75, 1.2]),
      nariz(0.115, 0.4),
      cachetes()
    ),

  anTanuki: () =>
    juntar(
      craneo(),
      aLosLados(lado => ({
        forma: esfera(0.115, 12, 9),
        color: BLANCO,
        lugar: trio(lado * 0.27, 0.5, -0.02),
        escala: trio(1, 1, 0.6)
      }))
    ),
  anTanukiDet: () =>
    juntar(
      aLosLados(lado => [
        {
          forma: esfera(0.07, 10, 7),
          color: '#4c3a3f',
          lugar: trio(lado * 0.27, 0.5, 0.03),
          escala: trio(1, 1, 0.55)
        },
        // el antifaz
        {
          forma: esfera(0.13, 12, 9),
          color: '#5a464a',
          lugar: trio(lado * 0.165, 0.2, 0.225),
          giro: trio(0, lado * 0.45, -lado * 0.35),
          escala: trio(1.05, 1.12, 0.6)
        }
      ]),
      mancha(0, 0.09, 0.27, 0.1, [1.15, 0.78, 0.85]),
      nariz(0.135, 0.355),
      cachetes()
    ),

  /* ---- lo que se ponen en la cabeza ---- */

  /** Vincha con su moño atrás */
  anVincha: () =>
    juntar(
      {
        forma: aro(0.352, 0.032, TAU, 26, 7),
        color: BLANCO,
        lugar: [0, 0.4, 0],
        giro: [Math.PI / 2 - 0.12, 0, 0],
        escala: [1.0, 0.86, 1.5]
      },
      { forma: esfera(0.036, 10, 7), color: '#c8604f', lugar: [0, 0.445, 0.325], escala: [1, 1, 0.4] },
      aLosLados(lado => ({
        forma: capsula(0.028, 0.15, 6),
        color: BLANCO,
        lugar: trio(lado * 0.08, 0.36, -0.37),
        giro: trio(0.4, 0, lado * 0.8),
        escala: trio(1, 1, 0.5)
      }))
    ),
  /** Sombrero cónico de paja: es alto, para que le entren las orejas */
  anKasa: () =>
    juntar(
      {
        forma: torno([
          [0.55, 0.38],
          [0.56, 0.41],
          [0.33, 0.66],
          [0.1, 0.81],
          [0, 0.83]
        ]),
        color: '#dcbf83'
      },
      VUELTAS_DE_PAJA.map(([radio, y]): Pieza => ({
        forma: aro(radio, 0.012, TAU, 26, 5),
        color: '#b3925a',
        lugar: [0, y, 0],
        giro: [Math.PI / 2, 0, 0]
      }))
    ),
  /** Una flor de cerezo arriba de la oreja */
  anFlor: () =>
    fundir(
      flor(0.13, '#f3bccb', '#e8bf55').map(({ forma, ...resto }) => ({ ...resto, forma: forma.clone() })),
      true
    )
      .rotateX(-0.5)
      .rotateY(0.7)
      .translate(0.27, 0.45, 0.2)
};
