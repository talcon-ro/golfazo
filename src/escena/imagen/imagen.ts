/* La placa de video: calidad de los gráficos y todo lo que se le hace a la imagen antes de mostrarla */

import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import type { Tema } from '../../configuracion/colores/tema';
import { UNIFORMES } from '../materiales/uniformes';
import { RETOQUES, SOMBRA_DEL_SOL } from '../../configuracion/graficos';
import { NIVELES, type Detalle } from '../../configuracion/niveles';
import type { Camara } from '../camara/camara';
import '../materiales/brillo';
import { Acabado } from './acabado';
import { Profundidad } from './profundidad';
import { Tinta } from './tinta';

export const EXPOSICION = 1.12;

/** Más píxeles que estos por cada punto de la pantalla no se notan, y cuestan mucho */
const PIXELES_MAXIMOS = 2.5;

/** Con todo en píxeles gigantes, cuántos entran en el lado corto de la pantalla */
const PIXELES_RETRO = 150;

/** La placa de video y todo lo que se le hace al cuadro antes de mostrarlo */
export class Imagen {
  readonly renderer: THREE.WebGLRenderer;
  readonly composer: EffectComposer;
  private tinta: Tinta;
  private profundidad: Profundidad;
  private resplandor: UnrealBloomPass;
  /** la saturación de la cancha que se ve */
  private saturacion = 1;
  /** cuánto color deja el estilo elegido, de 0 a 1 */
  private color = 1;
  private acabado = new Acabado();

  private detalle: Detalle = NIVELES.medioAlto;
  /** cuántos píxeles se dibujan, como mucho, y cuánto se achica además. Los pone el modo automático */
  private tope = { pixeles: Infinity, aire: 1 };
  private jugando = false;
  private conTinta = false;
  private conAnime = false;
  private fresco = false;
  private sinCancha = false;
  private retro = false;
  private conSol = false;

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
      new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: this.detalle.bordes })
    );
    this.tinta = new Tinta(cam.lente, escena);
    this.profundidad = new Profundidad(cam.lente);
    this.resplandor = new UnrealBloomPass(new THREE.Vector2(4, 4), RETOQUES.resplandor, 0.42, 1.4);
    // igual sale borroso: a media resolución se ve lo mismo y cuesta la cuarta parte
    const { resplandor } = this;
    const medir = resplandor.setSize.bind(resplandor);
    resplandor.setSize = (ancho, alto) => medir(ancho / 2, alto / 2);
    this.composer.addPass(new RenderPass(escena, cam.lente));
    this.composer.addPass(this.tinta);
    this.composer.addPass(this.profundidad);
    this.composer.addPass(this.resplandor);
    this.composer.addPass(this.acabado);
  }

  dibujar(dt: number) {
    this.renderer.info.reset();
    this.tinta.actualizar(dt);
    this.composer.render(dt);
  }

  /** Líneas de velocidad, solo en las canchas de anime. cuanto: de 0 a 1 */
  acelerar(cuanto: number) {
    if (this.conAnime) {
      this.tinta.acelerar(cuanto);
    }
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

  /** Dibuja algo encima de la escena, con su propia cámara. Va después de los efectos que usan la profundidad */
  sumarEncima(escena: THREE.Scene, camara: THREE.Camera): RenderPass {
    const paso = new RenderPass(escena, camara);
    paso.clear = false;
    paso.clearDepth = true;
    paso.enabled = false;
    this.composer.insertPass(paso, this.composer.passes.indexOf(this.profundidad) + 1);
    return paso;
  }

  /** Desde atrás de lo que se mira, el fondo se va de foco. Sin nada que mirar, está todo en foco */
  enfocar(foco: { x: number; y: number; z: number } | null) {
    if (!foco || !this.jugando) {
      this.profundidad.enfocar(900, 2000);
    } else {
      const lejos = this.cam.lente.position.distanceTo(foco as THREE.Vector3);
      this.profundidad.enfocar(lejos + 46, lejos + 150);
    }
  }

  /* ---- según la cancha ---- */

  /** El acabado de una cancha. sinCancha: solo el hoyo, sin nada alrededor (el creador de mapas) */
  acabar(tema: Tema, sinCancha: boolean) {
    this.conTinta = !!tema.tinta;
    this.conAnime = !!tema.anime;
    this.fresco = !!tema.aero;
    this.sinCancha = sinCancha;
    this.prender();
    if (tema.tinta) {
      this.tinta.poner(tema.tinta);
    }

    const { tonos, saturacion, exposicion } = this.revelado(tema);
    this.renderer.toneMapping = tonos;
    this.renderer.toneMappingExposure = exposicion;
    this.saturacion = saturacion;
    this.acabado.saturar(saturacion * this.color);
  }

  ponerColor(cuanto: number) {
    this.color = cuanto;
    this.acabado.saturar(this.saturacion * cuanto);
    // las pelotas llevan de más lo que el acabado les va a sacar, y un poco extra para despegarse del piso
    UNIFORMES.uViveza.value = cuanto ** -1.2;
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

  /** Prende lo que le toca a esta cancha con este detalle. El dibujito ya tiene su propio acabado */
  private prender() {
    const { detalle, conTinta, profundidad, composer } = this;
    const conAcabado = !this.sinCancha && !conTinta;
    this.acabado.retocar(conAcabado, this.fresco);
    this.tinta.enabled = conTinta;
    profundidad.prender(conAcabado ? detalle : null);
    Tinta.guardarProfundidad(
      [composer.renderTarget1, composer.renderTarget2],
      this.tinta.enabled || profundidad.enabled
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

    const { tope, detalle } = this;
    const pedidos = Math.min(devicePixelRatio, 2) * detalle.resolucion;
    const queEntran = Math.sqrt(tope.pixeles / (innerWidth * innerHeight));
    return Math.min(pedidos, queEntran, PIXELES_MAXIMOS) * tope.aire;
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

  /** pixeles: cuántos se dibujan como mucho. aire: con menos de 1 se achica todavía más */
  ponerDetalle(detalle: Detalle, { pixeles = Infinity, aire = 1 } = {}) {
    this.detalle = detalle;
    this.tope = { pixeles, aire };
    this.resplandor.enabled = detalle.resplandor;
    this.suavizarBordes(detalle.bordes);
    this.ponerSombra();
    this.prender();
  }

  private suavizarBordes(muestras: number) {
    const { renderTarget1, renderTarget2 } = this.composer;
    for (const cuadro of [renderTarget1, renderTarget2]) {
      if (cuadro.samples !== muestras) {
        cuadro.samples = muestras;
        cuadro.dispose(); // se vuelve a armar solo la próxima vez que se usa
      }
    }
  }

  /** Cambia entre el menú y la partida */
  enPartida(si: boolean) {
    if (si !== this.jugando) {
      this.jugando = si;
      this.prender();
    }
  }

  /** Con el sol apagado sigue habiendo luz, pero nada hace sombra */
  ponerSol(si: boolean) {
    this.conSol = si;
    this.ponerSombra();
  }

  private ponerSombra() {
    const { shadow } = this.sol;
    const tamano = Math.min(this.detalle.sombra, this.renderer.capabilities.maxTextureSize);
    this.sol.castShadow = this.conSol;
    shadow.intensity = SOMBRA_DEL_SOL;
    if (shadow.mapSize.x !== tamano) {
      shadow.mapSize.set(tamano, tamano);
      shadow.map?.dispose();
      shadow.map = null;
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
