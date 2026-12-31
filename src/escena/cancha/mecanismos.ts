/* Lo que se mueve en la cancha: bumpers, saltadores, molinetes, bloques móviles y ventiladores */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { TAU } from '../../comun/numeros';
import type { V3 } from '../../comun/tipos';
import type { Tema } from '../../configuracion/colores/tema';
import { MEDIDAS } from '../../configuracion/medidas';
import { posMovil } from '../../mundo/mecanismos';
import type { Aspa, Movil, Trampolin, Ventilador } from '../../mundo/tipos';
import { geoAdorno } from '../adornos/adornos';
import { ASPECTOS } from '../adornos/aspectos';
import { matBarra } from '../bahia/barra';
import { matGel } from '../bahia/materiales';
import { alturaMastil, gAroViento, gBumperGel, gHelice, gSaltadorGel } from '../bahia/mecanismos';
import { matColor } from '../comun/colores';
import { Corrientes } from '../efectos/corrientes';
import { rayado } from './materiales';
import { gBarra, gBumper, gEje, gGuarda, gPalas, gSaltador } from './modelos';
import type { Lugar } from './repartir';
import { deTodos, Serie } from './repetidos';

/** Altura del centro de un ventilador */
const ALTO_VENTILADOR = 1.15;
/** Hacia dónde mira algo que empuja en esa dirección */
const giroHacia = (d: { dx: number; dz: number }) => Math.atan2(-d.dz, d.dx);

/** Un bloque móvil con la forma de un objeto */
interface Disfrazado {
  serie: Serie<Movil>;
  medida: [number, number, number];
  /** es un pez: mira para donde va y mueve la cola */
  nada: boolean;
}

export class Mecanismos {
  private bumpers: Serie<V3>;
  private saltadores: Serie<Trampolin>;
  private barras: Serie<{ aspa: Aspa; brazo: number }>;
  private ejes: Serie<Aspa>;
  private moviles: Serie<Movil>;
  private disfrazados: Disfrazado[];
  private helices: Serie<Ventilador>;
  private color = new THREE.Color();

  constructor(lugares: Lugar[], tema: Tema, padre: THREE.Group) {
    const aero = !!tema.aero;
    const [color, detalle] = tema.mecanismos;
    const base = aero ? '#dff1fa' : '#241b38';
    const material = aero ? matGel() : matColor({ roughness: 0.32 });
    this.bumpers = new Serie(
      aero ? gBumperGel(color) : gBumper(color, detalle),
      material,
      deTodos(lugares, mundo => mundo.bumpers),
      padre
    );
    this.saltadores = new Serie(
      aero ? gSaltadorGel(tema.bandera) : gSaltador(color, detalle),
      material,
      deTodos(lugares, mundo => mundo.trampolines),
      padre
    );
    this.barras = new Serie(
      gBarra(),
      aero ? matBarra(color, detalle, 'aspa') : rayado(color, detalle, 5),
      deTodos(lugares, mundo =>
        mundo.aspas.flatMap(aspa => Array.from({ length: aspa.brazos }, (_, brazo) => ({ aspa, brazo })))
      ),
      padre
    );
    this.ejes = new Serie(
      gEje(base, color),
      material,
      deTodos(lugares, mundo => mundo.aspas),
      padre
    );
    this.moviles = new Serie(
      new RoundedBoxGeometry(1, 1, 1, aero ? 4 : 2, aero ? 0.1 : 0.06),
      aero ? matBarra('#0e3f66', detalle, 'movil') : rayado(color, detalle, 3),
      deTodos(lugares, mundo => mundo.moviles.filter(movil => !movil.aspecto)),
      padre
    );
    this.disfrazados = this.disfrazar(lugares, padre);
    this.helices = new Serie(
      aero ? gHelice(color) : gPalas(),
      aero ? material : matColor({ roughness: 0.3, emissive: '#7a4a00', emissiveIntensity: 0.25 }),
      deTodos(lugares, mundo => mundo.ventiladores),
      padre
    );
    const guardas = new Serie(
      aero ? gAroViento(alturaMastil(2.6)) : gGuarda(base, tema.pared),
      material,
      this.helices.lista,
      padre
    );
    guardas.lista.forEach(({ dato: ventilador, origen }, i) =>
      guardas.poner(i, objeto => {
        objeto.position.set(
          ventilador.x + origen.x,
          ventilador.y + origen.y + ALTO_VENTILADOR,
          ventilador.z + origen.z
        );
        objeto.rotation.y = giroHacia(ventilador);
      })
    );
    const viento = new Corrientes(Math.max(1, guardas.lista.length), { enteras: aero });
    viento.poner(
      guardas.lista.map(({ dato: ventilador, origen }) => ({
        ...ventilador,
        x: ventilador.x + origen.x,
        y: ventilador.y + origen.y,
        z: ventilador.z + origen.z
      }))
    );
    padre.add(viento.malla);
  }

  private disfrazar(lugares: Lugar[], padre: THREE.Group): Disfrazado[] {
    const pieles = new Set(lugares.flatMap(({ mundo }) => mundo.moviles.map(movil => movil.aspecto)));
    return [...pieles]
      .filter(piel => piel > 0)
      .map(piel => {
        const { adorno, medida } = ASPECTOS[piel];
        return {
          serie: new Serie(
            geoAdorno(adorno, 1),
            matColor({ roughness: 0.5 }),
            deTodos(lugares, mundo => mundo.moviles.filter(movil => movil.aspecto === piel)),
            padre
          ),
          medida,
          nada: adorno === 'pezote'
        };
      });
  }

  golpearBumper(hoyo: number, indice: number) {
    this.bumpers.golpear(hoyo, indice);
  }

  golpearSaltador(hoyo: number, indice: number) {
    this.saltadores.golpear(hoyo, indice);
  }

  /** relojDe: en el hoyo que se juega el tiempo es el de la partida; en los demás, el de la pantalla */
  actualizar(dt: number, reloj: number, relojDe: (hoyo: number) => number) {
    this.bumpers.calmar(dt);
    this.saltadores.calmar(dt, 2.2);
    this.moverBumpers();
    this.moverSaltadores();
    this.moverMolinetes(relojDe);
    this.moverBloques(reloj, relojDe);
    this.helices.lista.forEach(({ dato: ventilador, origen }, i) =>
      this.helices.poner(i, objeto => {
        objeto.position.set(
          ventilador.x + origen.x,
          ventilador.y + origen.y + ALTO_VENTILADOR,
          ventilador.z + origen.z
        );
        objeto.rotation.set(reloj * -(5 + ventilador.fuerza), giroHacia(ventilador), 0, 'YXZ');
      })
    );
  }

  private moverBumpers() {
    const { bumpers } = this;
    bumpers.lista.forEach(({ dato: d, origen }, i) => {
      const golpe = bumpers.pulso[i];
      const tiembla = Math.sin(golpe * 14) * golpe * 0.16;
      bumpers.poner(i, objeto => {
        objeto.position.set(d.x + origen.x, d.y + origen.y, d.z + origen.z);
        objeto.scale.set(1 + golpe * 0.22 + tiembla, 1 - tiembla, 1 + golpe * 0.22 + tiembla);
      });
      bumpers.malla.setColorAt(i, this.color.setScalar(1 + golpe * 3));
    });
    if (bumpers.malla.instanceColor) {
      bumpers.malla.instanceColor.needsUpdate = true;
    }
  }

  private moverSaltadores() {
    const { saltadores } = this;
    saltadores.lista.forEach(({ dato: d, origen }, i) => {
      const golpe = saltadores.pulso[i];
      saltadores.poner(i, objeto => {
        objeto.position.set(d.x + origen.x, d.y + origen.y, d.z + origen.z);
        objeto.scale.set(1 + golpe * 0.1, 1 + Math.max(0, Math.sin(golpe * 10)) * golpe * 5, 1 + golpe * 0.1);
      });
    });
  }

  private moverMolinetes(relojDe: (hoyo: number) => number) {
    this.barras.lista.forEach(({ hoyo, dato: { aspa, brazo }, origen }, i) =>
      this.barras.poner(i, objeto => {
        objeto.position.set(aspa.x + origen.x, aspa.y + origen.y + MEDIDAS.ALTO_ASPA, aspa.z + origen.z);
        objeto.rotation.y = aspa.fase + aspa.velocidad * relojDe(hoyo) + (brazo * TAU) / aspa.brazos;
        objeto.scale.set(aspa.largo + MEDIDAS.RADIO_ASPA * 0.5, 1, 1);
      })
    );
    this.ejes.lista.forEach(({ hoyo, dato: aspa, origen }, i) =>
      this.ejes.poner(i, objeto => {
        objeto.position.set(aspa.x + origen.x, aspa.y + origen.y, aspa.z + origen.z);
        objeto.rotation.y = aspa.velocidad * relojDe(hoyo);
      })
    );
  }

  private moverBloques(reloj: number, relojDe: (hoyo: number) => number) {
    this.moviles.lista.forEach(({ hoyo, dato: movil, origen }, i) => {
      const p = posMovil(movil, relojDe(hoyo));
      this.moviles.poner(i, objeto => {
        objeto.position.set(p.x + origen.x, movil.y + origen.y + movil.alto / 2 + 0.01, p.z + origen.z);
        objeto.rotation.y = movil.giro;
        objeto.scale.set(movil.ancho, movil.alto, movil.largo);
      });
    });
    for (const { serie, medida, nada } of this.disfrazados) {
      serie.lista.forEach(({ hoyo, dato: movil, origen }, i) => {
        const p = posMovil(movil, relojDe(hoyo));
        serie.poner(i, objeto => {
          objeto.position.set(p.x + origen.x, movil.y + origen.y + 0.01, p.z + origen.z);
          objeto.rotation.y = movil.giro;
          objeto.scale.set(movil.ancho / medida[0], movil.alto / medida[1], movil.largo / medida[2]);
          if (nada) {
            objeto.rotation.y += giroDelPez(movil, relojDe(hoyo)) + 0.16 * Math.sin(reloj * 9);
          }
        });
      });
    }
  }
}

/** El pez mira para el lado hacia el que nada, y se da vuelta de a poco */
function giroDelPez(movil: Movil, t: number) {
  const antes = posMovil(movil, t - 0.02);
  const despues = posMovil(movil, t + 0.02);
  const avance = (despues.x - antes.x) * Math.cos(movil.giro) - (despues.z - antes.z) * Math.sin(movil.giro);
  return Math.PI * (0.5 - Math.min(1, Math.max(-1, avance * 40)) * 0.5);
}
