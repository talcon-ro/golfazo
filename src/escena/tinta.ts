import * as THREE from 'three';
import { FullScreenQuad, Pass } from 'three/examples/jsm/postprocessing/Pass.js';

/* ------------------------------------------------------------------
   Contorno de dibujito. Mira la profundidad de lo ya dibujado y pinta de
   negro donde la superficie se corta o se quiebra, así que sirve para
   todo lo que haya en escena: torres, pelotas, mecanismos y público.
   ------------------------------------------------------------------ */
const N = 12, PUNTOS = Array.from({ length: N }, (_, i) => { const a = i * 2.399963, r = Math.sqrt((i + .7) / N); return `vec2( ${(Math.cos(a) * r).toFixed(4)}, ${(Math.sin(a) * r).toFixed(4)} )`; });

export class Tinta extends Pass {
  private q: FullScreenQuad; private u = { tDiffuse: { value: null as THREE.Texture | null }, tProf: { value: null as THREE.Texture | null }, inv: { value: new THREE.Matrix4() }, mundo: { value: new THREE.Matrix4() }, cor: { value: new THREE.Vector2() }, tinta: { value: new THREE.Color('#1a1226') }, niebla: { value: new THREE.Vector2(60, 200) }, grosor: { value: 1.6 } };
  constructor(private cam: THREE.PerspectiveCamera, private escena: THREE.Scene) {
    super(); this.enabled = false;
    this.q = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: this.u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4( position.xy, 0., 1. ); }', fragmentShader: `
      varying vec2 v; uniform sampler2D tDiffuse, tProf; uniform mat4 inv, mundo; uniform vec2 cor, niebla; uniform vec3 tinta; uniform float grosor;
      vec3 en( vec2 u ){ float d = texture2D( tProf, u ).x; vec4 p = inv * vec4( vec3( u, d ) * 2. - 1., 1. ); return p.xyz / p.w; }
      void main(){
        vec4 c = texture2D( tDiffuse, v ); float d0 = texture2D( tProf, v ).x; vec3 p = en( v ); float lejos = d0 >= 1. ? 60. : - p.z;
        float r = grosor * clamp( 11. / lejos, .5, 1.25 ), px = lejos * inv[ 1 ][ 1 ] * 2. * cor.y;   // tamaño de un píxel a esa distancia
        vec3 dx1 = en( v + vec2( cor.x, 0. ) ) - p, dx2 = p - en( v - vec2( cor.x, 0. ) ), dy1 = en( v + vec2( 0., cor.y ) ) - p, dy2 = p - en( v - vec2( 0., cor.y ) );
        vec3 n = normalize( cross( abs( dx1.z ) < abs( dx2.z ) ? dx1 : dx2, abs( dy1.z ) < abs( dy2.z ) ? dy1 : dy2 ) );
        float s = 0., cerca = d0; vec2 o; vec3 q; float d, dd;
        ${PUNTOS.map(p => `o = ${p} * r; dd = texture2D( tProf, v + o * cor ).x; cerca = min( cerca, dd );
        if ( d0 >= 1. ) s += dd < 1. ? 1. : 0.; else if ( dd >= 1. ) s += 1.; else { q = en( v + o * cor ) - p; d = abs( dot( n, q ) ); s += smoothstep( .32, .62, d / ( px * r + .004 ) ); }`).join('\n        ')}
        float a = smoothstep( ${(N * .1).toFixed(1)}, ${(N * .42).toFixed(1)}, s );
        if ( a > 0. ) {   // la línea se va con la niebla, igual que las torres
          vec4 pv = inv * vec4( vec3( v, cerca ) * 2. - 1., 1. ); pv /= pv.w; float y = ( mundo * pv ).y, f = 1. - smoothstep( -21., -.8, y ); f = 1. - ( 1. - f ) * ( 1. - f * .35 );
          a *= 1. - max( f, smoothstep( niebla.x, niebla.y, - pv.z ) * .92 );
        }
        gl_FragColor = vec4( mix( c.rgb, tinta, a ), c.a );
      }` }));
  }
  /** La profundidad se guarda en una textura solo mientras hace falta */
  static profundidad(rts: THREE.WebGLRenderTarget[], si: boolean) { for (const r of rts) if (!!r.depthTexture !== si) { r.depthTexture?.dispose(); r.depthTexture = si ? new THREE.DepthTexture(r.width, r.height) : null; r.dispose(); } }
  poner(color: string) { this.u.tinta.value.set(color); }
  render(r: THREE.WebGLRenderer, sale: THREE.WebGLRenderTarget, entra: THREE.WebGLRenderTarget) {
    const u = this.u, f = this.escena.fog as THREE.Fog; u.tDiffuse.value = entra.texture; u.tProf.value = entra.depthTexture; u.inv.value.copy(this.cam.projectionMatrixInverse); u.mundo.value.copy(this.cam.matrixWorld); u.cor.value.set(1 / entra.width, 1 / entra.height); u.niebla.value.set(f.near > 900 ? f.near - 1000 : f.near, f.far); u.grosor.value = Math.max(1.05, Math.min(entra.width, entra.height * 1.3) * .0027);
    r.setRenderTarget(this.renderToScreen ? null : sale); this.q.render(r);
  }
  dispose() { this.q.dispose(); (this.q.material as THREE.Material).dispose(); }
}
