/* Efectos que salen de saber a qué distancia está cada cosa ya dibujada: sombra suave donde se tocan, pisos lustrados que
   reflejan lo que tienen encima, y el fondo lejano apenas fuera de foco. Cada uno se prende por separado.
   La sombra y el reflejo se calculan a media resolución, se suavizan para que no quede grano, y recién ahí se pegan */
import * as THREE from 'three';
import { FullScreenQuad, Pass } from 'three/examples/jsm/postprocessing/Pass.js';
import { RETOQUES } from '../../configuracion/graficos';
import type { Detalle } from '../../configuracion/niveles';
import { uBrillo } from '../materiales/brillo';
import { PANTALLA_ENTERA } from './pantalla';

/** en: el punto de la escena que se ve en un píxel. normalEn: hacia dónde mira la superficie ahí */
const POSICION = `
  uniform sampler2D tProf; uniform mat4 inv, pro; uniform vec2 cor;
  vec3 en( vec2 u, float d ){ vec4 p = inv * vec4( vec3( u, d ) * 2. - 1., 1. ); return p.xyz / p.w; }
  vec3 en( vec2 u ){ return en( u, texture2D( tProf, u ).x ); }
  vec3 normalEn( vec2 u, vec3 p ){
    vec3 a = en( u + vec2( cor.x, 0. ) ) - p, b = p - en( u - vec2( cor.x, 0. ) ), c = en( u + vec2( 0., cor.y ) ) - p, d = p - en( u - vec2( 0., cor.y ) );
    return normalize( cross( abs( a.z ) < abs( b.z ) ? a : b, abs( c.z ) < abs( d.z ) ? c : d ) );
  }
  // ruido que se reparte parejo en la pantalla: el suavizado lo borra
  float gris( vec2 p ){ return fract( 52.9829189 * fract( dot( p, vec2( .06711056, .00583715 ) ) ) ); }`;

/** De cada punto mira en cuatro rumbos cuánto cielo le tapan los vecinos */
const SOMBRA = `varying vec2 v; ${POSICION}
  const float R = 1.5;
  void main(){
    float d0 = texture2D( tProf, v ).x; if ( d0 >= 1. ) { gl_FragColor = vec4( 1., 400., 0., 1. ); return; }
    vec3 p = en( v, d0 ), n = normalEn( v, p ), V = normalize( - p ); float g = gris( gl_FragCoord.xy ), g2 = fract( g * 7.13 + .37 ), r = min( .22, .5 * R * pro[ 1 ][ 1 ] / - p.z ), ve = 0.;
    for ( int i = 0; i < 4; i ++ ) {
      float a = ( float( i ) + g ) * .785398; vec2 o = vec2( cos( a ), sin( a ) ); vec3 D = vec3( o, 0. ), S = normalize( cross( D, V ) ), T = D - dot( D, V ) * V, pn = n - S * dot( n, S );
      float l = length( pn ) + 1e-4, cn = clamp( dot( pn, V ) / l, -1., 1. ), an = sign( dot( T, pn ) ) * acos( cn ), hA = -1., hB = -1.;
      for ( int j = 0; j < 5; j ++ ) {
        float k = ( float( j ) + g2 ) / 5.; k = k * k * r + cor.y * 1.5; vec2 w = o * k; w.x *= pro[ 0 ][ 0 ] / pro[ 1 ][ 1 ];
        vec3 q = en( v + w ) - p; float m = length( q ); hA = max( hA, mix( -1., dot( q, V ) / m, clamp( 1.6 - m / R * 1.6, 0., 1. ) ) );
        q = en( v - w ) - p; m = length( q ); hB = max( hB, mix( -1., dot( q, V ) / m, clamp( 1.6 - m / R * 1.6, 0., 1. ) ) );
      }
      float h1 = an + clamp( acos( hA ) - an, -1.5708, 1.5708 ), h2 = an + clamp( - acos( hB ) - an, -1.5708, 1.5708 );
      ve += l * .25 * ( cn + 2. * h1 * sin( an ) - cos( 2. * h1 - an ) + cn + 2. * h2 * sin( an ) - cos( 2. * h2 - an ) );
    }
    gl_FragColor = vec4( clamp( ve * .25, 0., 1. ), - p.z, 0., 1. );
  }`;

/** Borronea la sombra sin pasarse de un objeto a otro que está a distinta distancia */
const SUAVIZAR_SOMBRA = `varying vec2 v; uniform sampler2D tSom; uniform vec2 eje;
  void main(){ vec4 c = texture2D( tSom, v ); float s = c.x, t = 1.; for ( int i = 1; i <= 4; i ++ ) for ( int k = -1; k <= 1; k += 2 ) { vec2 q = texture2D( tSom, v + eje * float( i * k ) ).xy; float w = exp( - float( i * i ) * .09 ) * exp( - abs( q.y - c.y ) * 5. / ( .4 + c.y * .06 ) ); s += q.x * w; t += w; } gl_FragColor = vec4( s / t, c.y, 0., 1. ); }`;

/** Reflejo del piso: sigue el rebote de la mirada hasta que choca con algo ya dibujado. Alfa = cuánto se ve; negativo = acá no hay piso */
const REFLEJO = `varying vec2 v; uniform sampler2D tDiffuse; uniform vec3 arriba, uBrillo; ${POSICION}
  void main(){
    gl_FragColor = vec4( 0., 0., 0., -1. ); float d0 = texture2D( tProf, v ).x; if ( d0 >= 1. ) return; vec3 p = en( v, d0 ), n = normalEn( v, p ); float lejos = - p.z, up = dot( n, arriba ); if ( lejos > 34. || up < .94 ) return; gl_FragColor.a = 0.;
    vec3 V = normalize( p ), r = reflect( V, normalize( mix( n, arriba, .8 ) ) ), q; float fr = pow( 1. - clamp( dot( - V, n ), 0., 1. ), 2.2 ), paso = .16, x = paso * ( .3 + gris( gl_FragCoord.xy ) ), ya = 0.; vec2 u = v;
    for ( int i = 0; i < 26; i ++ ) {
      q = p + r * x; vec4 w = pro * vec4( q, 1. ); u = w.xy / w.w * .5 + .5; if ( w.w <= 0. || u.x < 0. || u.x > 1. || u.y < 0. || u.y > 1. ) break;
      float dz = en( u ).z - q.z; if ( dz > 0. && dz < paso * 2.2 + .1 && dot( en( u ) - p, arriba ) > .05 ) { ya = 1.; break; } paso *= 1.075; x += paso;   // lo pegado al piso (placas, aros) no se refleja
    }
    if ( ya < .5 ) return;
    float a = x - paso, b = x; for ( int i = 0; i < 5; i ++ ) { float m = ( a + b ) * .5; q = p + r * m; vec4 w = pro * vec4( q, 1. ); u = w.xy / w.w * .5 + .5; if ( en( u ).z > q.z ) b = m; else a = m; }
    vec2 bo = smoothstep( vec2( 0. ), vec2( .08 ), u ) * smoothstep( vec2( 0. ), vec2( .08 ), 1. - u );
    float k = uBrillo.y * ( .07 + .5 * fr ) * bo.x * bo.y * ( 1. - smoothstep( 1.6, 5.5, b ) ) * ( 1. - smoothstep( 20., 34., lejos ) ); gl_FragColor = vec4( min( texture2D( tDiffuse, u ).rgb, vec3( 2.5 ) ) * k, k );
  }`;

/** Borronea el reflejo, sin contar lo que no es piso */
const SUAVIZAR_REFLEJO = `varying vec2 v; uniform sampler2D tEsp; uniform vec2 eje;
  void main(){ vec4 s = vec4( 0. ); float t = 0.; for ( int i = -4; i <= 4; i ++ ) { vec4 q = texture2D( tEsp, v + eje * float( i ) ); float w = q.a < 0. ? 0. : exp( - float( i * i ) * .16 ); s += q * w; t += w; } gl_FragColor = t > .01 ? s / t : vec4( 0., 0., 0., -1. ); }`;

/** Pega la sombra y el reflejo sobre el cuadro, y saca de foco lo lejano */
const JUNTAR = `varying vec2 v; uniform sampler2D tDiffuse, tSom, tEsp; uniform mat4 mundo; uniform float contacto; uniform bool reflejos; uniform vec3 arriba; uniform vec2 foco, medio; ${POSICION}
  void main(){
    vec4 c = texture2D( tDiffuse, v ); float d0 = texture2D( tProf, v ).x; gl_FragColor = c; if ( d0 >= 1. ) return;
    vec3 p = en( v, d0 ); float lejos = - p.z;
    // la sombra viene a media resolución: de los cuatro vecinos se queda con los que están a la misma distancia
    float s = 1.; if ( contacto > 0. ) { s = 0.; float t = 1e-4; for ( int i = 0; i < 4; i ++ ) { vec2 q = texture2D( tSom, v + ( vec2( i & 1, i >> 1 ) - .5 ) * medio ).xy; float w = exp( - abs( q.y - lejos ) * 6. / ( .3 + lejos * .05 ) ) + 1e-3; s += q.x * w; t += w; } s /= t; }
    float niebla = 1. - smoothstep( -16., -1., ( mundo * vec4( p, 1. ) ).y ), le = smoothstep( foco.x, foco.y, lejos );
    // fondo fuera de foco: solo junta con lo que también está lejos, para que nada cercano se derrame
    if ( le > .02 ) { vec3 m = c.rgb; float k = 1.; for ( int i = 0; i < 12; i ++ ) { float f = float( i ), r = sqrt( ( f + .5 ) / 12. ), a = f * 2.399963; vec2 u = v + vec2( cos( a ), sin( a ) ) * r * le * 3.4 * cor * max( 1., .0011 / cor.y ); float w = step( lejos * .7, - en( u ).z ); m += min( texture2D( tDiffuse, u ).rgb, vec3( 3. ) ) * w; k += w; } c.rgb = m / k; }
    s = mix( s, 1., max( niebla, le * .8 ) ); vec3 al = clamp( c.rgb * 1.1, 0., .85 );   // lo claro devuelve luz: ahí la sombra toma el color de la superficie y no ensucia
    vec3 A = 2.0404 * al - .3324, B = -4.7951 * al + .6417, C = 2.7552 * al + .6903; c.rgb *= mix( vec3( 1. ), max( vec3( s ), ( ( s * A + B ) * s + C ) * s ), contacto );
    // piso lustrado: el reflejo ya viene suavizado, y solo se pega donde de verdad hay piso
    if ( reflejos && lejos < 34. ) { float m = smoothstep( .94, .985, dot( normalEn( v, p ), arriba ) ); vec4 e = texture2D( tEsp, v ); if ( e.a > 0. ) c.rgb = mix( c.rgb, c.rgb * ( 1. - e.a ) + e.rgb, m ); }
    gl_FragColor = c;
  }`;

export class Profundidad extends Pass {
  /* a media resolución: uno se pinta mirando al otro */
  private sombraA = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
  private sombraB = this.sombraA.clone();
  private reflejoA = this.sombraA.clone();
  private reflejoB = this.sombraA.clone();
  /** lo que se le pasa a los shaders */
  private datos = {
    tDiffuse: { value: null as THREE.Texture | null },
    tProf: { value: null as THREE.Texture | null },
    tSom: { value: null as THREE.Texture | null },
    tEsp: { value: null as THREE.Texture | null },
    inv: { value: new THREE.Matrix4() },
    pro: { value: new THREE.Matrix4() },
    mundo: { value: new THREE.Matrix4() },
    arriba: { value: new THREE.Vector3() },
    /** tamaño de un píxel, a resolución completa y a media */
    cor: { value: new THREE.Vector2() },
    medio: { value: new THREE.Vector2() },
    /** hacia dónde borronea */
    eje: { value: new THREE.Vector2() },
    foco: { value: new THREE.Vector2(60, 160) },
    /** cuánto se nota la sombra, y si hay reflejos */
    contacto: { value: 0 },
    reflejos: { value: false },
    uBrillo
  };
  private sombra = this.material(SOMBRA);
  private suavizarSombra = this.material(SUAVIZAR_SOMBRA);
  private reflejo = this.material(REFLEJO);
  private suavizarReflejo = this.material(SUAVIZAR_REFLEJO);
  private juntar = this.material(JUNTAR);
  private pantalla = new FullScreenQuad(this.sombra);
  private desenfoca = false;

  constructor(private camara: THREE.PerspectiveCamera) {
    super();
    this.enabled = false;
  }

  private material(fragmentShader: string) {
    return new THREE.ShaderMaterial({
      uniforms: this.datos,
      depthTest: false,
      depthWrite: false,
      vertexShader: PANTALLA_ENTERA,
      fragmentShader
    });
  }

  private get cuadros() {
    return [this.sombraA, this.sombraB, this.reflejoA, this.reflejoB];
  }

  setSize(ancho: number, alto: number) {
    const medioAncho = Math.max(1, Math.ceil(ancho / 2));
    const medioAlto = Math.max(1, Math.ceil(alto / 2));
    for (const cuadro of this.cuadros) {
      cuadro.setSize(medioAncho, medioAlto);
    }

    this.datos.cor.value.set(1 / ancho, 1 / alto);
    this.datos.medio.value.set(1 / medioAncho, 1 / medioAlto);
  }

  /** null: nada */
  prender(detalle: Detalle | null) {
    const { contacto = false, reflejos = false, desenfoque = false } = detalle ?? {};
    this.datos.contacto.value = contacto ? RETOQUES.contacto : 0;
    this.datos.reflejos.value = reflejos;
    this.desenfoca = desenfoque;
    this.enabled = contacto || reflejos || desenfoque;
  }

  /** Desde qué distancia el fondo se va de foco */
  enfocar(cerca: number, lejos: number) {
    if (this.desenfoca) {
      this.datos.foco.value.set(cerca, lejos);
    } else {
      this.datos.foco.value.set(900, 2000);
    }
  }

  render(renderer: THREE.WebGLRenderer, sale: THREE.WebGLRenderTarget, entra: THREE.WebGLRenderTarget) {
    const { datos, camara } = this;
    const pintar = (material: THREE.ShaderMaterial, destino: THREE.WebGLRenderTarget | null) => {
      this.pantalla.material = material;
      renderer.setRenderTarget(destino);
      this.pantalla.render(renderer);
    };

    datos.tDiffuse.value = entra.texture;
    datos.tProf.value = entra.depthTexture;
    datos.inv.value.copy(camara.projectionMatrixInverse);
    datos.pro.value.copy(camara.projectionMatrix);
    datos.mundo.value.copy(camara.matrixWorld);
    datos.arriba.value.set(0, 1, 0).transformDirection(camara.matrixWorldInverse);

    if (datos.contacto.value) {
      this.pintarSuave(pintar, datos.tSom, [this.sombra, this.suavizarSombra], [this.sombraA, this.sombraB]);
    }

    if (datos.reflejos.value) {
      this.pintarSuave(
        pintar,
        datos.tEsp,
        [this.reflejo, this.suavizarReflejo],
        [this.reflejoA, this.reflejoB]
      );
    }

    pintar(this.juntar, this.renderToScreen ? null : sale);
    datos.tSom.value = datos.tEsp.value = null;
  }

  /** Pinta algo a media resolución y lo borronea, primero a lo ancho y después a lo alto. Queda en `donde` */
  private pintarSuave(
    pintar: (material: THREE.ShaderMaterial, destino: THREE.WebGLRenderTarget) => void,
    donde: { value: THREE.Texture | null },
    [dibujo, borroneo]: THREE.ShaderMaterial[],
    [uno, otro]: THREE.WebGLRenderTarget[]
  ) {
    const { eje, medio } = this.datos;
    pintar(dibujo, uno);
    donde.value = uno.texture;
    eje.value.set(medio.value.x, 0);
    pintar(borroneo, otro);
    donde.value = otro.texture;
    eje.value.set(0, medio.value.y);
    pintar(borroneo, uno);
    donde.value = uno.texture;
  }

  dispose() {
    const materiales = [this.sombra, this.suavizarSombra, this.reflejo, this.suavizarReflejo, this.juntar];
    for (const cosa of [...this.cuadros, ...materiales, this.pantalla]) {
      cosa.dispose();
    }
  }
}
