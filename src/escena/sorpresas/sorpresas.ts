/* Maneja las sorpresas del cielo: cuál está pasando, si entra en lo que se ve y qué pasa al tocarla. Las coordenadas son las de la cancha entera (Campo.raiz) */
import * as THREE from 'three';
import type { V3 } from '../../comun/tipos';
import { Chispas } from '../efectos/chispas';
import type { Escena } from '../escena';
import { avioneta } from './avioneta';
import { ballena } from './ballena';
import { carpinchos } from './carpinchos';
import { buscarCielo, type Marco } from './cieloLibre';
import { fuegos } from './fuegos';
import { fugaces } from './fugaces';
import { globos } from './globos';
import { lluvia } from './lluvia';
import { luciernagas } from './luciernagas';
import { luna } from './luna';
import { nieve } from './nieve';
import { ovni } from './ovni';
import { pelotas } from './pelotas';
import { confeti, ola, serpentina } from './publico';
import { grullas } from './grullas';
import { trineo } from './trineo';
import type { IdFenomeno, Sorpresa, Tocable } from './tipos';

const SORPRESAS: Record<IdFenomeno, (sorpresas: Sorpresas) => Sorpresa> = {
  globos,
  pelotas,
  ovni,
  avioneta,
  ballena,
  fuegos,
  luna,
  fugaces,
  nieve,
  lluvia,
  ola,
  serpentina,
  luciernagas,
  confeti,
  carpinchos,
  trineo,
  grullas
};

/** Cielo libre que necesita cada una para salir durante una partida */
const LUGAR: Partial<Record<IdFenomeno, number>> = {
  globos: 0.08,
  ovni: 0.15,
  ballena: 0.16,
  luna: 0.12,
  fugaces: 0.09,
  fuegos: 0.14,
  luciernagas: 0.08
};

interface Activa extends Sorpresa {
  id: IdFenomeno;
  t: number;
  /** se está preparando, todavía no se ve */
  espera?: boolean;
}

/** Dónde va, cuánto mide y cuánto gira una copia */
export interface Copia {
  x: number;
  y: number;
  z: number;
  tamano?: number | [number, number, number];
  giro?: [number, number, number];
}

/** Las que son de personajes, y las que son solo el tiempo que hace */
const CON_PERSONAJES = new Set<string>(['ballena', 'serpentina', 'ola', 'carpinchos', 'trineo']);
/** Cruzan todo el cielo: necesitan una fila larga despejada */
const DE_COSTADO = new Set<string>(['avioneta', 'trineo', 'grullas']);
const DEL_TIEMPO = new Set<string>(['luna', 'fugaces', 'nieve', 'lluvia', 'luciernagas']);

/** Las sorpresas del cielo de una cancha */
export class Sorpresas {
  raiz = new THREE.Group();
  chispas = new Chispas(620);
  activas: Activa[] = [];
  /** avisa cuando se toca algo: 'globo', 'ovni', 'avioneta', 'luna', 'ballena' */
  alTocar: (que: string, punto: V3) => void = () => {};
  /** ¿pasan durante una partida? En el menú pasan entre las torres */
  enPartida = false;
  /** botones y carteles que tapan la pantalla */
  tapado: () => DOMRect[] = () => [];
  private puesto = false;
  private cielo: Marco | null = null;
  private ayuda = new THREE.Object3D();
  private v = new THREE.Vector3();

  constructor(public escena: Escena) {}

  /** El plano lejano donde pasa todo durante una partida. En el menú no hay */
  get marco() {
    return this.enPartida ? this.cielo : null;
  }

  /** Tamaño de las cosas: las canchas grandes se miran desde más lejos */
  get tamano() {
    const m = this.marco;
    return m ? m.media * 0.052 * Math.min(1, 0.5 + m.proporcion * 0.5) : this.escena.campo.radio / 17;
  }

  /** El lugar se busca una sola vez, cuando empieza cada sorpresa */
  mirar() {
    this.cielo = buscarCielo(this.escena.campo, this.escena.cam.lente, this.tapado());
  }

  /** ¿Entra esa sorpresa en el cielo que se ve ahora? Hay que haber mirado antes */
  cabe(id: IdFenomeno) {
    if (!this.enPartida) {
      return true;
    }

    const m = this.cielo;
    if (!m || (!m.lejos && (id === 'luna' || id === 'fugaces'))) {
      return false;
    }

    const dePie = m.proporcion < 1;
    return DE_COSTADO.has(id)
      ? m.fila.largo > (dePie ? 0.35 : 0.5)
      : m.hueco.r > (LUGAR[id] ?? 9) * (dePie ? 0.62 : 1);
  }

  /** Punto del plano lejano que se ve en ese lugar de la pantalla */
  enPlano(x: number, y: number, m = this.cielo!) {
    return m.camara
      .clone()
      .addScaledVector(m.adelante, m.distancia)
      .addScaledVector(m.derecha, x * m.media)
      .addScaledVector(m.arriba, y * m.media);
  }

  /** Punto alrededor de la cancha según la cámara: hacia la derecha y hacia el fondo, en radios. En la compu los botones tapan la izquierda y por eso todo está pensado para la derecha; con la pantalla de pie se centra */
  alCostado(derecha: number, fondo: number, y = 0): THREE.Vector3 {
    const { centro, radio } = this.escena.campo;
    const a = this.escena.cam.yaw;
    const u = innerWidth < innerHeight ? (derecha - 0.4) * 0.62 : derecha;
    return new THREE.Vector3(
      centro.x + (Math.sin(a) * u + Math.cos(a) * fondo) * radio,
      y,
      centro.z + (Math.cos(a) * u - Math.sin(a) * fondo) * radio
    );
  }

  /** Una malla para muchas copias iguales */
  copias(geometria: THREE.BufferGeometry, m: THREE.Material, cuantas: number, sombra = true) {
    const malla = new THREE.InstancedMesh(geometria, m, cuantas);
    malla.frustumCulled = false;
    malla.castShadow = sombra;
    this.raiz.add(malla);
    return malla;
  }

  ponerCopia(malla: THREE.InstancedMesh, i: number, { x, y, z, tamano = 1, giro = [0, 0, 0] }: Copia) {
    const objeto = this.ayuda;
    objeto.position.set(x, y, z);
    objeto.rotation.set(...giro);
    if (typeof tamano === 'number') {
      objeto.scale.setScalar(Math.max(1e-4, tamano));
    } else {
      objeto.scale.set(...tamano);
    }

    objeto.updateMatrix();
    malla.setMatrixAt(i, objeto.matrix);
    malla.instanceMatrix.needsUpdate = true;
  }

  activa(id: IdFenomeno) {
    return this.activas.some(a => a.id === id);
  }

  /** En los estilos menos cuquis no pasan los personajes, y en el nada cuqui no hay fiesta */
  vaConElEstilo(id: string) {
    const { personajes, fiesta } = this.escena.estilo;
    return (personajes || !CON_PERSONAJES.has(id)) && (fiesta || DEL_TIEMPO.has(id));
  }

  /** Empieza una sorpresa. Devuelve false si ya está pasando o no entra */
  lanzar(id: IdFenomeno): boolean {
    if (this.activa(id) || !this.vaConElEstilo(id) || !this.escena.campo) {
      return false;
    }

    if (!this.puesto) {
      this.puesto = true;
      this.raiz.add(this.chispas.malla);
      this.escena.raiz.add(this.raiz);
    }

    const conNiebla = this.chispas.malla.material as THREE.MeshBasicMaterial;
    if (!this.enPartida) {
      conNiebla.fog = true;
      this.activas.push({ ...SORPRESAS[id](this), id, t: 0 });
      return true;
    }

    if (!this.cabe(id)) {
      return false;
    }

    conNiebla.fog = false;
    this.lanzarEscondida(id);
    return true;
  }

  /** En una partida nada tiene que frenar el juego: se arma escondida y aparece recién cuando la placa de video la tiene lista */
  private lanzarEscondida(id: IdFenomeno) {
    const antes = new Set(this.raiz.children);
    const activa: Activa = { ...SORPRESAS[id](this), id, t: 0, espera: true };
    const nuevos = this.raiz.children
      .filter(objeto => !antes.has(objeto))
      .map(objeto => ({ objeto, visible: objeto.visible }));
    for (const { objeto } of nuevos) {
      objeto.visible = false;
      objeto.traverse(q => {
        q.castShadow = false;
        const material = (q as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
        if (material?.fog) {
          material.fog = false;
        }
      });
    }

    this.activas.push(activa);
    void this.escena.preparar(this.raiz).then(() => {
      for (const { objeto, visible } of nuevos) {
        objeto.visible = visible;
      }

      activa.espera = false;
    });
  }

  /** Corta todo de golpe */
  cortar() {
    for (const a of this.activas) {
      a.fin?.();
    }

    this.activas = [];
    this.chispas.limpiar();
    this.escena.campo?.banderaAlzada.fill(0);
  }

  actualizar(dt: number) {
    if (!this.puesto) {
      return;
    }

    this.raiz.position.copy(this.escena.campo.raiz.position);
    this.raiz.visible = this.seVe();
    for (const a of [...this.activas]) {
      if (a.espera) {
        continue;
      }

      a.t += dt;
      if (a.t >= a.dura) {
        a.fin?.();
        this.activas.splice(this.activas.indexOf(a), 1);
      } else {
        a.paso(dt, a.t);
      }
    }

    this.chispas.actualizar(dt);
  }

  /** En una partida, si la cámara se dio vuelta o se acercó demasiado, no se dibujan */
  private seVe() {
    const m = this.marco;
    if (!m) {
      return true;
    }

    const camara = this.escena.cam.lente;
    if (camara.getWorldDirection(this.v).dot(m.adelante) <= 0.1) {
      return false;
    }

    const avance = this.v.copy(camara.position).sub(this.raiz.position).sub(m.camara).dot(m.adelante);
    return m.distancia - avance > m.distancia * 0.5;
  }

  /** Toca lo que haya cerca de ese punto de la pantalla */
  tocar(x: number, y: number, dedo: number): boolean {
    const o = this.raiz.position;
    let tocado: Tocable | null = null;
    let cerca = 1;
    for (const q of this.activas.flatMap(a => a.toca?.() ?? [])) {
      const centro = this.escena.aPantalla({ x: q.p.x + o.x, y: q.p.y + o.y, z: q.p.z + o.z });
      if (centro.z > 1) {
        continue;
      }

      const borde = this.escena.aPantalla({ x: q.p.x + o.x, y: q.p.y + o.y + q.radio, z: q.p.z + o.z });
      const lejos =
        Math.hypot(centro.x - x, centro.y - y) / Math.max(dedo, Math.abs(borde.y - centro.y) * 1.15);
      if (lejos < cerca) {
        cerca = lejos;
        tocado = q;
      }
    }

    tocado?.alTocar();
    return !!tocado;
  }
}
