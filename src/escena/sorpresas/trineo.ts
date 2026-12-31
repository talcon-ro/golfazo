/* El trineo de Papá Noel, con tres renos, cruza el cielo y deja una estela de estrellitas. Al tocarlo tira regalos */
import * as THREE from 'three';
import { entre, uno } from '../../comun/azar';
import { reno, trineo as piezasDelTrineo } from '../adornos/navidadPiezas';
import { matColor } from '../comun/colores';
import { aLosLados, cilindro, fundir, type Pieza } from '../comun/piezas';
import { soltar } from '../comun/soltar';
import type { Sorpresas } from './sorpresas';
import type { Sorpresa } from './tipos';

const ROJO = '#b0443f';
const BLANCO = '#eef1f5';
const PIEL = '#e6c2a0';
const ESTELA = ['#f3d98a', '#ffffff', '#f7e8b8'];
const REGALOS = ['#b0443f', '#4f8a64', '#d8b25c', '#5b7fb0'];
/** Metros entre un reno y el que sigue */
const PASO = 2.5;
const RENOS = 3;

/** Papá Noel sentado: cuerpo, barba, gorro y un brazo que saluda */
const papaNoel = (): Pieza[] => [
  {
    forma: new THREE.SphereGeometry(0.48, 16, 12),
    color: ROJO,
    lugar: [0.32, 1.42, 0],
    escala: [0.95, 1.1, 1]
  },
  {
    forma: new THREE.TorusGeometry(0.44, 0.07, 8, 20),
    color: '#33303a',
    lugar: [0.32, 1.28, 0],
    giro: [Math.PI / 2, 0, 0]
  },
  { forma: new THREE.SphereGeometry(0.27, 14, 10), color: PIEL, lugar: [0.42, 2.06, 0] },
  {
    forma: new THREE.SphereGeometry(0.26, 14, 10),
    color: BLANCO,
    lugar: [0.54, 1.92, 0],
    escala: [0.8, 0.95, 1.05]
  },
  { forma: new THREE.SphereGeometry(0.06, 8, 6), color: '#d98a78', lugar: [0.72, 2.08, 0] },
  {
    forma: new THREE.TorusGeometry(0.25, 0.07, 8, 18),
    color: BLANCO,
    lugar: [0.38, 2.22, 0],
    giro: [Math.PI / 2, 0.15, 0]
  },
  { forma: new THREE.ConeGeometry(0.25, 0.56, 16), color: ROJO, lugar: [0.24, 2.48, 0], giro: [0, 0, 0.55] },
  { forma: new THREE.SphereGeometry(0.09, 8, 6), color: BLANCO, lugar: [0.04, 2.7, 0] },
  ...aLosLados((lado): Pieza[] => [
    {
      forma: cilindro(0.13, 0.13, 0.62, 10),
      color: ROJO,
      lugar: [0.6, 1.62, lado * 0.42],
      giro: [0, 0, lado > 0 ? -0.5 : -1.2]
    },
    {
      forma: new THREE.SphereGeometry(0.13, 10, 8),
      color: '#33303a',
      lugar: lado > 0 ? [0.76, 1.95, 0.42] : [0.92, 1.72, -0.42]
    },
    { forma: new THREE.SphereGeometry(0.035, 8, 6), color: '#33303a', lugar: [0.66, 2.14, lado * 0.1] }
  ])
];

/** Las riendas: dos tiras que van del trineo al primer reno */
const riendas = (): Pieza[] =>
  aLosLados(lado => ({
    forma: cilindro(0.025, 0.025, RENOS * PASO, 5),
    color: '#6d4630',
    lugar: [1 + (RENOS * PASO) / 2, 1.12, lado * 0.32],
    giro: [0, 0, Math.PI / 2]
  }));

export function trineo(sorpresas: Sorpresas): Sorpresa {
  const { marco } = sorpresas;
  const tamano = sorpresas.tamano * 0.9;
  const sentido = uno([1, -1]);
  const viaje = new THREE.Group();
  viaje.add(
    new THREE.Mesh(
      fundir([...piezasDelTrineo(), ...papaNoel(), ...riendas()], true),
      matColor({ roughness: 0.5 })
    )
  );
  const renos = Array.from({ length: RENOS }, (_, i) => {
    const malla = new THREE.Mesh(fundir(reno(i === RENOS - 1), true), matColor({ roughness: 0.6 }));
    malla.position.x = 1.7 + (i + 0.45) * PASO;
    viaje.add(malla);
    return malla;
  });
  viaje.scale.setScalar(tamano);
  sorpresas.raiz.add(viaje);

  const altura = entre(7, 10) + tamano * 1.5;
  const [desde, hasta] = marco
    ? [-1, 1].map(lado =>
        sorpresas.enPlano(lado * sentido * (marco.proporcion + 0.55), marco.fila.y + 0.03 * lado, marco)
      )
    : [-1, 1].map(lado => sorpresas.alCostado(lado * sentido * 2 + 0.4, 0.1, altura + lado));
  const rumbo = hasta.clone().sub(desde);
  const giro = Math.atan2(-rumbo.z, rumbo.x);
  const dura = 13;
  const cola = new THREE.Vector3();
  let tocado = false;
  const tocar = () => {
    if (tocado) {
      return;
    }

    tocado = true;
    sorpresas.chispas.emitir(46, {
      p: viaje.position,
      colores: REGALOS,
      velocidad: 4 * tamano,
      sube: 3 * tamano,
      vida: 1.8,
      gravedad: 6 * tamano,
      tamano: 0.3 * tamano,
      papel: true,
      luz: 1.1
    });
    sorpresas.alTocar('trineo', viaje.position);
  };

  return {
    dura,
    paso: (dt, t) => {
      const parte = t / dura;
      viaje.position.lerpVectors(desde, hasta, parte);
      viaje.position.y += Math.sin(t * 1.1) * 0.5 * tamano;
      viaje.rotation.set(0, giro, Math.cos(t * 1.1) * 0.06, 'YXZ');
      renos.forEach((malla, i) => {
        const galope = Math.sin(t * 7 - i * 1.1);
        malla.position.y = galope * 0.16;
        malla.rotation.z = Math.cos(t * 7 - i * 1.1) * 0.09;
      });
      if (Math.random() < dt * 34) {
        cola.set(entre(-1.4, 0.6), entre(0, 0.5), entre(-0.5, 0.5));
        sorpresas.chispas.emitir(1, {
          p: viaje.localToWorld(cola).sub(sorpresas.raiz.position),
          colores: ESTELA,
          velocidad: 0.5 * tamano,
          sube: 0.2 * tamano,
          vida: 1.5,
          gravedad: 0.7 * tamano,
          tamano: 0.16 * tamano,
          luz: 1.5
        });
      }
    },
    toca: () => [{ p: viaje.position, radio: 3 * tamano, alTocar: tocar }],
    fin: () => soltar(viaje)
  };
}
