/* La placa de video: calidad de los gráficos y todo lo que se le hace a la imagen antes de mostrarla */

import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import type { Tema } from '../../configuracion/colores/tema';
import type { Camara } from '../camara/camara';
import { SOMBRA_DEL_SOL } from '../../configuracion/graficos';
import '../materiales/brillo';
import { UNIFORMES } from '../materiales/uniformes';
import { Acabado } from './acabado';
import { Maximo } from './maximo';
import { Tinta } from './tinta';

export type Calidad = 'auto' | 'maxima' | 'alta' | 'baja';

export const EXPOSICION = 1.12;

/** Lo que se puede aflojar para que el equipo rinda. sombra: tamaño de su textura; 0 = sin sombra */
interface Ajuste {
  escala?: number;
  sombra?: number;
  resplandor?: boolean;
}
/** En automático, baja de a un escalón lo que más cuesta */
const ESCALONES: Ajuste[] = [
  { escala: 0.85, sombra: 2048 },
  { escala: 0.7 },
  { resplandor: false },
  { sombra: 1024, escala: 0.58 },
  { sombra: 0, escala: 0.5 }
];
/** En máximos solo afloja la resolución, y nada más si se traba mucho */
const ESCALONES_MAXIMA: Ajuste[] = [{ escala: 0.8 }, { escala: 0.66 }];
/** cuadros que se promedian antes de decidir */
const CUADROS = 50;

/** Con todo en píxeles gigantes, cuántos entran en el lado corto de la pantalla */
const PIXELES_RETRO = 150;

/** La placa de video y todo lo que se le hace al cuadro antes de mostrarlo */
export class Imagen {
  readonly renderer: THREE.WebGLRenderer;
  readonly composer: EffectComposer;
  private tinta: Tinta;
  private maximo: Maximo;
  private resplandor: UnrealBloomPass;
  private acabado = new Acabado();

  private calidad: Calidad = 'auto';
  /** en el menú no van los efectos de los gráficos máximos */
  private jugando = false;
  private conTinta = false;
  private fresco = false;
  private sinCancha = false;
  private retro = false;
  private conSol = false;

  /** fracción de la resolución, y cuántos escalones ya se bajaron */
  private escala = 1;
  private tamanoSombra = 0;
  private bajados = 0;
  private milisegundos = 0;
  private cuadros = 0;

  constructor(
    canvas: HTMLCanvasElement,
    escena: THREE.Scene,
    private cam: Camara,
    private sol: THREE.DirectionalLight
  ) {
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      powerPreference: 'high-performance'
    });
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = EXPOSICION;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap; // en esta versión de three es la sombra suave
    renderer.info.autoReset = false;
    this.renderer = renderer;
    this.composer = new EffectComposer(
      renderer,
      new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 })
    );
    this.tinta = new Tinta(cam.lente, escena);
    this.maximo = new Maximo(cam.lente);
    this.resplandor = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.2, 0.42, 1.4);
    this.composer.addPass(new RenderPass(escena, cam.lente));
    this.composer.addPass(this.tinta);
    this.composer.addPass(this.maximo);
    this.composer.addPass(this.resplandor);
    this.composer.addPass(this.acabado);
  }

  dibujar(dt: number) {
    this.renderer.info.reset();
    this.composer.render(dt);
  }

  /** Prepara en la placa de video los materiales de algo que todavía no se ve, sin frenar el juego */
  preparar(cosa: THREE.Object3D, escena: THREE.Scene): Promise<unknown> {
    const { renderer, cam } = this;
    let listo: Promise<unknown>;
    renderer.setRenderTarget(this.composer.readBuffer);
    if (renderer.extensions.has('KHR_parallel_shader_compile')) {
      listo = renderer.compileAsync(cosa, cam.lente, escena);
    } else {
      renderer.compile(cosa, cam.lente, escena);
      listo = new Promise(seguir => setTimeout(seguir, 60));
    }

    renderer.setRenderTarget(null);
    return listo;
  }

  /** Dibuja algo encima de la escena, con su propia cámara */
  sumarEncima(escena: THREE.Scene, camara: THREE.Camera): RenderPass {
    const paso = new RenderPass(escena, camara);
    paso.clear = false;
    paso.clearDepth = true;
    paso.enabled = false;
    this.composer.insertPass(paso, 2);
    return paso;
  }

  /** En los gráficos máximos, el fondo se va de foco desde atrás de lo que se mira */
  enfocar(foco: { x: number; y: number; z: number } | null) {
    if (!foco) {
      this.maximo.enfocar(900, 2000);
    } else if (this.maximo.enabled) {
      const lejos = this.cam.lente.position.distanceTo(foco as THREE.Vector3);
      this.maximo.enfocar(lejos + 46, lejos + 150);
    }
  }

  /* ---- según la cancha ---- */

  /** El acabado de una cancha. sinCancha: solo el hoyo, sin nada alrededor (el creador de mapas) */
  acabar(tema: Tema, sinCancha: boolean) {
    this.conTinta = !!tema.tinta;
    this.fresco = !!tema.aero;
    this.sinCancha = sinCancha;
    this.prender();
    if (tema.tinta) {
      this.tinta.poner(tema.tinta);
    }

    const { tonos, saturacion, exposicion } = this.revelado(tema);
    this.renderer.toneMapping = tonos;
    this.renderer.toneMappingExposure = exposicion;
    this.acabado.saturar(tema.pleno ? 1.17 : saturacion);
    this.resplandor.strength = tema.pleno ? 0.2 : 0.1;
    UNIFORMES.uPleno.value = +!!tema.pleno;
  }

  private revelado(tema: Tema) {
    if (tema.tinta) {
      // dibujito: los colores tal cual fueron elegidos
      return { tonos: THREE.NoToneMapping, saturacion: 0.94, exposicion: EXPOSICION };
    }

    if (tema.aero) {
      // en la bahía los colores tienen que quedar vivos aunque les pegue el sol. Con tanto vidrio y mar, a plena luz un
      // cuarto de la pantalla quedaba casi blanco
      return { tonos: THREE.NeutralToneMapping, saturacion: 1, exposicion: 0.8 };
    }

    return { tonos: THREE.ACESFilmicToneMapping, saturacion: 1.07, exposicion: EXPOSICION };
  }

  /** Prende lo que le toca a esta cancha con esta calidad. El dibujito ya tiene su propio acabado */
  private prender() {
    this.acabado.retocar(!this.sinCancha && !this.conTinta, this.fresco);
    this.tinta.enabled = this.conTinta;
    this.maximo.enabled = this.calidad === 'maxima' && this.jugando && !this.sinCancha && !this.conTinta;
    Tinta.guardarProfundidad(
      [this.composer.renderTarget1, this.composer.renderTarget2],
      this.tinta.enabled || this.maximo.enabled
    );
    this.tamano();
  }

  /* ---- tamaño y calidad ---- */

  tamano() {
    const pixeles = this.pixelesPorPunto();
    this.renderer.setPixelRatio(pixeles);
    this.renderer.setSize(innerWidth, innerHeight, false);
    this.composer.setPixelRatio(pixeles);
    this.composer.setSize(innerWidth, innerHeight);
    this.cam.tamano(innerWidth, innerHeight);
  }

  private pixelesPorPunto() {
    if (this.retro) {
      return PIXELES_RETRO / Math.min(innerWidth, innerHeight);
    }

    const maxima = this.calidad === 'maxima' && this.jugando;
    const pantalla = maxima ? Math.max(1.5, Math.min(devicePixelRatio, 2.5)) : Math.min(devicePixelRatio, 2);
    return pantalla * this.escala;
  }

  /** Todo dibujado con píxeles gigantes */
  ponerRetro(si: boolean) {
    this.retro = si;
    this.renderer.domElement.style.imageRendering = si ? 'pixelated' : '';
    this.tamano();
  }

  get esRetro() {
    return this.retro;
  }

  ponerCalidad(calidad: Calidad) {
    this.calidad = calidad;
    this.bajados = this.milisegundos = this.cuadros = 0;
    if (calidad === 'baja') {
      this.ajustar({ escala: 0.7, resplandor: false, sombra: 1024 });
    } else {
      const entraMas = calidad === 'maxima' && this.renderer.capabilities.maxTextureSize >= 8192;
      this.ajustar({ escala: 1, resplandor: true, sombra: entraMas ? 8192 : 4096 });
    }

    this.prender();
  }

  /** Cambia entre el menú y la partida */
  enPartida(si: boolean) {
    if (si !== this.jugando) {
      this.jugando = si;
      this.prender();
    }
  }

  private ajustar({ escala = this.escala, sombra, resplandor = this.resplandor.enabled }: Ajuste) {
    this.escala = escala;
    this.resplandor.enabled = resplandor;
    if (sombra !== undefined) {
      this.ponerSombra(sombra);
    }
  }

  /** Con el sol apagado sigue habiendo luz, pero nada hace sombra */
  ponerSol(si: boolean) {
    this.conSol = si;
    this.ponerSombra(this.tamanoSombra);
  }

  private ponerSombra(tamano: number) {
    this.tamanoSombra = tamano;
    const { shadow } = this.sol;
    this.sol.castShadow = this.conSol && tamano > 0;
    shadow.intensity = SOMBRA_DEL_SOL;
    if (tamano && shadow.mapSize.x !== tamano) {
      shadow.mapSize.set(tamano, tamano);
      shadow.map?.dispose();
      shadow.map = null;
    }
  }

  /** Recibe lo que tardó cada cuadro. Si el equipo no rinde, afloja */
  medir(ms: number) {
    const maxima = this.calidad === 'maxima';
    const seMide = this.calidad === 'auto' || (maxima && this.maximo.enabled);
    if (!seMide || document.hidden || ms > 400) {
      return;
    }

    this.milisegundos += ms;
    if (++this.cuadros < CUADROS) {
      return;
    }

    const promedio = this.milisegundos / this.cuadros;
    this.milisegundos = this.cuadros = 0;
    const escalones = maxima ? ESCALONES_MAXIMA : ESCALONES;
    if (promedio >= (maxima ? 30 : 21) && this.bajados < escalones.length) {
      this.ajustar(escalones[this.bajados++]);
      this.tamano();
    }
  }

  /* ---- fotos ---- */

  /** Dibuja ya, en el tamaño pedido, y devuelve la foto. Tiene que ser en el mismo cuadro: después la imagen se borra */
  foto(ancho: number, alto: number, dibujar: () => void, calidad = 0.8): string {
    const eraRetro = this.retro;
    this.retro = false;
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(ancho * 1.5, alto * 1.5, false);
    this.composer.setPixelRatio(1);
    this.composer.setSize(ancho * 1.5, alto * 1.5);
    this.cam.tamano(ancho, alto);
    dibujar();
    const canvas = document.createElement('canvas');
    canvas.width = ancho;
    canvas.height = alto;
    const lapiz = canvas.getContext('2d')!;
    lapiz.imageSmoothingQuality = 'high';
    lapiz.drawImage(this.renderer.domElement, 0, 0, ancho, alto);
    this.retro = eraRetro;
    this.tamano();
    return canvas.toDataURL('image/jpeg', calidad);
  }
}
