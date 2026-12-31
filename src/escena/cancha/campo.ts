/* La cancha entera en 3D: todos los hoyos armados como torres vecinas. Acá se decide qué va y en qué orden; cada parte está en su archivo */
import * as THREE from 'three';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Ambientacion } from '../../canchas/tipos';
import type { V3 } from '../../comun/tipos';
import type { Tema } from '../../configuracion/colores/tema';
import { sentarVecinos } from '../barrio/jardines';
import { ponerLuciernagas } from '../anime/luciernagas';
import { plantarLomas } from '../anime/plantar';
import { Tren } from '../anime/tren';
import { armarValle, nivelDelValle } from '../anime/valle';
import { armarPueblo } from '../barrio/pueblo';
import { matAero, matGel } from '../bahia/materiales';
import { Paisaje } from '../bahia/paisaje';
import { fundir } from '../comun/piezas';
import { soltar } from '../comun/soltar';
import { matCancha } from '../materiales/cancha';
import { matFantasma, TAMANO } from '../materiales/fantasma';
import { CIELO, UNIFORMES } from '../materiales/uniformes';
import { ponerLuces } from '../navidad/luces';
import type { Sitio } from '../personajes/tipos';
import { AdornosPuestos } from './adornos';
import {
  mirarAlrededor,
  ponerAdornosDelMapa,
  ponerCubosSalientes,
  ponerIslasDeFondo,
  ponerPilaresConPublico,
  ponerTorres,
  ponerTribunas,
  type Alrededor
} from './alrededor';
import { Banderas } from './banderas';
import { BordesPortal } from './bordesPortal';
import { COPOS, PETALOS, ponerCaida } from './caida';
import { Cajas } from './cajas';
import { ponerCopas } from './copas';
import { ponerImpulsos } from './impulsos';
import { Mecanismos } from './mecanismos';
import { empezarObra, hoyoEnObra, type Obra, type PisoEnObra } from './obra';
import { ponerCostados, ponerObstaculos, ponerParedes } from './paredes';
import { ponerBaldosaDeSalida, ponerPiso } from './piso';
import { Portales } from './portales';
import { ponerPuntajes } from './puntajes';
import type { Lugar } from './repartir';

export interface OpcionesDeCampo {
  /** cuánto decorado y cuánta gente */
  ambiente?: Ambientacion;
  /** nada alrededor: mientras se edita un mapa */
  solo?: boolean;
  /** el número de cada bandera. Si no se dice, 1, 2, 3… */
  numeros?: number[];
}

/** Lo que cambia de un cuadro a otro en el hoyo que se juega */
export interface EstadoDelHoyo {
  tiempo: number;
  cajas: { vuelve: number }[];
  /** a qué distancia de cada copa está la pelota más próxima */
  cerca: number[];
  camara: V3;
}

/** Junta los triángulos de un piso. "ih": de qué hoyo es cada punto, para helar uno solo */
function geometriaDelPiso({ malla, hoyos }: PisoEnObra) {
  const geometria = malla.geometria();
  geometria.setAttribute('ih', new THREE.Float32BufferAttribute(hoyos, 1));
  return geometria;
}

export class Campo {
  raiz = new THREE.Group();
  /** el hoyo que se juega: el resto de la cancha se acomoda a su alrededor */
  actual = 0;
  centro: V3;
  radio: number;
  caja: Obra['caja'];
  /** lo que ocupa cada torre, y hasta qué altura llega */
  ocupado: Obra['ocupado'];
  /** dónde va el público */
  pilares: V3[];
  sitios: Sitio[];
  /** cuánto se levantó cada bandera de su hoyo: se las puede llevar un ovni */
  banderaAlzada: number[] = [];
  private bahia: Paisaje | null = null;
  private tren: Tren | null = null;
  private adornos: AdornosPuestos;
  private mecanismos: Mecanismos;
  private portales: Portales;
  private bordes: BordesPortal | null = null;
  private cajas: Cajas;
  private banderas: Banderas;

  constructor(
    public lugares: Lugar[],
    public tema: Tema,
    semilla: number,
    { ambiente, solo = false, numeros = lugares.map((_, i) => i + 1) }: OpcionesDeCampo = {}
  ) {
    const obra = empezarObra(lugares, tema, semilla, solo);
    this.centro = obra.centro;
    this.radio = obra.radio;
    this.caja = obra.caja;
    this.ocupado = obra.ocupado;
    this.pilares = obra.pilares;
    this.sitios = obra.sitios;
    lugares.forEach((_, i) => {
      const hoyo = hoyoEnObra(obra, i);
      ponerPiso(obra, hoyo);
      ponerParedes(obra, hoyo);
      ponerCostados(obra, hoyo);
      ponerObstaculos(obra, hoyo);
      ponerTorres(obra, hoyo);
      ponerAdornosDelMapa(obra, hoyo);
      ponerTribunas(obra, hoyo);
      ponerBaldosaDeSalida(obra, hoyo);
      ponerCubosSalientes(obra, hoyo);
    });
    const alrededor = mirarAlrededor(obra);
    ponerPilaresConPublico(obra, alrededor, solo ? 0 : (ambiente?.gente ?? 1));
    ponerIslasDeFondo(obra, alrededor, ambiente);
    if (tema.pueblo) {
      sentarVecinos(obra, alrededor, solo ? 0 : (ambiente?.gente ?? 1));
      this.raiz.add(armarPueblo(obra, alrededor, semilla, solo ? 0 : (ambiente?.torres ?? 1)));
    }

    if (tema.anime) {
      this.ponerAnime(obra, alrededor, semilla, !solo);
    }

    if (obra.aero) {
      this.ponerMar(obra, alrededor, semilla, solo ? 0 : (ambiente?.torres ?? 1));
    }

    UNIFORMES.uNieve.value = tema.navidad ? 1 : 0;
    const cuanto = solo ? 0 : 1;
    if (tema.navidad) {
      ponerLuces(lugares, this.raiz);
      ponerCaida(obra, alrededor, { caida: COPOS, cuanto }, this.raiz);
    } else if (tema.anime) {
      ponerCaida(obra, alrededor, { caida: PETALOS, cuanto }, this.raiz);
    }

    this.ponerMallas(obra);
    this.adornos = new AdornosPuestos(obra.adornos, this.raiz);
    this.mecanismos = new Mecanismos(lugares, tema, this.raiz);
    ponerImpulsos(lugares, tema, this.raiz);
    this.portales = new Portales(lugares, tema, this.raiz);
    if (lugares.some(({ mundo }) => mundo.pasos.length)) {
      this.bordes = new BordesPortal(lugares, this.raiz);
    }

    this.cajas = new Cajas(lugares, tema, this.raiz);
    ponerCopas(lugares, tema, this.raiz);
    ponerPuntajes(lugares, this.raiz);
    this.banderas = new Banderas(lugares, tema, numeros, this.raiz);
  }

  /** El valle de Colina Sakura. completo: con el tren, las plantas y las luciérnagas; mientras se edita va solo el suelo */
  private ponerAnime(obra: Obra, alrededor: Alrededor, semilla: number, completo: boolean) {
    if (completo) {
      const nivel = nivelDelValle(obra.lugares);
      this.tren = new Tren(obra, nivel);
      this.raiz.add(this.tren.raiz, ponerLuciernagas(obra, nivel, semilla));
    }

    this.raiz.add(armarValle(obra, alrededor, semilla, completo));
    plantarLomas(this.raiz, obra, semilla);
  }

  /** Mar, islas, ciudad y burbujas de los mundos de vidrio, y sus obstáculos de gel */
  private ponerMar(obra: Obra, { libre, estorba }: Alrededor, semilla: number, cuanto: number) {
    const zona = {
      centro: obra.centro,
      radio: obra.radio,
      caja: obra.caja,
      libre,
      tapa: estorba,
      ocupar: (x: number, z: number, r: number) => {
        obra.ocupado.push({ x, z, r });
      },
      cielo: { arriba: CIELO.a, abajo: CIELO.b }
    };
    this.bahia = new Paisaje(zona, semilla, cuanto);
    this.raiz.add(this.bahia.raiz);
    if (obra.geles.length) {
      const geles = new THREE.Mesh(fundir(obra.geles, true), matGel());
      geles.castShadow = geles.receiveShadow = true;
      this.raiz.add(geles);
    }
  }

  /** Paredes y torres, piso y marcas: tres mallas para toda la cancha */
  private ponerMallas({ aero, solo, tema, macizo, piso, pisoFantasma, pisoFalso, marcas }: Obra) {
    const gMacizo = macizo.geometria();
    const pared = new THREE.Mesh(
      aero ? toCreasedNormals(gMacizo, 0.5) : gMacizo,
      aero ? matAero('pared') : matCancha('pared', { roughness: 0.5, metalness: 0.02 })
    );
    pared.castShadow = pared.receiveShadow = true;
    // en un piso oscuro cualquier reflejo se nota mucho y molesta: ese va mate
    const matPiso = aero ? matAero('piso') : matCancha('piso', { roughness: 0.42 }, tema.oscuro);
    const suelo = new THREE.Mesh(geometriaDelPiso(piso), matPiso);
    suelo.receiveShadow = true;
    const pintado = new THREE.Mesh(
      marcas.geometria(),
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.5,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
        side: THREE.DoubleSide
      })
    );
    pintado.receiveShadow = true;
    this.raiz.add(pared, suelo, pintado);
    if (solo) {
      this.ponerPisoInvisible(pisoFantasma, TAMANO.fantasma);
      this.ponerPisoInvisible(pisoFalso, TAMANO.falso);
    }
  }

  /** Mientras se edita hay que ver dónde están */
  private ponerPisoInvisible(piso: PisoEnObra, tamano: number) {
    if (piso.hoyos.length) {
      this.raiz.add(new THREE.Mesh(geometriaDelPiso(piso), matFantasma(tamano)));
    }
  }

  /** Dónde quedó un hoyo en la cancha armada */
  origenDe(hoyo: number): V3 {
    return this.lugares[hoyo].origen;
  }

  /** Corre toda la cancha para que ese hoyo quede en su lugar */
  irAlHoyo(hoyo: number) {
    this.actual = hoyo;
    const origen = this.origenDe(hoyo);
    this.raiz.position.set(-origen.x, -origen.y, -origen.z);
    UNIFORMES.uHoyo.value = hoyo;
  }

  golpearBumper(indice: number) {
    this.mecanismos.golpearBumper(this.actual, indice);
  }

  ocultarBanderas() {
    this.banderas.ocultar();
  }

  golpearSaltador(indice: number) {
    this.mecanismos.golpearSaltador(this.actual, indice);
  }

  golpearPortal(indice: number) {
    this.portales.golpear(this.actual, indice);
  }

  golpearBorde(indice: number) {
    this.bordes?.golpear(this.actual, indice);
  }

  actualizar(dt: number, reloj: number, { tiempo, cajas, cerca, camara }: EstadoDelHoyo) {
    const relojDe = (hoyo: number) => (hoyo === this.actual ? tiempo : reloj);
    this.mecanismos.actualizar(dt, reloj, relojDe);
    this.portales.actualizar(dt, reloj);
    this.bordes?.actualizar(dt);
    this.adornos.actualizar(reloj);
    this.bahia?.actualizar(reloj);
    this.tren?.actualizar(reloj);
    const ojo = {
      x: camara.x - this.raiz.position.x,
      y: camara.y - this.raiz.position.y,
      z: camara.z - this.raiz.position.z
    };
    this.cajas.actualizar(dt, reloj, ojo, (hoyo, i) => hoyo === this.actual && cajas[i]?.vuelve > 0);
    this.banderas.actualizar(dt, reloj, ojo, (hoyo, i) => {
      const sube = hoyo === this.actual ? Math.max(0, 1 - (cerca[i] ?? 9) / 2.6) * 2.4 : 0;
      return sube + (i ? 0 : (this.banderaAlzada[hoyo] ?? 0));
    });
  }

  soltar() {
    soltar(this.raiz);
  }
}
