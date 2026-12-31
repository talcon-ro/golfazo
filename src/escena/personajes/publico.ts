/* Toda la gente del fondo de una cancha: los de los pilares y las islas (pilas.ts), topos, ranas, loritos, ovejas nube y el globo. Acá se reparte quién va en cada lugar y se avisa a cada grupo lo que pasa en la partida */
import * as THREE from 'three';
import { azar } from '../../comun/azar';
import type { V3 } from '../../comun/tipos';
import type { Tema } from '../../configuracion/colores/tema';
import { Globo } from './globo';
import { actualizarBandada, poblarCielo, type Cielo } from './loritos';
import { Sorteo } from './nacer';
import { actualizarOveja, nuevasOvejas, type Oveja } from './ovejas';
import { actualizarPila } from './pilas';
import { actualizarRana, poblarCharca, type Charca } from './ranas';
import type { Anillo, Animo, Cuadro, Pila, Sitio } from './tipos';
import { actualizarTopo, nuevoTopo, reaccionarTopo, type Topo } from './topos';
import { Tropa } from './tropa';

/** Desde qué distancia se usan los modelos livianos */
const LEJOS = 26;
/** Una esfera de este radio alcanza para tapar a cualquiera, con los que lleve encima */
const CONTORNO = 6;
/** En el anime los personajes van "de a dos": un dibujo nuevo cada dos cuadros de cine, 12 por segundo. El paisaje y la
    cámara siguen fluidos, como en la tele */
const CUADRO_DE_ANIME = 1 / 12 - 0.004;
/** Y como entre un dibujo y otro la cámara puede girar, se dibuja también a los que están cerca del borde */
const CONTORNO_DE_ANIME = 14;

/** Desde dónde se mira y qué entra en la pantalla, medido desde la cancha */
export interface Vista {
  ojo: V3;
  cuadro: THREE.Frustum;
}
const ORIGEN: V3 = { x: 0, y: 0, z: 0 };

/** Todos los personajes de una cancha */
export class Publico {
  private tropa: Tropa;
  readonly raiz: THREE.Group;
  /** cuánto baja lo que vuela, para no tapar la cancha en la vista aérea */
  baja = 0;
  /** con gráficos bajos se ve uno de cada dos */
  pocos = false;
  private contorno = new THREE.Sphere(new THREE.Vector3(), CONTORNO);
  /** segundos desde el último dibujo */
  private pasaron = 0;
  private pilas: Pila[] = [];
  private topos: Topo[] = [];
  private charca: Charca;
  private cielo: Cielo;
  private ovejas: Oveja[] = [];
  private globo: Globo | null = null;

  /** Sin anillo no hay ovejas ni globo */
  constructor(
    pilares: V3[],
    sitios: Sitio[],
    semilla: number,
    private tema: Tema,
    private anillo: Anillo | null = null
  ) {
    this.tropa = new Tropa(tema.pueblo);
    this.contorno.radius = tema.anime ? CONTORNO_DE_ANIME : CONTORNO;
    this.raiz = this.tropa.raiz;
    const sorteo = new Sorteo(azar(semilla * 311 + 7), tema);
    for (const pilar of pilares) {
      // los vecinos del barrio son más altos: van de a menos
      const cuantos = 2 + ((sorteo.azar() * (tema.pueblo ? 1.6 : 2.6)) | 0);
      this.pilas.push(sorteo.pila(pilar, cuantos, 1.3 + sorteo.azar() * 0.4));
    }

    this.charca = poblarCharca(this.poblarIslas(sitios, sorteo), sorteo);
    this.cielo = poblarCielo(pilares, sorteo);
    if (anillo) {
      this.ovejas = nuevasOvejas(sorteo);
      const pasajero = sorteo.pila(ORIGEN, 1, 1.35);
      this.pilas.push(pasajero);
      this.globo = new Globo(tema, semilla, pasajero, anillo);
      this.raiz.add(this.globo.raiz);
    }

    // la primera pasada solo cuenta las piezas que hacen falta
    this.actualizar(0, 0, ORIGEN);
    this.tropa.armar();
    this.actualizar(0, 0, ORIGEN);
  }

  /** En cada isla: una pista para las ranas, un hoyo con topo, o gente sola y de a dos. Devuelve las pistas */
  private poblarIslas(sitios: Sitio[], sorteo: Sorteo): V3[] {
    const islas = new Map<number, Sitio[]>();
    for (const sitio of sitios) {
      if (sitio.jardin) {
        this.pilas.push(sorteo.vecino(sitio, sitio.jardin));
        continue;
      }

      islas.set(sitio.isla, [...(islas.get(sitio.isla) ?? []), sitio]);
    }

    const pistas: V3[] = [];
    for (const [isla, lugares] of islas) {
      lugares.forEach((sitio, j) => {
        const tamano = (sitio.lejos ? 1.7 : 1.35) + sorteo.azar() * 0.45;
        const conPista = j === 0 && (isla % 2 === 0 || lugares.length > 3);
        const conTopo = (j === 1 && isla % 3 !== 1) || (j === 0 && lugares.length === 1 && isla % 3 === 0);
        if (conPista) {
          pistas.push(sitio);
        } else if (conTopo) {
          this.topos.push(nuevoTopo(sitio, tamano * 1.1, sorteo));
        } else {
          this.pilas.push(sorteo.pila(sitio, sorteo.azar() < 0.3 ? 2 : 1, tamano));
        }
      });
    }

    return pistas;
  }

  /** Reaccionan los que están cerca de un punto; la ola sube por cada pila. `parte`: qué proporción se entera, de 0 a 1 */
  reaccionar(animo: Animo, dura: number, parte = 1, en?: V3) {
    const cerca = (punto: V3, radio = 22) => !en || Math.hypot(punto.x - en.x, punto.z - en.z) < radio;
    for (const pila of this.pilas) {
      if (cerca(pila) && Math.random() < parte) {
        reaccionarPila(pila, animo, dura);
      }
    }

    if (animo === 'quieto') {
      return;
    }

    for (const topo of this.topos) {
      if (cerca(topo.lugar, 26) && Math.random() < parte) {
        reaccionarTopo(topo, animo, dura);
      }
    }

    for (const rana of this.charca.ranas) {
      if (animo !== 'lamento' && cerca(rana.hasta)) {
        rana.espera = Math.min(rana.espera, Math.random() * 0.4);
      }
    }

    for (const bandada of this.cielo.bandadas) {
      if (animo === 'festejo' && cerca(bandada.hasta, 16)) {
        bandada.espera = Math.min(bandada.espera, Math.random() * 0.5);
      }
    }
  }

  /** La ola de la tribuna: arranca de un lado y va pasando de pila en pila */
  ola() {
    const xs = this.pilas.map(p => p.x);
    const desde = Math.min(...xs);
    const largo = Math.max(1, Math.max(...xs) - desde);
    for (const pila of this.pilas) {
      for (const bicho of pila.bichos) {
        bicho.animo = 'festejo';
        bicho.tAnimo = (-(pila.x - desde) / largo) * 2.6 - bicho.nivel * 0.08;
        bicho.dura = 1.3;
      }
    }

    for (const topo of this.topos) {
      topo.meta = 1;
      topo.falta = 3;
      topo.grita = 3;
    }
  }

  /** Dónde está cada pila, para poder tocarla */
  get lugares(): V3[] {
    return (this.raiz.visible ? this.pilas : [])
      .filter((pila, i) => pila !== this.globo?.pasajero && !this.falta(i))
      .map(({ x, y, z, tamano, bichos }) => ({ x, y: y + (bichos.length > 1 ? 1.4 : 0.6) * tamano, z }));
  }

  /** Con gráficos bajos, los impares no están */
  private falta = (i: number) => this.pocos && i % 2 === 1;

  /** foco: lo que miran. vista: para dibujar solo a los que se ven, y más simples a los que están lejos */
  actualizar(dt: number, reloj: number, foco: V3, vista?: Vista) {
    this.pasaron += dt;
    if (this.tema.anime && vista && this.pasaron < CUADRO_DE_ANIME) {
      return;
    }

    this.dibujar(this.pasaron, reloj, foco, vista);
    this.pasaron = 0;
  }

  private dibujar(dt: number, reloj: number, foco: V3, vista?: Vista) {
    const { tropa, charca, cielo } = this;
    const cuadro: Cuadro = { dt, reloj, foco };
    const elegirDetalle = (punto: V3, falta = false) => {
      if (vista) {
        const { ojo, cuadro: loQueSeVe } = vista;
        this.contorno.center.set(punto.x, punto.y + CONTORNO / 2, punto.z);
        tropa.liviano =
          (punto.x - ojo.x) ** 2 + (punto.y - ojo.y) ** 2 + (punto.z - ojo.z) ** 2 > LEJOS * LEJOS;
        tropa.escondido = falta || !loQueSeVe.intersectsSphere(this.contorno);
      }
    };

    this.globo?.navegar(dt, reloj, this.baja);
    this.pilas.forEach((pila, i) => {
      elegirDetalle(pila, pila !== this.globo?.pasajero && this.falta(i));
      actualizarPila(pila, tropa, this.tema, cuadro);
    });
    this.topos.forEach((topo, i) => {
      elegirDetalle(topo.lugar, this.falta(i));
      actualizarTopo(topo, tropa, cuadro);
    });
    charca.ranas.forEach((rana, i) => {
      elegirDetalle(rana.hasta, this.falta(i));
      actualizarRana(rana, charca, tropa, cuadro);
    });
    cielo.bandadas.forEach((bandada, i) => {
      elegirDetalle(bandada.loritos[0].lugar, this.falta(i));
      actualizarBandada(bandada, cielo, tropa, cuadro);
    });
    this.ovejas.forEach((oveja, i) => {
      elegirDetalle(oveja.lugar, this.falta(i));
      actualizarOveja(oveja, this.anillo!, this.baja, tropa, cuadro);
    });

    tropa.cerrar();
  }

  soltar() {
    this.tropa.soltar();
  }
}

/** Si ya están festejando, nada los distrae */
function reaccionarPila(pila: Pila, animo: Animo, dura: number) {
  for (const bicho of pila.bichos) {
    const festejando = bicho.animo === 'festejo' && bicho.tAnimo < bicho.dura;
    if (!festejando || animo === 'festejo') {
      bicho.animo = animo;
      bicho.tAnimo = -bicho.nivel * 0.13;
      bicho.dura = dura;
      bicho.acto = 'nada';
      bicho.faltaActo = dura + 1 + Math.random() * 3;
    }
  }
}
