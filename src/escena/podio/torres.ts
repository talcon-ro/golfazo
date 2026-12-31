/* Las tres torres del podio, con su número, que suben del piso cuando les toca */
import * as THREE from 'three';
import { mezcla } from '../../comun/numeros';
import { fundir, type Pieza } from '../comun/piezas';
import { SUBIDA } from './orden';
import { BLANCO, bloque, borde, conRebote, dePista, LADOS, malla, tenir, TINTA, type Taller } from './piezas';
import { relieve } from './relieve';
import type { Salvas, SonidoDePodio, Turno } from './tipos';

/** Oro, plata y bronce */
const METAL = ['#e8b95b', '#bcc6de', '#db8c55'];
const ANCHO = 2.85;
const LARGO = 2.6;

interface Torre {
  grupo: THREE.Group;
  x: number;
  alto: number;
  empieza: number;
  /** ya levantó polvo */
  llego: boolean;
}

/** El cartel con el puesto, adelante */
function cartel(puesto: number, alto: number): Pieza[] {
  const lado = Math.min(1.45, alto - 0.22);
  const y = alto - 0.12 - lado / 2 - 0.02;
  return [
    { forma: bloque(lado + 0.14, lado + 0.14, 0.2, 0.09), color: TINTA, lugar: [0, y, LARGO / 2 + 0.02] },
    { forma: bloque(lado, lado, 0.2, 0.08), color: BLANCO, lugar: [0, y, LARGO / 2 + 0.08] },
    ...relieve(String(puesto), { alto: lado * 0.66, hondo: 0.08, bisel: 0.025 }).map((geometria): Pieza => ({
      forma: geometria,
      color: TINTA,
      lugar: [0, y, LARGO / 2 + 0.18]
    }))
  ];
}

/** Un cubito dorado en cada esquina: solo para la torre del primero */
const esquinas = (alto: number): Pieza[] =>
  LADOS.flatMap(a =>
    LADOS.map((b): Pieza => ({
      forma: bloque(0.36, 0.36, 0.36, 0.06),
      color: '#f3d879',
      lugar: [a * (ANCHO / 2 - 0.02), alto + 0.07, b * (LARGO / 2 - 0.02)]
    }))
  );

function armarTorre(puesto: number, alto: number, { tema, liso, pared, piso }: Taller): THREE.Group {
  const grupo = new THREE.Group();
  const metal = METAL[puesto - 1];
  const cuerpo: Pieza = {
    forma: bloque(ANCHO, alto + 1, LARGO, 0.08),
    color: metal,
    lugar: [0, (alto - 1) / 2 - 0.02, 0]
  };
  const tapa: Pieza = {
    forma: new THREE.PlaneGeometry(ANCHO - 0.3, LARGO - 0.3),
    color: tema.piso,
    lugar: [0, alto + 0.02, 0],
    giro: [-Math.PI / 2, 0, 0]
  };
  malla(grupo, dePista(fundir([cuerpo], true)), pared);
  malla(grupo, dePista(fundir([tapa], true)), piso).castShadow = false;
  const detalles = [
    ...borde(ANCHO + 0.08, LARGO + 0.08, alto + 0.05, tenir(metal, '#ffffff', 0.55), { grosor: 0.24 }),
    ...cartel(puesto, alto),
    ...(puesto === 1 ? esquinas(alto) : [])
  ];
  malla(grupo, fundir(detalles, true), liso);
  return grupo;
}

export class Torres {
  private lista: Torre[] = [];

  constructor(
    private raiz: THREE.Object3D,
    private taller: Taller
  ) {}

  /** La torre de los tres primeros. Los demás tienen una baldosa blanca en el piso */
  poner({ conTorre, jugador, alto, x, z, sale }: Turno) {
    if (!conTorre) {
      const baldosa: Pieza = { forma: bloque(1.1, 0.1, 1.1, 0.03), color: BLANCO, lugar: [x, 0.05, z] };
      malla(this.raiz, fundir([baldosa], true), this.taller.liso);
      return;
    }

    const grupo = armarTorre(jugador.puesto, alto, this.taller);
    grupo.position.set(x, -alto - 0.4, z);
    this.raiz.add(grupo);
    this.lista.push({ grupo, x, alto, empieza: sale - SUBIDA + 0.05, llego: false });
  }

  actualizar(t: number, salva: Salvas, suena: (q: SonidoDePodio) => void) {
    for (const torre of this.lista) {
      const avance = (t - torre.empieza) / SUBIDA;
      torre.grupo.position.y = mezcla(-torre.alto - 0.4, 0, conRebote(avance));
      torre.grupo.visible = avance > 0;
      if (avance > 0 && !torre.llego) {
        torre.llego = true;
        suena('sube');
        for (const corrido of [-1, 0, 1]) {
          salva({ x: torre.x + corrido, y: 0.1, z: 1.1 }, 7, 'polvo');
        }
      }
    }
  }
}
