import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import type { Momento } from '../audio';
import { F } from '../configuracion/fisica';
import { M } from '../configuracion/medidas';
import type { IdPoder } from '../configuracion/poderes';
import { VIDAS } from '../configuracion/reglas';
import { posTornado, type Entorno } from '../fisica/entorno';
import { suelo } from '../mundo/suelo';
import type { Mundo } from '../mundo/tipos';
import type { Efectos } from '../partida/tipos';
import type { Ambientacion, DatosCancha, V3 } from '../tipos';
import { CIELO_AERO } from './bahia/cielo';
import { Camara } from './camara';
import { Campo } from './cancha/campo';
import { gBumper } from './cancha/modelos';
import { repartir } from './cancha/repartir';
import { brillo, sinACES } from './comun/colores';
import { soltar } from './comun/soltar';
import { agujeroNegro } from './efectos/agujeroNegro';
import { Chispas } from './efectos/chispas';
import { gCorazon } from './efectos/corazon';
import { Corrientes, type Corriente } from './efectos/corrientes';
import { Estela } from './efectos/estela';
import { Mira } from './efectos/mira/mira';
import { Vidas } from './efectos/vidas';
import { Vortice } from './efectos/vortice';
import { Logo3D } from './logo/logo';
import { CIELO, normalesGolf, SENAL, SENAL_AERO, U } from './materiales';
import { Maximo } from './maximo';
import { matDeporte } from './pelotas';
import { Publico } from './personajes/publico';
import { Serpentina } from './personajes/serpentina';
import { Podio3D } from './podio/podio';
import type { Puesto3D, Salvas } from './podio/tipos';
import { Sorpresas } from './sorpresas/sorpresas';
import { COLORES, TEMAS, VIVO, type Tema } from './temas';
import { Tinta } from './tinta';

export interface VistaBola {
  i: number;
  color: number;
  p: V3;
  v: V3;
  w: V3;
  r: number;
  visible: boolean;
  rueda: boolean;
  cae: boolean;
  ef: Efectos;
  propia: boolean;
  repele: boolean;
  gas: boolean;
  /** trabada en la boca del hoyo: de 1 a 0, lo que le queda */ traba?: number;
  /** pelota de otro deporte (pelotas.ts) */ piel?: number;
}
interface Bolita {
  g: THREE.Group;
  m: THREE.Mesh;
  mat: THREE.MeshPhysicalMaterial;
  miel: THREE.Mesh;
  iman: THREE.Mesh;
  escudo: THREE.Mesh;
  esc: number;
  r: number;
  soplo: number;
}
export type Calidad = 'auto' | 'maxima' | 'alta' | 'baja';
export type Clima = 'dia' | 'noche' | 'tarde' | 'nublado';
interface Aire {
  a: THREE.Color;
  b: THREE.Color;
  sol: THREE.Color;
  hc: THREE.Color;
  f: number;
  h: number;
  r: number;
  e: number;
}
const EXPO = 1.12;
/** Nubes de dibujito: redondeles pegados con la panza chata, blancas arriba y celestes abajo. Van pintadas en el cielo, también debajo del barrio */
const NUBES = `
  float redondel( vec2 p, vec3 k ){ return length( p - k.xy ) - k.z; }
  vec3 nubes( vec3 c, vec3 v ){
    float az = atan( v.z, v.x ), el = asin( clamp( v.y, -1., 1. ) ), luz = clamp( dot( b, vec3( .3333 ) ) * 1.25, .12, 1. );
    for ( int i = 0; i < 11; i ++ ) {
      float f = float( i ), s = .085 + .05 * fract( f * .618 + .2 ), y = -.62 + .98 * fract( f * .381 + .55 ), da = az - f * .5712 - t * .0025 * ( .6 + fract( f * .37 ) );
      da = mod( da + 3.14159, 6.28318 ) - 3.14159; vec2 p = vec2( da * cos( y ), el - y ) / s; if ( abs( p.x ) > 2.6 || abs( p.y ) > 1.5 ) continue; if ( mod( f, 2. ) > .5 ) p.x = - p.x;
      float q = min( min( redondel( p, vec3( -1.25, 0., .5 ) ), redondel( p, vec3( -.45, .3, .78 ) ) ), min( redondel( p, vec3( .5, .12, .66 ) ), redondel( p, vec3( 1.3, -.06, .42 ) ) ) );
      float w = fwidth( p.y ) * 1.2 + .004, panza = smoothstep( -.42 - w, -.42 + w, p.y );
      float som = min( min( redondel( p, vec3( -1.2, .16, .42 ) ), redondel( p, vec3( -.4, .52, .72 ) ) ), min( redondel( p, vec3( .55, .34, .6 ) ), redondel( p, vec3( 1.32, .1, .32 ) ) ) );
      vec3 col = mix( vec3( .82, .9, 1. ), vec3( 1. ), 1. - smoothstep( - w, w, som ) ) * luz;
      c = mix( c, col, ( 1. - smoothstep( - w, w, q ) ) * panza );
    }
    return c;
  }`;
export class Escena {
  r: THREE.WebGLRenderer;
  s = new THREE.Scene();
  cam = new Camara();
  chispas = new Chispas();
  corazones = new Chispas(150, gCorazon());
  podio: Podio3D | null = null;
  /** parte de la pantalla que tapa la tabla del podio */ tapa = { x: 0, y: 0 };
  mira = new Mira();
  estela = new Estela();
  campo!: Campo;
  pub!: Publico;
  serp!: Serpentina;
  tema: Tema = TEMAS.plaza;
  m!: Mundo;
  reloj = 0;
  calidad: Calidad = 'auto';
  private comp: EffectComposer;
  private tinta: Tinta;
  private maximo: Maximo;
  /** en el menú no van los efectos de los gráficos máximos */ jugando = false;
  private solo = false;
  private bloom: UnrealBloomPass;
  private pmrem: THREE.PMREMGenerator;
  private ent: THREE.WebGLRenderTarget | null = null;
  private cielo: THREE.Mesh;
  private uC = {
    a: CIELO.a,
    b: CIELO.b,
    e: CIELO.e,
    t: U.uT,
    /** 1: nubes de dibujito, 2: cielo de la bahía */ n: { value: 0 }
  };
  private sol = new THREE.DirectionalLight('#fff', 3);
  private hemi = new THREE.HemisphereLight('#fff', '#888', 1);
  private clave = '';
  private bolas = new Map<number, Bolita>();
  private esfera = new THREE.SphereGeometry(1, 48, 32);
  private puestos = new Map<number, THREE.Group>();
  private torn = new Map<number, Vortice>();
  private rafagas = new Corrientes(90, { suave: true });
  private chorros = new Corrientes(48);
  private nRaf = '';
  private prev = new THREE.Group();
  private pBola: THREE.Mesh;
  private pBumper: THREE.Mesh;
  private pNegro: THREE.Group;
  private pTorn: Vortice;
  private pAire = new Corrientes(24);
  private pFlecha: THREE.Mesh;
  private pRango: THREE.Mesh;
  private pBase: THREE.Mesh;
  private mPrev: THREE.MeshStandardMaterial;
  /** nombre en 3D de la portada: se dibuja encima, con su propia cámara */ logo: Logo3D | null = null;
  private pLogo: RenderPass | null = null;
  /** cosas que pasan en el menú: globos, ovnis, ballenas… */ sorpresas = new Sorpresas(this);
  private satura = { value: 1.17 };
  private lento = 0;
  private cuadros = 0;
  private escala = 1;
  private maxPR = 2;
  private nivel = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.r.toneMapping = THREE.ACESFilmicToneMapping;
    this.r.toneMappingExposure = EXPO;
    this.r.shadowMap.enabled = true;
    this.r.shadowMap.type = THREE.PCFShadowMap; // en esta versión de three, PCFShadowMap es la sombra suave (reemplazó a PCFSoftShadowMap)
    this.r.info.autoReset = false;
    this.pmrem = new THREE.PMREMGenerator(this.r);
    this.comp = new EffectComposer(
      this.r,
      new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 })
    );
    this.comp.addPass(new RenderPass(this.s, this.cam.c));
    this.tinta = new Tinta(this.cam.c, this.s);
    this.comp.addPass(this.tinta);
    this.maximo = new Maximo(this.cam.c);
    this.comp.addPass(this.maximo);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.2, 0.42, 1.4);
    this.comp.addPass(this.bloom);
    const sal = new OutputPass();
    sal.material.fragmentShader = sal.material.fragmentShader
      .replace(
        '// color space',
        'gl_FragColor.rgb = max( vec3( 0. ), mix( vec3( dot( gl_FragColor.rgb, vec3( .2126, .7152, .0722 ) ) ), gl_FragColor.rgb, satura ) );\n// color space'
      )
      .replace('uniform sampler2D tDiffuse;', 'uniform sampler2D tDiffuse; uniform float satura;');
    (sal.material as THREE.RawShaderMaterial).uniforms.satura = this.satura;
    this.comp.addPass(sal); // ACES lava los colores: se recupera saturación
    this.cielo = new THREE.Mesh(
      new THREE.SphereGeometry(320, 32, 20),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: this.uC,
        vertexShader:
          'varying vec3 d; void main(){ d = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = p.xyww; }',
        fragmentShader:
          'varying vec3 d; uniform vec3 a, b; uniform float e, t, n; ' +
          NUBES +
          CIELO_AERO +
          ' float h(vec3 p){ return fract(sin(dot(p, vec3(12.9, 78.2, 37.7))) * 43758.5); } void main(){ vec3 v = normalize(d); vec3 c = mix(b, a, smoothstep(-.02, .5, v.y)); if (e > .05 && v.y > .03) { vec3 q = v * 110.; vec3 f = fract(q) - .5; c += step(.991, h(floor(q))) * step(max(abs(f.x), max(abs(f.y), abs(f.z))), .2) * (.5 + .5 * sin(t * 1.6 + h(floor(q) + 3.) * 60.)) * vec3(1.1, 1., 1.4) * smoothstep(.03, .3, v.y) * e; } if (n > 1.5) c = cieloAero(v, a, b, t, 1., e); else if (n > .5) c = nubes(c, v); gl_FragColor = vec4(c, 1.); }'
      })
    );
    this.cielo.frustumCulled = false;
    this.cielo.renderOrder = -10;
    this.sol.castShadow = true;
    this.sol.shadow.mapSize.set(4096, 4096);
    this.sol.shadow.bias = -0.0004;
    this.sol.shadow.normalBias = 0.04;
    this.sol.shadow.radius = 2.6;
    this.mPrev = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.55,
      emissive: '#35ff8a',
      emissiveIntensity: 0.8,
      depthWrite: false
    });
    this.pBola = new THREE.Mesh(this.esfera, this.mPrev);
    const gb = gBumper('#ffffff', '#ffffff');
    gb.deleteAttribute('color');
    this.pBumper = new THREE.Mesh(gb, this.mPrev);
    this.pNegro = agujeroNegro(F.R_NEGRO);
    this.pTorn = new Vortice('#1fbf6a', 0.85);
    const fl = new THREE.Shape();
    fl.moveTo(-0.5, 0.11);
    fl.lineTo(0.12, 0.11);
    fl.lineTo(0.12, 0.27);
    fl.lineTo(0.5, 0);
    fl.lineTo(0.12, -0.27);
    fl.lineTo(0.12, -0.11);
    fl.lineTo(-0.5, -0.11);
    this.pFlecha = new THREE.Mesh(
      new THREE.ShapeGeometry(fl).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
        depthTest: false,
        side: THREE.DoubleSide
      })
    );
    this.pRango = new THREE.Mesh(
      new THREE.CircleGeometry(1, 96).rotateX(-Math.PI / 2),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        depthTest: false,
        uniforms: { uT: U.uT },
        vertexShader:
          'varying vec2 v; void main(){ v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader:
          'uniform float uT; varying vec2 v; void main(){ float r = length(v), a = atan(v.y, v.x); float b = smoothstep(.965, .975, r) * step(.35, fract(a * 9.55 + uT * .4)); gl_FragColor = vec4(mix(vec3(0., .5, .24), vec3(0., .85, .42), b), b + .1 * step(r, .97) + .2 * smoothstep(.75, .97, r)); }'
      })
    );
    this.pBase = new THREE.Mesh(
      new THREE.RingGeometry(0.62, 0.72, 40).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.9,
        depthTest: false,
        depthWrite: false
      })
    );
    this.prev.add(
      this.pBola,
      this.pBumper,
      this.pNegro,
      this.pTorn.raiz,
      this.pAire.malla,
      this.pFlecha,
      this.pRango,
      this.pBase
    );
    this.prev.visible = false;
    this.prev.renderOrder = 8;
    this.s.add(
      this.cielo,
      this.sol,
      this.sol.target,
      this.hemi,
      this.chispas.malla,
      this.corazones.malla,
      this.bordes,
      this.mira.raiz,
      this.estela.malla,
      this.rafagas.malla,
      this.chorros.malla,
      this.prev
    );
    this.s.fog = new THREE.Fog('#fff', 60, 200);
    this.rafagas.malla.visible = this.chorros.malla.visible = false;
    this.bordes.frustumCulled = false;
    this.bordes.count = 0;
    this.tamano();
  }

  tamano() {
    const w = innerWidth;
    const h = innerHeight;
    const k = this.pixel
      ? 150 / Math.min(w, h)
      : (this.calidad === 'maxima' && this.jugando
          ? Math.max(1.5, Math.min(devicePixelRatio, 2.5))
          : Math.min(devicePixelRatio, this.maxPR)) * this.escala;
    this.r.setPixelRatio(k);
    this.r.setSize(w, h, false);
    this.comp.setPixelRatio(k);
    this.comp.setSize(w, h);
    this.cam.tamano(w, h);
  }

  ponerCalidad(c: Calidad) {
    this.calidad = c;
    this.nivel = 0;
    this.lento = this.cuadros = 0;
    if (c === 'baja') {
      this.escala = 0.7;
      this.bloom.enabled = false;
      this.sombra(1024);
    } else {
      this.escala = 1;
      this.bloom.enabled = true;
      this.sombra(c === 'maxima' && this.r.capabilities.maxTextureSize >= 8192 ? 8192 : 4096);
    }

    this.efectos();
  }

  /** Cambia entre el menú y la partida */
  enPartida(si: boolean) {
    if (si !== this.jugando) {
      this.jugando = si;
      this.efectos();
    }
  }

  /** Prende lo que le toca a esta cancha con esta calidad. El dibujito ya tiene su propio acabado */
  private efectos() {
    const t = !!this.tema.tinta;
    const m = (this.maximo.enabled = this.calidad === 'maxima' && this.jugando && !this.solo && !t);
    this.tinta.enabled = t;
    Tinta.profundidad([this.comp.renderTarget1, this.comp.renderTarget2], t || m);
    this.tamano();
  }

  private sombra(n: number) {
    const s = this.sol.shadow;
    this.sol.castShadow = n > 0;
    if (n && s.mapSize.x !== n) {
      s.mapSize.set(n, n);
      s.map?.dispose();
      s.map = null;
    }
  }

  /** Pone el hoyo k. Si la cancha ya está armada, solo se corre el mundo y devuelve cuánto se movió. num: número que va en su bandera, si no es el de siempre */
  cargar(
    ms: Mundo[],
    k: number,
    ca: DatosCancha,
    clave: string,
    semilla: number,
    solo = false,
    num = k + 1
  ): V3 | undefined {
    this.cerrarPodio();
    let corre: V3 | undefined;
    this.m = ms[k];
    this.mira.ocultar();
    this.previa(null);
    this.limpiar();
    if (clave === this.clave) {
      const a = this.campo.origenDe(this.campo.actual);
      const b = this.campo.origenDe(k);
      corre = { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
    } else {
      this.clave = clave;
      this.campo?.soltar();
      this.pub?.soltar();
      this.serp?.soltar();
      const am = ca.clima;
      const t = (this.tema = ca.tema ?? TEMAS[ca.id]);
      const c = (this.campo = new Campo(
        solo ? [{ mundo: ms[k], origen: { x: 0, y: 0, z: 0 } }] : repartir(ms, am?.aire),
        t,
        semilla,
        { ambiente: am, solo, numeros: this.numerosDeBandera(ms.length, k, num) }
      ));
      const an = {
        c: { x: c.centro.x, y: 1, z: c.centro.z },
        rx: (c.caja.x1 - c.caja.x0) / 2 + 7,
        rz: (c.caja.z1 - c.caja.z0) / 2 + 7
      };
      this.pub = new Publico(c.pilares, c.sitios, semilla, t, solo || am?.gente === 0 ? null : an);
      this.serp = new Serpentina(an, t.bicho);
      c.raiz.add(this.pub.raiz, this.serp.raiz);
      this.serp.raiz.visible = !solo && am?.bicho !== false;
      this.s.add(c.raiz);
      this.pintarCielo(t, am, solo, c);
    }

    this.campo.irAlHoyo(solo ? 0 : k);
    const p = this.campo.raiz.position;
    this.alumbrar(p.x + this.campo.centro.x, p.y, p.z + this.campo.centro.z, this.campo.radio + 6);
    return corre;
  }

  /** El número de cada bandera: en un torneo, la del hoyo que se juega lleva el número de ronda y las dos se cambian */
  private numerosDeBandera(cuantos: number, hoyo: number, numero: number) {
    const numeros = Array.from({ length: cuantos }, (_, i) => i + 1);
    if (numero <= cuantos) {
      numeros[numero - 1] = hoyo + 1;
    }

    numeros[hoyo] = numero;
    return numeros;
  }

  /** El acabado, el cielo y las luces de una cancha */
  private pintarCielo(t: Tema, am: Ambientacion | undefined, solo: boolean, c: Campo) {
    const luces = JSON.stringify([t, am?.hora]);
    this.horaFija = !!t.aero && !am?.aire;
    // dibujito: contorno, tres tonos de luz y los colores tal cual fueron elegidos
    this.solo = solo;
    this.efectos();
    this.uC.n.value = t.tinta ? 1 : t.aero ? 2 : 0;
    if (t.tinta) {
      this.tinta.poner(t.tinta);
    }

    this.r.toneMapping = t.tinta
      ? THREE.NoToneMapping
      : t.aero
        ? THREE.NeutralToneMapping
        : THREE.ACESFilmicToneMapping;
    /* en la bahía los colores tienen que quedar vivos aunque les pegue el sol */ this.satura.value = t.pleno
      ? 1.17
      : t.tinta
        ? 0.94
        : t.aero
          ? 1
          : 1.07;
    this.r.toneMappingExposure = t.aero ? 0.8 : EXPO;
    /* con tanto vidrio y mar, a plena luz un cuarto de la pantalla quedaba casi blanco */ U.uPleno.value =
      +!!t.pleno;
    this.bloom.strength = t.pleno ? 0.2 : 0.1;
    const vac = this.tono(t.cielo[1]);
    const cen = this.tono(t.cielo[0]);
    this.uC.a.value.copy(cen);
    this.uC.b.value.copy(vac);
    const n = this.s.fog as THREE.Fog;
    n.near = c.radio * 1.1 + 20 + (t.tinta ? SENAL : t.aero ? SENAL_AERO : 0);
    n.far = c.radio * 3.6 + 90;
    if (solo) {
      n.near += 400;
      n.far += 900;
    }

    if (luces !== this.luces) {
      this.hemi.color.set(t.cielo[0]).lerp(new THREE.Color('#ffffff'), t.difuso ?? 0.4);
      this.hemi.groundColor.set(t.cielo[1]).lerp(new THREE.Color(t.pared), 0.35);
      this.hemi.intensity = t.ambiente;
      this.sol.color.set(t.sol);
      this.estela.brillar(t.oscuro ? 1.2 : 1.05);
      // reflejos: el mismo cielo con una caja de luz arriba
      const e = this.escenaDeReflejos(t, cen);

      const viejo = this.ent;
      this.ent = this.pmrem.fromScene(e, 0.03);
      this.s.environment = this.ent.texture;
      this.base = {
        a: cen,
        b: vac,
        sol: new THREE.Color(t.sol),
        hc: this.hemi.color.clone(),
        f: t.fuerzaSol * (t.pleno || t.tinta ? 1 : 0.92),
        h: t.ambiente,
        r: t.reflejo,
        e: t.estrellas ? 1 : 0
      };
      this.clima('dia', true);
      if (am && am.hora !== 'dia') {
        this.base.e = 0;
        this.clima(am.hora, true);
        this.base = { ...this.meta, e: am.hora === 'noche' || t.estrellas ? 1 : 0 };
        this.clima('dia', true);
      }

      viejo?.dispose();
      this.logo?.tema(t, this.ent.texture);
      e.traverse(o => {
        const q = o as THREE.Mesh;
        q.geometry?.dispose();
        (q.material as THREE.Material | undefined)?.dispose();
      });
      this.luces = luces;
    }
  }

  /** Reflejos: el mismo cielo con una caja de luz arriba */
  private escenaDeReflejos(t: Tema, cen: THREE.Color) {
    const e = new THREE.Scene();
    const dm = new THREE.Mesh(
      new THREE.SphereGeometry(50, 24, 16),
      (this.cielo.material as THREE.ShaderMaterial).clone()
    );
    const u = (dm.material as THREE.ShaderMaterial).uniforms;
    u.e.value = 0;
    u.n.value = t.aero ? 2 : 0;
    u.a.value.copy(cen).lerp(new THREE.Color(1, 1, 1), t.cielo[0] < '#4' ? 0.16 : 0);
    e.add(dm);
    for (const [x, y, z, w, h, l] of [
      [14, 24, 10, 16, 16, 9],
      [-20, 16, -8, 8, 14, 3],
      [0, 10, -26, 22, 5, 2.4]
    ]) {
      const q = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(l, l, l), side: THREE.DoubleSide })
      );
      q.position.set(x, y, z);
      q.lookAt(0, 0, 0);
      e.add(q);
    }
    return e;
  }

  /** Color del cielo que, después del procesado final, se ve igual al pedido */
  private tono(c: string) {
    return this.tema.tinta || this.tema.aero ? new THREE.Color(c) : sinACES(c, EXPO);
  }

  /* ---- hora del día y clima del menú. 'dia' es siempre el aspecto normal de la cancha ---- */
  private base!: Aire;
  private aire!: Aire;
  private meta!: Aire;
  climaActual: Clima = 'dia';

  clima(c: Clima, ya = false) {
    const b = this.base;
    if (!b) {
      return;
    }

    if (this.horaFija) {
      c = 'dia';
    }

    this.climaActual = c;
    this.momentoActual = null;
    this.vel = 1.1;
    const k = (a: string, d: string, sol: string, f: number, h: number, r: number, e: number): Aire => ({
      a: this.tono(a),
      b: this.tono(d),
      sol: new THREE.Color(sol),
      hc: new THREE.Color(a).lerp(new THREE.Color('#ffffff'), 0.55),
      f: b.f * f,
      h: b.h * h,
      r: b.r * r,
      e
    });
    if (c === 'noche') {
      this.meta = b.e
        ? k('#7ccfff', '#ffd0b4', '#fff0d8', 1.02, 1.05, 1, 0)
        : k('#0a0826', '#1d1857', '#b9c8ff', 0.5, 0.85, 0.55, 1);
    } // en Ventolera siempre es de noche: ahí amanece
    else if (c === 'tarde') {
      this.meta = this.tema.tinta
        ? k('#ffd9a3', '#f4b4a4', '#ffd2a0', 0.98, 0.95, 0.9, 0)
        : k('#ffc27a', '#f07f8f', '#ffb070', 0.98, 0.9, 0.9, 0);
    } /* en el dibujito el cielo se ve tal cual: un rosa más suave */ else if (c === 'nublado') {
      this.meta = k('#76839c', '#8c99b2', '#cfdcf5', 0.55, 1.05, 0.8, 0);
    } else {
      this.meta = b;
    }

    if (ya || !this.aire) {
      this.aire = {
        ...this.meta,
        a: this.meta.a.clone(),
        b: this.meta.b.clone(),
        sol: this.meta.sol.clone(),
        hc: this.meta.hc.clone()
      };
    }

    this.airear(ya ? 1 : 0);
  }

  /** En la Bahía Burbuja siempre es de día y no pasa nada en el cielo; un mapa del creador con ese estilo sí elige su hora */ horaFija = false;

  /** Momento del día en una partida: colores más suaves que los del menú y un cambio lento (en seg segundos), para que se pueda jugar igual. En el momento propio de la cancha se ve como siempre */
  momento(q: Momento, seg: number) {
    const b = this.base;
    const noche = b.e === 1;
    if (this.horaFija) {
      return;
    }

    this.climaActual = 'dia';
    this.momentoActual = q;
    this.vel = 3 / Math.max(0.1, seg);
    const k = (a: string, d: string, sol: string, f: number, h: number, r: number, e: number): Aire => ({
      a: this.tono(a),
      b: this.tono(d),
      sol: new THREE.Color(sol),
      hc: new THREE.Color(a).lerp(new THREE.Color('#ffffff'), 0.6),
      f: b.f * f,
      h: b.h * h,
      r: b.r * r,
      e
    });
    this.meta =
      q === (noche ? 'noche' : 'dia')
        ? b
        : q === 'amanecer'
          ? k('#cbd6ea', '#e9cfc4', '#ffe6cf', 0.94, 1, 0.95, 0)
          : q === 'dia'
            ? k('#a3cbe0', '#cddadd', '#fff6ea', 1.02, 1.05, 1, 0)
            : q === 'tarde'
              ? k('#e9cdb4', '#d6a9a2', '#ffdcbc', 0.93, 0.97, 0.92, 0)
              : k('#191a42', '#2c2d63', '#cdd8ff', 0.66, 1, 0.7, 1);
    // si el piso ya es naranja o rojo, el amanecer y la tarde van más suaves: todo cálido junto cansa la vista
    if (q === 'tarde' || q === 'amanecer') {
      const p = new THREE.Color(this.tema.piso).getHSL({ h: 0, s: 0, l: 0 });
      if ((p.h < 0.12 || p.h > 0.95) && p.s > 0.25) {
        this.meta.a.lerp(b.a, 0.35);
        this.meta.b.lerp(b.b, 0.4);
        this.meta.sol.lerp(b.sol, 0.5);
      }
    }

    if (!seg) {
      const m = this.meta;
      this.aire = { ...m, a: m.a.clone(), b: m.b.clone(), sol: m.sol.clone(), hc: m.hc.clone() };
      this.airear(1);
    }
  }

  momentoActual: Momento | null = null;
  private vel = 1.1;

  get siempreNoche() {
    return this.base?.e === 1;
  }

  private airear(k: number) {
    const x = this.aire;
    const m = this.meta;
    if (!x) {
      return;
    }

    x.a.lerp(m.a, k);
    x.b.lerp(m.b, k);
    x.sol.lerp(m.sol, k);
    x.hc.lerp(m.hc, k);
    for (const q of ['f', 'h', 'r', 'e'] as const) {
      x[q] += (m[q] - x[q]) * k;
    }

    this.uC.a.value.copy(x.a);
    this.uC.b.value.copy(x.b);
    this.uC.e.value = x.e;
    (this.s.fog as THREE.Fog).color.copy(x.b);
    this.sol.color.copy(x.sol);
    this.sol.intensity = x.f;
    this.hemi.color.copy(x.hc);
    this.hemi.intensity = x.h;
    this.s.environmentIntensity = x.r;
  }

  /** Todo dibujado con píxeles gigantes */
  retro(si: boolean) {
    this.pixel = si;
    this.r.domElement.style.imageRendering = si ? 'pixelated' : '';
    this.tamano();
  }

  private pixel = false;
  private luces = '';

  /** Deja la escena lista para jugar: sin fenómenos ni cambios de clima */
  serio() {
    this.sorpresas.cortar();
    this.logo?.salir();
    if (this.climaActual !== 'dia' || this.momentoActual) {
      this.clima('dia', true);
    }

    if (this.pixel) {
      this.retro(false);
    }
  }

  conLogo(): Logo3D {
    if (this.logo) {
      return this.logo;
    }

    const l = (this.logo = new Logo3D());
    const q = (this.pLogo = new RenderPass(l.escena, l.camara));
    q.clear = false;
    q.clearDepth = true;
    q.enabled = false;
    this.comp.insertPass(q, 2);
    l.tema(this.tema, this.ent?.texture ?? null);
    return l;
  }

  /** Apunta el sol y su sombra a una zona de radio R */
  private alumbrar(x: number, y: number, z: number, R: number) {
    const h = this.sol.shadow.camera;
    h.left = h.bottom = -R;
    h.right = h.top = R;
    h.near = 5;
    h.far = R * 2 + 60;
    h.updateProjectionMatrix();
    this.sol.target.position.set(x, y, z);
    this.sol.position
      .copy(this.sol.target.position)
      .add(new THREE.Vector3(-0.42, 0.92, 0.34).normalize().multiplyScalar(R + 30));
    this.sol.target.updateMatrixWorld();
  }

  /* ---- ceremonia final: reemplaza a la cancha hasta que se carga otra ---- */
  private salva: Salvas = (p, n, modo, dir) => {
    const col = ['#ff3d5e', '#ffd21f', '#22e06a', '#2f8cff', '#b14dff', '#f2f3f8'];
    if (modo === 'lluvia') {
      this.chispas.emitir(n, {
        p,
        colores: col,
        velocidad: 0.6,
        sube: -0.3,
        vida: 4,
        gravedad: 2,
        tamano: 0.19,
        papel: true,
        piso: 0.1
      });
    } else if (modo === 'canon') {
      this.chispas.emitir(n, {
        p,
        colores: col,
        velocidad: 2.4,
        sube: 6,
        dir,
        vida: 3,
        gravedad: 8,
        tamano: 0.21,
        papel: true,
        piso: 0.1
      });
    } else if (modo === 'cohete') {
      const c = col[(Math.random() * 5) | 0];
      this.chispas.emitir(n, {
        p,
        colores: [c, c, '#ffffff'],
        velocidad: 6.5,
        sube: 5.5,
        radio: 0.4,
        vida: 1.5,
        gravedad: 5,
        tamano: 0.26,
        luz: 2
      });
      this.chispas.emitir(n >> 1, {
        p,
        colores: [c],
        velocidad: 4,
        sube: -3.4,
        vida: 1.3,
        gravedad: 3,
        tamano: 0.22,
        luz: 2
      });
    } else {
      this.chispas.emitir(n, {
        p,
        colores: [this.tema.piso, this.tema.pared, '#ffffff'],
        velocidad: 3,
        sube: 3.4,
        radio: 0.7,
        vida: 0.8,
        gravedad: 11,
        tamano: 0.17,
        piso: 0.05
      });
    }
  };

  abrirPodio(
    l: Puesto3D[],
    alCaer: (puesto: number, p: V3) => void,
    suena: ConstructorParameters<typeof Podio3D>[4]
  ) {
    this.cerrarPodio();
    this.mira.ocultar();
    this.previa(null);
    this.limpiar();
    this.campo.raiz.visible = false;
    this.podio = new Podio3D(l, this.tema, this.campo.centro.x | 0, alCaer, suena);
    this.s.add(this.podio.raiz);
    this.alumbrar(0, 1, 0, 14);
  }

  private cerrarPodio() {
    if (!this.podio) {
      return;
    }

    this.podio.soltar();
    this.podio = null;
    this.campo.raiz.visible = true;
    this.cam.tamano(innerWidth, innerHeight);
  }

  private limpiar() {
    for (const b of this.bolas.values()) {
      this.quitar(b);
    }

    this.bolas.clear();
    for (const g of this.puestos.values()) {
      soltar(g);
    }

    this.puestos.clear();
    for (const v of this.torn.values()) {
      soltar(v.raiz);
    }

    this.torn.clear();
    this.nRaf = '';
    this.rafagas.poner([]);
    this.chorros.poner([]);
    this.corazones.limpiar();
    this.estela.limpiar();
    U.uMoco.value = U.uHielo.value = 0;
  }

  private quitar(b: Bolita) {
    b.g.removeFromParent();
    for (const o of b.g.children as THREE.Mesh[]) {
      (o.material as THREE.Material).dispose();
    }
  }

  private crear(b: VistaBola): Bolita {
    const g = new THREE.Group();
    const c = new THREE.Color(COLORES[b.color][1]);
    const mat =
      b.piel !== undefined
        ? matDeporte(b.piel, c)
        : new THREE.MeshPhysicalMaterial({
            color: c,
            roughness: 0.3,
            clearcoat: 0.75,
            clearcoatRoughness: 0.16,
            normalMap: normalesGolf(),
            normalScale: new THREE.Vector2(1, 1),
            emissive: c,
            emissiveIntensity: 0.1,
            envMapIntensity: 1.5
          });
    const m = new THREE.Mesh(this.esfera, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    if (b.piel !== undefined) {
      m.quaternion.setFromEuler(new THREE.Euler(-0.35, 0.5 + b.i, 0.3));
    }

    const miel = new THREE.Mesh(
      this.esfera,
      new THREE.MeshPhysicalMaterial({
        color: '#ffb21a',
        transparent: true,
        opacity: 0.62,
        roughness: 0.06,
        clearcoat: 1,
        emissive: '#ff8a00',
        emissiveIntensity: 0.25,
        depthWrite: false
      })
    );
    const iman = new THREE.Mesh(
      new THREE.TorusGeometry(1.5, 0.1, 8, 40),
      new THREE.MeshBasicMaterial({ color: brillo('#35ff8a', 2) })
    );
    // Unlovaball: ondas rosas en el piso hasta donde llega el rechazo
    const escudo = new THREE.Mesh(
      this.ondas,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -4,
        uniforms: { uT: U.uT },
        vertexShader:
          'varying vec2 v; void main(){ v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader:
          'uniform float uT; varying vec2 v; void main(){ float r = length(v); float o = smoothstep(.55, 1., fract(r * 2. - uT * 1.1)); gl_FragColor = vec4(mix(vec3(1., .22, .55), vec3(1., .55, .75), o), (.16 + .42 * o) * (1. - smoothstep(.5, 1., r))); }'
      })
    );
    miel.visible = iman.visible = escudo.visible = false;
    g.add(m, miel, iman, escudo);
    this.s.add(g);
    return { g, m, mat, miel, iman, escudo, esc: 1, r: b.r, soplo: 0 };
  }

  private ondas = new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2);
  private eje = new THREE.Vector3();
  private qt = new THREE.Quaternion();
  altura = (x: number, z: number) => suelo(this.m, x, z);
  /** Igual, pero sin piso adentro del hoyo: para no pintar baldosas en el aire */
  pintable = (x: number, z: number) =>
    this.m.hoyos.some(h => Math.hypot(h.x - x, h.z - z) < M.RH + 0.1) ? NaN : suelo(this.m, x, z);
  /** Borde del rechazo de Unlovaball: corazoncitos acostados que giran, solo donde hay piso */
  private bordes = new THREE.InstancedMesh(
    gCorazon().rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial(),
    8 * 34
  );
  private oB = new THREE.Object3D();

  private borde(l: VistaBola[]) {
    let n = 0;
    const o = this.oB;
    for (const b of l) {
      if (b.visible && b.repele) {
        for (let i = 0; i < 34; i++) {
          const a = (i / 34) * Math.PI * 2 + this.reloj * 0.5;
          const R = F.R_REPELE * (0.97 + Math.sin(this.reloj * 4) * 0.03);
          const x = b.p.x + Math.cos(a) * R;
          const z = b.p.z - Math.sin(a) * R;
          const y = this.altura(x, z);
          if (y !== y) {
            continue;
          }

          o.position.set(x, y + 0.06, z);
          o.rotation.set(0, a - Math.PI / 2, 0);
          o.scale.setScalar(i % 2 ? 0.3 : 0.42);
          o.updateMatrix();
          this.bordes.setMatrixAt(n, o.matrix);
          this.bordes.setColorAt(n++, this.cB.set(i % 2 ? '#ff7fb4' : '#ff2f5e'));
        }
      }
    }

    this.bordes.count = n;
    if (n) {
      this.bordes.instanceMatrix.needsUpdate = true;
      this.bordes.instanceColor!.needsUpdate = true;
    }
  }

  private cB = new THREE.Color();

  ponerBolas(l: VistaBola[], dt: number) {
    for (const b of l) {
      let o = this.bolas.get(b.i);
      if (!o) {
        this.bolas.set(b.i, (o = this.crear(b)));
      }

      o.g.visible = b.visible;
      if (!b.visible) {
        this.estela.olvidar(b.i);
        continue;
      }

      o.g.position.set(b.p.x, b.p.y, b.p.z);
      const v = Math.hypot(b.v.x, b.v.z);
      const w =
        b.propia && Math.hypot(b.w.x, b.w.y, b.w.z) > 0.01 ? b.w : { x: b.v.z / b.r, y: 0, z: -b.v.x / b.r };
      const a = Math.hypot(w.x, w.y, w.z);
      if (b.rueda && a > 0.05) {
        this.eje.set(w.x / a, w.y / a, w.z / a);
        o.m.quaternion.premultiply(this.qt.setFromAxisAngle(this.eje, a * dt));
      }

      const rad = (o.r = o.r + (b.r - o.r) * Math.min(1, dt * 9));
      o.esc += ((b.cae ? 0.25 : 1) - o.esc) * Math.min(1, dt * 3);
      if (!b.cae && o.esc < 0.9) {
        o.esc = 1;
      }

      const zan = b.traba
        ? 1 + Math.sin(this.reloj * (24 + (1 - b.traba) * 16)) * (0.018 + (1 - b.traba) * 0.05)
        : b.ef.zany && !b.rueda
          ? 1 + Math.sin(this.reloj * 26 + b.i) * 0.05
          : 1;
      const e = rad * o.esc;
      o.m.scale.set(e * zan, e * (2 - zan), e * zan);
      const tr = !!b.ef.ghost;
      if (o.mat.transparent !== tr) {
        o.mat.transparent = tr;
        o.mat.depthWrite = !tr;
        o.mat.needsUpdate = true;
      }

      o.mat.opacity = tr ? 0.38 + Math.sin(this.reloj * 5) * 0.08 : 1;
      o.mat.emissiveIntensity = tr ? 0.9 : b.ef.zany ? 0.35 + 0.25 * Math.sin(this.reloj * 20) : 0.1;
      o.m.castShadow = !tr;
      o.miel.visible = !!b.ef.sticky;
      if (b.ef.sticky) {
        const q = Math.sin(this.reloj * 5) * 0.05;
        o.miel.scale.set(e * (1.22 + q), e * (1.16 - q), e * (1.22 + q));
      }

      o.iman.visible = !!b.ef.magnet;
      if (b.ef.magnet) {
        o.iman.scale.setScalar(e * (1 + Math.sin(this.reloj * 6) * 0.1));
        o.iman.rotation.set(Math.PI / 2 + Math.sin(this.reloj * 2) * 0.3, this.reloj * 3, 0);
      }

      o.escudo.visible = b.repele;
      if (b.repele) {
        o.escudo.scale.setScalar(1.7);
        o.escudo.position.y = 0.05 - b.r;
        if ((o.soplo -= dt) <= 0) {
          o.soplo = 0.055;
          const a = Math.random() * 6.283;
          const d = b.r + 0.15 + Math.random() * 0.75;
          this.corazones.emitir(1, {
            p: {
              x: b.p.x + Math.cos(a) * d,
              y: b.p.y - b.r + 0.1 + Math.random() * 0.3,
              z: b.p.z + Math.sin(a) * d
            },
            colores: ['#ff2f6d', '#ff5fa2', '#ff1f3d', '#ff8fc0'],
            velocidad: 0.15,
            sube: 1.15,
            vida: 1.5,
            gravedad: -0.25,
            tamano: 0.27,
            dir: { x: Math.cos(a) * 0.75, y: 0, z: Math.sin(a) * 0.75 }
          });
        }
      }

      if (b.gas && !b.repele && (o.soplo -= dt) <= 0) {
        o.soplo = 0.07;
        this.chispas.emitir(1, {
          p: { x: b.p.x, y: b.p.y - 0.05, z: b.p.z },
          colores: ['#9bdc3a', '#6fb52a', '#c9f06a'],
          velocidad: 0.5,
          sube: 0.7,
          vida: 1.1,
          gravedad: -0.4,
          tamano: 0.13,
          radio: 0.2
        });
      }

      if (b.rueda && !b.cae) {
        if (!tr) {
          this.estela.pisar({ pelota: b.i, p: b.p, radio: rad, rapidez: v }, this.pintable, VIVO[b.color]);
        }

        if (v > 11 && Math.random() < dt * 60) {
          this.chispas.emitir(2, {
            p: { x: b.p.x - (b.v.x / v) * rad, y: b.p.y, z: b.p.z - (b.v.z / v) * rad },
            colores: [VIVO[b.color], '#ffffff'],
            velocidad: 0.7,
            sube: 0.6,
            vida: 0.35,
            gravedad: 0,
            tamano: 0.08,
            luz: 2
          });
        }

        if (b.ef.chip && b.p.y > this.m.caja.y0 + 0.6 && Math.random() < dt * 40) {
          this.chispas.emitir(1, {
            p: b.p,
            colores: ['#ffffff'],
            velocidad: 0.2,
            sube: 0.1,
            vida: 0.5,
            gravedad: 0,
            tamano: 0.1,
            luz: 1.4
          });
        }
      }
    }

    this.borde(l);
  }

  /** Bumpers puestos, tornados, ráfagas, moco y hielo: sigue lo que dice la partida */
  entorno(en: Entorno, dt: number) {
    const va = (u: { value: number }, si: boolean, v: number) => {
      u.value += Math.max(-dt * v * 2, Math.min(dt * v, (si ? 1 : 0) - u.value));
    };

    va(U.uMoco, en.moco, 0.9);
    va(U.uHielo, en.hielo, 0.8);
    for (const q of en.puestos) {
      let g = this.puestos.get(q.id);
      if (!g) {
        if (q.tipo === 'negro') {
          g = agujeroNegro(F.R_NEGRO);
        } else {
          g = new THREE.Group();
          const b = new THREE.Mesh(
            gBumper(this.tema.mec[0], '#ffffff'),
            new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3 })
          );
          b.castShadow = true;
          g.add(b);
        }

        const v =
          q.tipo === 'negro' ? new Vidas(0.13, 0.78) : new Vidas(M.ALTO_BUMPER + 0.004, M.R_BUMPER * 0.6);
        g.userData.luz = q.tipo === 'negro' ? g.children[3] : null;
        g.add(v.raiz);
        g.userData.vidas = v;
        g.position.set(q.p.x, q.p.y, q.p.z);
        g.scale.setScalar(0.01);
        this.puestos.set(q.id, g);
        this.s.add(g);
      }

      const p = (g.userData.pulso = Math.max(0, (g.userData.pulso ?? 0) - dt * 3));
      const e = Math.min(1, g.scale.y + dt * 5);
      g.scale.set(e * (1 + p * 0.22), e, e * (1 + p * 0.22));
      (g.userData.vidas as Vidas).poner(VIDAS - q.golpes, this.reloj, dt);
    }

    for (const [id, g] of this.puestos) {
      if (!en.puestos.some(q => q.id === id)) {
        soltar(g);
        this.puestos.delete(id);
      }
    }

    for (const q of en.tornados) {
      let v = this.torn.get(q.t0);
      if (!v) {
        v = new Vortice();
        v.raiz.scale.setScalar(0.01);
        this.s.add(v.raiz);
        this.torn.set(q.t0, v);
      }

      const p = posTornado(q, en.t);
      const h = this.altura(p.x, p.z);
      const e = Math.min(1, v.raiz.scale.x + dt * 2, Math.max(0.01, (q.fin - en.t) * 1.5));
      v.raiz.position.set(p.x, h === h ? h : q.p.y, p.z);
      v.raiz.scale.setScalar(e);
      v.actualizar(this.reloj);
      if (Math.random() < dt * 9 && h === h) {
        this.estela.salpicar({ x: p.x, y: h, z: p.z }, 0.8, this.altura, '#cfeeff', 0.25);
      }
    }

    for (const [id, v] of this.torn) {
      if (!en.tornados.some(q => q.t0 === id)) {
        soltar(v.raiz);
        this.torn.delete(id);
      }
    }

    const k = en.rafagas.map(r => r.fin.toFixed(1)).join();
    if (k !== this.nRaf) {
      this.nRaf = k;
      const G = en.rafagas.filter(r => r.x === undefined);
      this.rafagas.poner(G.slice(-2).flatMap(r => this.vendaval(r.dx, r.dz, G.length > 1 ? 44 : 90)));
      const C = en.rafagas.filter(r => r.x !== undefined).slice(-4);
      this.chorros.poner(C.flatMap(r => this.chorro(r.x!, r.z!, r.dx, r.dz, Math.floor(48 / C.length))));
    }
  }

  /** Wind: el mismo aire que el de un ventilador, en tramos desde donde nace hasta el final del mapa */
  private chorro(x: number, z: number, dx: number, dz: number, max: number): Corriente[] {
    const c = this.m.caja;
    const l: Corriente[] = [];
    const R = 1.5;
    const fin = Math.max(
      6,
      Math.min(
        dx > 1e-6 ? (c.x1 + R - x) / dx : dx < -1e-6 ? (c.x0 - R - x) / dx : 1e9,
        dz > 1e-6 ? (c.z1 + R - z) / dz : dz < -1e-6 ? (c.z0 - R - z) / dz : 1e9
      )
    );
    const n = Math.min(max, Math.ceil(fin / 5));
    const L = fin / n;
    let y = NaN;
    for (let i = 0; i < n; i++) {
      let a = -Infinity;
      for (const u of [0.1, 0.35, 0.6, 0.85]) {
        for (const v of [-0.35, 0, 0.35]) {
          const q = this.altura(
            x + dx * (i + u) * L - dz * v * M.ANCHO_AIRE,
            z + dz * (i + u) * L + dx * v * M.ANCHO_AIRE
          );
          if (q === q && q > a) {
            a = q;
          }
        }
      }

      if (a > -Infinity) {
        y = a;
      }

      l.push({
        x: x + dx * i * L,
        y: y === y ? y : this.m.salida.y,
        z: z + dz * i * L,
        dx,
        dz,
        largo: L + 2,
        ancho: M.ANCHO_AIRE,
        fuerza: 7
      });
    }

    return l;
  }

  /** Líneas de aire repartidas por todo el hoyo, solo donde hay piso */
  private vendaval(dx: number, dz: number, max: number): Corriente[] {
    const c = this.m.caja;
    const l: Corriente[] = [];
    const L = 7.5;
    const A = 3.6;
    const cx = (c.x0 + c.x1) / 2;
    const cz = (c.z0 + c.z1) / 2;
    const w = c.x1 - c.x0;
    const h = c.z1 - c.z0;
    const R = (Math.abs(dx) * w + Math.abs(dz) * h) / 2;
    const S = (Math.abs(dz) * w + Math.abs(dx) * h) / 2;
    const nl = Math.ceil((2 * R) / L);
    const na = Math.ceil((2 * S) / A);
    for (let i = 0; i < nl; i++) {
      for (let j = 0; j < na; j++) {
        const a = -R + ((i + 0.5) * 2 * R) / nl;
        const b = -S + ((j + 0.5) * 2 * S) / na;
        let y = -Infinity;
        for (const u of [-0.35, 0, 0.35]) {
          for (const v of [-0.3, 0, 0.3]) {
            const q = this.altura(
              cx + dx * (a + u * L) - dz * (b + v * A),
              cz + dz * (a + u * L) + dx * (b + v * A)
            );
            if (q === q && q > y) {
              y = q;
            }
          }
        }

        if (y > -Infinity) {
          l.push({
            x: cx + dx * (a - L / 2) - dz * b,
            y: y + 0.15,
            z: cz + dz * (a - L / 2) + dx * b,
            dx,
            dz,
            largo: L + 2,
            ancho: A,
            fuerza: 7
          });
        }
      }
    }

    const p = Math.max(1, l.length / max);
    return l.filter((_, i) => Math.floor(i / p) !== Math.floor((i - 1) / p));
  }

  golpePuesto(id: number) {
    const g = this.puestos.get(id);
    if (g) {
      g.userData.pulso = 1;
    }
  }

  /** Vista previa translúcida del poder que se está ubicando */
  previa(
    id: IdPoder | null,
    p?: V3 | null,
    op: { dir?: number; ok?: boolean; centro?: V3; rango?: number; r?: number } = {}
  ) {
    this.prev.visible = !!id;
    if (!id) {
      return;
    }

    const ok = op.ok !== false;
    const hay = !!p;
    this.mPrev.emissive.set(ok ? '#00b850' : '#ff1030');
    this.mPrev.color.set(ok ? '#5fe89a' : '#ff8088');
    this.pBola.visible = hay && id === 'teleport';
    this.pBumper.visible = hay && id === 'bumper';
    this.pNegro.visible = hay && id === 'negro';
    this.pTorn.raiz.visible = hay && id === 'tornado';
    this.pAire.malla.visible = this.pFlecha.visible = hay && id === 'wind';
    this.pBase.visible = hay;
    this.pRango.visible = !!op.centro;
    if (op.centro) {
      this.pRango.position.set(op.centro.x, op.centro.y + 0.03, op.centro.z);
      this.pRango.scale.setScalar(op.rango ?? 1);
    }

    if (!p) {
      return;
    }

    for (const o of [this.pBumper, this.pNegro, this.pTorn.raiz, this.pFlecha, this.pBase]) {
      o.position.set(p.x, p.y + 0.02, p.z);
    }

    this.pBola.position.set(p.x, p.y + (op.r ?? 0.2), p.z);
    this.pBola.scale.setScalar(op.r ?? 0.2);
    (this.pBase.material as THREE.MeshBasicMaterial).color
      .set(ok ? '#00c95e' : '#ff1f3a')
      .multiplyScalar(1.1);
    this.pTorn.actualizar(this.reloj);
    (this.pFlecha.material as THREE.MeshBasicMaterial).color.set('#e4ecff');
    if (id === 'wind') {
      const a = op.dir ?? 0;
      const dx = Math.cos(a);
      const dz = -Math.sin(a);
      const k = `${Math.round(a * 28)},${p.x.toFixed(1)},${p.z.toFixed(1)}`;
      this.pFlecha.rotation.y = a;
      this.pFlecha.scale.setScalar(3);
      this.pFlecha.position.x += dx * 2.4;
      this.pFlecha.position.z += dz * 2.4;
      if (k !== this.kAire) {
        this.kAire = k;
        this.pAire.poner(this.chorro(p.x, p.z, dx, dz, 24));
      }
    } else {
      this.kAire = '';
    }
  }

  private kAire = '';

  confeti(p: V3, n = 90) {
    const col = ['#ff3d5e', '#ffd21f', '#22e06a', '#2f8cff', '#b14dff', '#ffffff'];
    this.chispas.emitir(n, {
      p: { x: p.x, y: p.y + 0.3, z: p.z },
      colores: col,
      velocidad: this.cam.picado ? 4.6 : 3.6,
      sube: this.cam.picado ? 5 : 8.5,
      vida: 2.3,
      gravedad: 6,
      tamano: 0.2,
      luz: 1.15,
      papel: true
    });
    this.chispas.emitir((n / 4) | 0, {
      p: { x: p.x, y: p.y + 0.2, z: p.z },
      colores: col,
      velocidad: 2.4,
      sube: 6,
      vida: 0.9,
      gravedad: 9,
      tamano: 0.1,
      luz: 2.4
    });
    this.serp.apurar();
  }

  /** Prepara en la placa de video los materiales de algo que todavía no se ve, sin frenar el juego */
  preparar(g: THREE.Object3D): Promise<unknown> {
    this.r.setRenderTarget(this.comp.readBuffer);
    const l = this.r.extensions.has('KHR_parallel_shader_compile')
      ? this.r.compileAsync(g, this.cam.c, this.s)
      : (this.r.compile(g, this.cam.c, this.s), new Promise(o => setTimeout(o, 60)));
    this.r.setRenderTarget(null);
    return l;
  }

  /** Convierte un punto del mundo a píxeles; z > 1 = detrás de la cámara */
  /** Rayo que sale de un punto de la pantalla */
  rayo(x: number, y: number): { o: V3; d: V3 } {
    const c = this.cam.c;
    const d = new THREE.Vector3((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2, 0.5)
      .unproject(c)
      .sub(c.position)
      .normalize();
    const o = c.position;
    return { o: { x: o.x, y: o.y, z: o.z }, d: { x: d.x, y: d.y, z: d.z } };
  }

  /** Dibuja ya, en el tamaño pedido, y devuelve la foto. Tiene que ser en el mismo cuadro: después la imagen se borra */
  foto(w: number, h: number, q = 0.8): string {
    const x = this.pixel;
    this.pixel = false;
    this.r.setPixelRatio(1);
    this.r.setSize(w * 1.5, h * 1.5, false);
    this.comp.setPixelRatio(1);
    this.comp.setSize(w * 1.5, h * 1.5);
    this.cam.tamano(w, h);
    this.dibujar(1 / 60, { x: 0, y: 0, z: 0 }, false, this.reloj, [], []);
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const l = c.getContext('2d')!;
    l.imageSmoothingQuality = 'high';
    l.drawImage(this.r.domElement, 0, 0, w, h);
    this.pixel = x;
    this.tamano();
    return c.toDataURL('image/jpeg', q);
  }

  aPantalla(p: V3): { x: number; y: number; z: number } {
    const v = this.eje.set(p.x, p.y, p.z).project(this.cam.c);
    return { x: ((v.x + 1) / 2) * innerWidth, y: ((1 - v.y) / 2) * innerHeight, z: v.z };
  }

  private ray = new THREE.Raycaster();
  private ta = new THREE.Vector3();
  private tb = new THREE.Vector3();
  private tc = new THREE.Vector3();

  /** Punto del piso del hoyo actual bajo el cursor (o el plano de la pelota, si apunta al vacío) */
  alPiso(x: number, y: number, y0: number): V3 {
    this.ray.setFromCamera(
      new THREE.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2),
      this.cam.c
    );
    const r = this.ray.ray;
    const q = this.m.piso;
    const h = new THREE.Vector3();
    let mejor: V3 | null = null;
    let d = Infinity;
    for (let i = 0; i < q.length; i += 9) {
      if (
        r.intersectTriangle(
          this.ta.set(q[i], q[i + 1], q[i + 2]),
          this.tb.set(q[i + 3], q[i + 4], q[i + 5]),
          this.tc.set(q[i + 6], q[i + 7], q[i + 8]),
          true,
          h
        )
      ) {
        const e = h.distanceToSquared(r.origin);
        if (e < d) {
          d = e;
          mejor = { x: h.x, y: h.y, z: h.z };
        }
      }
    }

    for (const o of this.m.hoyos) {
      const k = (o.y - r.origin.y) / Math.min(-0.02, r.direction.y);
      const x = r.origin.x + r.direction.x * k;
      const z = r.origin.z + r.direction.z * k;
      if (k > 0 && k * k < d && Math.hypot(x - o.x, z - o.z) < M.RH + 0.05) {
        return { x, y: o.y, z };
      }
    } // la boca del hoyo no tiene piso

    if (mejor) {
      return mejor;
    }

    const k = Math.min(80, Math.max(1, (y0 - r.origin.y) / Math.min(-0.02, r.direction.y)));
    return { x: r.origin.x + r.direction.x * k, y: y0, z: r.origin.z + r.direction.z * k };
  }

  dibujar(
    dt: number,
    foco: V3,
    rapida: boolean,
    tHoyo: number,
    bloques: { vuelve: number }[],
    cerca: number[]
  ) {
    this.reloj += dt;
    U.uT.value = this.reloj;
    if (this.logo) {
      this.logo.actualizar(dt, this.sol.castShadow);
      this.pLogo!.enabled = this.logo.visible;
    }

    if (this.podio) {
      this.maximo.enfocar(900, 2000);
      this.podio.actualizar(dt, this.reloj, this.salva);
      this.podio.camara(this.cam.c, innerWidth, innerHeight, this.tapa, dt);
      this.chispas.actualizar(dt);
      this.cielo.position.copy(this.cam.c.position);
      this.r.info.reset();
      this.comp.render(dt);
      return;
    }

    if (this.meta !== this.base || this.aire.f !== this.base.f) {
      this.airear(Math.min(1, dt * this.vel));
    }

    this.sorpresas.actualizar(dt);
    const o = this.campo.origenDe(this.campo.actual);
    this.cam.actualizar(dt, foco, rapida);
    this.campo.actualizar(dt, this.reloj, {
      tiempo: tHoyo,
      cajas: bloques,
      cerca,
      camara: this.cam.c.position
    });
    const R = this.campo.raiz.position;
    const oj = this.cam.c.position;
    this.pub.actualizar(
      dt,
      this.reloj,
      { x: foco.x + o.x, y: foco.y + o.y, z: foco.z + o.z },
      { x: oj.x - R.x, y: oj.y - R.y, z: oj.z - R.z }
    );
    this.serp.actualizar(dt, this.reloj);
    this.serp.raiz.position.y +=
      ((this.cam.modo === 2 && !this.cam.enIntro ? -16 : 0) - this.serp.raiz.position.y) *
      Math.min(1, dt * 2.5);
    this.pub.baja = this.serp.raiz.position.y; // en la vista aérea baja, para no tapar la cancha
    this.chispas.actualizar(dt);
    this.corazones.giro = Math.atan2(this.cam.c.position.x - foco.x, this.cam.c.position.z - foco.z);
    this.corazones.actualizar(dt);
    this.cielo.position.copy(this.cam.c.position);
    for (const g of this.puestos.values()) {
      if (g.userData.luz) {
        (g.userData.luz as THREE.Object3D).rotation.y = this.reloj * 1.2;
      }
    }

    if (this.maximo.enabled) {
      const d = this.cam.c.position.distanceTo(this.maximo.centro.set(foco.x, foco.y, foco.z));
      this.maximo.enfocar(d + 46, d + 150);
    }

    this.r.info.reset();
    this.comp.render(dt);
  }

  /** Hace reaccionar al público que está cerca de un punto del hoyo */
  publico(animo: Parameters<Publico['reaccionar']>[0], dura: number, parte = 1, p?: V3) {
    const o = this.campo.origenDe(this.campo.actual);
    this.pub.reaccionar(animo, dura, parte, p && { x: p.x + o.x, y: 0, z: p.z + o.z });
  }

  /** En automático, baja de a un escalón lo que más cuesta hasta que el equipo rinde: resolución, sombras, resplandor. En máximos solo afloja la resolución, y nada más si se traba mucho */
  medir(ms: number) {
    const M = this.calidad === 'maxima';
    if ((this.calidad !== 'auto' && !(M && this.maximo.enabled)) || document.hidden || ms > 400) {
      return;
    }

    this.lento += ms;
    if (++this.cuadros < 50) {
      return;
    }

    const p = this.lento / this.cuadros;
    this.lento = this.cuadros = 0;
    if (p < (M ? 30 : 21) || this.nivel >= (M ? 2 : 6)) {
      return;
    }

    this.nivel++;
    if (M) {
      this.escala = this.nivel === 1 ? 0.8 : 0.66;
      this.tamano();
      return;
    }

    if (this.nivel === 1) {
      this.escala = 0.85;
    } else if (this.nivel === 2) {
      this.sombra(2048);
    } else if (this.nivel === 3) {
      this.escala = 0.7;
    } else if (this.nivel === 4) {
      this.bloom.enabled = false;
    } else if (this.nivel === 5) {
      this.sombra(1024);
      this.escala = 0.58;
    } else {
      this.sombra(0);
      this.escala = 0.5;
    }

    this.tamano();
  }
}
