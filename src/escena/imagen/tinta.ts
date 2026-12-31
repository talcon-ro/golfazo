/* El contorno negro de las canchas de dibujito */

import * as THREE from 'three';
import { FullScreenQuad, Pass } from 'three/examples/jsm/postprocessing/Pass.js';
import { nieblaSinSenal, SENAL_ANIME, SENAL_PUEBLO } from '../materiales/niebla';
import { UNIFORMES } from '../materiales/uniformes';
import { PANTALLA_ENTERA } from './pantalla';

/* ------------------------------------------------------------------
   Contorno de dibujito. Mira la profundidad de lo ya dibujado: la silueta
   de las cosas lleva línea negra, que de lejos se aclara y toma el color
   de lo que rodea, y las aristas apenas un tono más oscuro. Los detalles
   chicos no llevan línea: con todo delineado la vista se cansa.
   ------------------------------------------------------------------ */
/** Vecinos que mira alrededor de cada píxel, repartidos en espiral */
const VECINOS = 12;
const PUNTOS = Array.from({ length: VECINOS }, (_, i) => {
  const a = i * 2.399963;
  const r = Math.sqrt((i + 0.7) / VECINOS);
  return `vec2( ${(Math.cos(a) * r).toFixed(4)}, ${(Math.sin(a) * r).toFixed(4)} )`;
});
/** Lo que quiere una línea pareja en todo su borde, aunque esté apoyado en el piso, se anota en la transparencia del cuadro,
    que en lo opaco no se usa. Así va la pelota: como en la tele, la línea le da toda la vuelta */
export const MARCA_DE_LINEA = 0.5;
/** Al revés: lo que va pintado como el fondo de una película, sin ninguna línea. Se agrega al final de su shader */
export const FONDO_PINTADO = 'gl_FragColor.a = 2.;';
/** en: el punto de la escena que se ve en un píxel. d: distancia al plano de la cara. s: silueta. k: quiebre.
    fondo: la transparencia de lo más cercano a la cámara, entre los vecinos. Con más de 1.5 va sin línea */
const PIXELES = `
  varying vec2 v; uniform sampler2D tDiffuse, tProf; uniform mat4 inv, mundo; uniform vec2 cor, niebla; uniform vec3 tinta; uniform float grosor, pueblo, propio, veloz, t;
  vec3 donde( vec2 u, float d ){ vec4 p = inv * vec4( vec3( u, d ) * 2. - 1., 1. ); return p.xyz / p.w; }
  vec3 en( vec2 u ){ return donde( u, texture2D( tProf, u ).x ); }
  float marca( float tapa ){ return clamp( ( 1. - tapa ) / MARCA, 0., 1. ); }
  void main(){
    vec4 c = texture2D( tDiffuse, v ); float suya = marca( c.a ), otra, fondo = c.a; float d0 = texture2D( tProf, v ).x; vec3 p = donde( v, d0 ); float lejos = d0 >= 1. ? 60. : - p.z;
    float r = grosor * clamp( 13. / lejos, .72, 1.2 );
    // en pleno fondo pintado no hay nada que delinear, y ahí se ahorra toda la cuenta
    if ( fondo > 1.5 && veloz < .01 ) {
      vec2 x = cor * r * .75, y = vec2( x.x, - x.y );
      if ( min( min( texture2D( tDiffuse, v + x ).a, texture2D( tDiffuse, v - x ).a ), min( texture2D( tDiffuse, v + y ).a, texture2D( tDiffuse, v - y ).a ) ) > 1.5 ) { gl_FragColor = vec4( c.rgb, 1. ); return; }
    }
    float px = lejos * inv[ 1 ][ 1 ] * 2. * cor.y;   // tamaño de un píxel a esa distancia
    vec3 dx1 = en( v + vec2( cor.x, 0. ) ) - p, dx2 = p - en( v - vec2( cor.x, 0. ) ), dy1 = en( v + vec2( 0., cor.y ) ) - p, dy2 = p - en( v - vec2( 0., cor.y ) );
    vec3 n = normalize( cross( abs( dx1.z ) < abs( dx2.z ) ? dx1 : dx2, abs( dy1.z ) < abs( dy2.z ) ? dy1 : dy2 ) );
    // silueta: detrás hay un salto de verdad. Quiebre: la misma cosa cambia de cara. Se cuentan por separado y se pintan distinto
    float s = 0., k = 0., cerca = d0, salto = max( .075, px * r * 1.5 ); vec2 o; vec3 q; float d, dd;
    ${PUNTOS.map(
      p => `o = ${p} * r; dd = texture2D( tProf, v + o * cor ).x; if ( dd < cerca ) { cerca = dd; fondo = texture2D( tDiffuse, v + o * cor ).a; } otra = marca( texture2D( tDiffuse, v + o * cor * .62 ).a );   // la línea de la pelota, más fina que las demás
    if ( max( suya, otra ) > .02 ) s += max( abs( suya - otra ), suya * smoothstep( .25, .35, abs( donde( v + o * cor, dd ).z - p.z ) ) );
    else if ( d0 >= 1. ) s += dd < 1. ? 1. : 0.; else if ( dd >= 1. ) s += 1.; else { q = donde( v + o * cor, dd ) - p; d = abs( dot( n, q ) ); s += smoothstep( salto, salto * 1.6, d ); k += smoothstep( .32, .62, d / ( px * r + .004 ) ); }`
    ).join('\n        ')}
    float a = smoothstep( ${(VECINOS * 0.06).toFixed(1)}, ${(VECINOS * 0.36).toFixed(1)}, s ), b = smoothstep( ${(VECINOS * 0.12).toFixed(1)}, ${(VECINOS * 0.5).toFixed(1)}, k ) * ( 1. - a );
    if ( a + b > 0. && fondo < 1.5 ) {   // la línea se va con la niebla, igual que las torres
      vec4 pv = inv * vec4( vec3( v, cerca ) * 2. - 1., 1. ); pv /= pv.w; float y = ( mundo * pv ).y, f = 1. - smoothstep( -21., -.8, y ); f = pueblo > .5 ? 0. : 1. - ( 1. - f ) * ( 1. - f * .35 );
      float lj = - pv.z, ve = 1. - max( f, smoothstep( niebla.x, niebla.y, lj ) * ( pueblo > .5 ? .5 : .92 ) );
      a *= ve * mix( 1., .5, smoothstep( 14., 46., lj ) ); b *= ve * mix( 1., .55, smoothstep( 12., 60., lj ) );
      // como en los dibujos: negro en lo que está cerca, y en el fondo una línea del mismo color, más oscura
      c.rgb = mix( c.rgb, c.rgb * vec3( .3, .26, .3 ), b );
      c.rgb = mix( c.rgb, mix( tinta, c.rgb * vec3( .34, .28, .42 ), max( propio, smoothstep( 8., 30., lj ) * .85 ) ), a );
    }
    if ( veloz > .01 ) {   // líneas de velocidad: rayas claras que salen del borde y apuntan al medio
      vec2 u = ( v - .5 ) * vec2( cor.y / cor.x, 1. ); float largo = length( u ) / length( vec2( cor.y / cor.x, 1. ) * .5 ), giro = atan( u.y, u.x ) * 26.;
      float raya = floor( giro ), azar = fract( sin( raya * 78.2 + floor( t * 16. ) * 12.9 ) * 43758.5 ), desde = .62 + .5 * azar;
      float punta = clamp( ( largo - desde ) * 2.4, 0., .5 ), w = fwidth( giro );
      if ( w < 3. ) c.rgb = mix( c.rgb, vec3( .95 ), ( 1. - smoothstep( punta - w * .5, punta + w * .5, abs( fract( giro ) - .5 ) ) ) * step( .001, punta ) * veloz * .6 );
    }
    gl_FragColor = vec4( c.rgb, 1. );
  }`;

export class Tinta extends Pass {
  private pantalla: FullScreenQuad;
  /** lo que se le pasa al shader */
  private datos = {
    tDiffuse: { value: null as THREE.Texture | null },
    tProf: { value: null as THREE.Texture | null },
    inv: { value: new THREE.Matrix4() },
    mundo: { value: new THREE.Matrix4() },
    cor: { value: new THREE.Vector2() },
    tinta: { value: new THREE.Color('#1a1226') },
    niebla: { value: new THREE.Vector2(60, 200) },
    grosor: { value: 1.6 },
    /** 1: hay suelo, y las torres no se pierden hacia abajo */
    pueblo: { value: 0 },
    /** cuánto toma la línea el color de lo que rodea, aunque esté cerca. En los animes no es negra */
    propio: { value: 0 },
    /** líneas de velocidad, de 0 a 1 */
    veloz: { value: 0 },
    t: UNIFORMES.uT
  };

  constructor(
    private camara: THREE.PerspectiveCamera,
    private escena: THREE.Scene
  ) {
    super();
    this.enabled = false;
    this.pantalla = new FullScreenQuad(
      new THREE.ShaderMaterial({
        uniforms: this.datos,
        defines: { MARCA: (1 - MARCA_DE_LINEA).toFixed(2) },
        depthTest: false,
        depthWrite: false,
        vertexShader: PANTALLA_ENTERA,
        fragmentShader: PIXELES
      })
    );
  }

  /** La profundidad se guarda en una textura solo mientras hace falta */
  static guardarProfundidad(cuadros: THREE.WebGLRenderTarget[], hace: boolean) {
    for (const cuadro of cuadros) {
      if (!!cuadro.depthTexture !== hace) {
        cuadro.depthTexture?.dispose();
        cuadro.depthTexture = hace ? new THREE.DepthTexture(cuadro.width, cuadro.height) : null;
        cuadro.dispose();
      }
    }
  }

  poner(color: string) {
    this.datos.tinta.value.set(color);
  }

  /** Las líneas de velocidad de los animes. cuanto: de 0 a 1. Se van solas */
  acelerar(cuanto: number) {
    this.datos.veloz.value = Math.max(this.datos.veloz.value, cuanto);
  }

  actualizar(dt: number) {
    const { veloz } = this.datos;
    veloz.value = Math.max(0, veloz.value - dt * 1.5);
  }

  render(renderer: THREE.WebGLRenderer, sale: THREE.WebGLRenderTarget, entra: THREE.WebGLRenderTarget) {
    const { datos, camara } = this;
    const { near, far } = this.escena.fog as THREE.Fog;
    datos.tDiffuse.value = entra.texture;
    datos.tProf.value = entra.depthTexture;
    datos.inv.value.copy(camara.projectionMatrixInverse);
    datos.mundo.value.copy(camara.matrixWorld);
    datos.cor.value.set(1 / entra.width, 1 / entra.height);
    datos.niebla.value.set(nieblaSinSenal(near), far);
    const anime = near > SENAL_ANIME - 100;
    datos.pueblo.value = near > SENAL_PUEBLO - 100 ? 1 : 0;
    datos.propio.value = anime ? 0.5 : 0;
    // la línea de los animes es más fina
    const grosor = Math.min(entra.width, entra.height * 1.3) * (anime ? 0.0021 : 0.0027);
    datos.grosor.value = Math.max(1.05, grosor);
    renderer.setRenderTarget(this.renderToScreen ? null : sale);
    this.pantalla.render(renderer);
  }

  dispose() {
    this.pantalla.dispose();
    (this.pantalla.material as THREE.Material).dispose();
  }
}
