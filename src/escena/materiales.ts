import * as THREE from 'three';
import { M } from '../configuracion/medidas';

/** Datos compartidos por los materiales de la cancha: hoyo activo, reloj, y cuánto moco y hielo hay */
export const U = {
  uT: { value: 0 },
  uHoyo: { value: 0 },
  uMoco: { value: 0 },
  uHielo: { value: 0 },
  /** 1 en el menú: texturas marcadas. 0 jugando */ uPleno: { value: 0 }
};
/* Niebla: además de la distancia, cuenta la altura. Las torres nacen del vacío y se desvanecen hacia abajo. */
const C = THREE.ShaderChunk as unknown as Record<string, string>;
C.fog_pars_vertex = `#ifdef USE_FOG
  varying float vFogDepth; varying float vFogY;
#endif`;
C.fog_vertex = `#ifdef USE_FOG
  vFogDepth = - mvPosition.z; vFogY = dot( viewMatrix[ 1 ].xyz, mvPosition.xyz ) + cameraPosition.y;
#endif`;
C.fog_pars_fragment = `#ifdef USE_FOG
  uniform vec3 fogColor; uniform float fogNear; uniform float fogFar; varying float vFogDepth; varying float vFogY;
  #define DIBUJO ( fogNear > 900. && fogNear < 1900. )
  #define AERO ( fogNear > 1900. )
#endif`;
C.fog_fragment = `#ifdef USE_FOG
  float fogAlto = 1. - smoothstep( -21., -.8, vFogY ); fogAlto = AERO ? 0. : 1. - ( 1. - fogAlto ) * ( 1. - fogAlto * .35 );   // en la bahía las torres terminan en el mar, no en el vacío
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, max( fogAlto, smoothstep( DIBUJO ? fogNear - 1000. : AERO ? fogNear - 2000. : fogNear, fogFar, vFogDepth ) * ( AERO ? .8 : .92 ) ) );
#endif`;
/* Dibujito: en las canchas con tinta la luz se aplana en tres tonos. La señal viaja en la niebla, que es lo único que
   three ya le pasa a todos los materiales: fogNear lleva 1000 de más. */
export const SENAL = 1000;
export const SENAL_AERO = 2000;
/** Colores del cielo del momento: los comparte el mar de la bahía. e: noche, y ahí auroras */
export const CIELO = { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, e: { value: 0 } };
C.opaque_fragment =
  `#if defined( USE_FOG ) && defined( STANDARD )
  if ( DIBUJO ) {
    vec3 luzT = totalDiffuse / max( vec3( .02 ), diffuseColor.rgb ); float luz = dot( luzT, vec3( .3333 ) ), an = fwidth( luz ) * .7 + .006;
    vec3 tono = mix( mix( vec3( .68, .65, .8 ), vec3( .85, .83, .91 ), smoothstep( .4 - an, .4 + an, luz ) ), vec3( 1. ), smoothstep( .72 - an, .72 + an, luz ) );
    float bri = dot( reflectedLight.directSpecular, vec3( .3333 ) );
    outgoingLight = diffuseColor.rgb * tono + totalEmissiveRadiance * .25 + vec3( .9 ) * smoothstep( .5, .56, bri ) * step( roughnessFactor, .33 );
  }
#endif
` + C.opaque_fragment;
export const RUIDO = `
  float h1( vec3 p ){ p = fract( p * vec3( .1031, .11369, .13787 ) ); p += dot( p, p.yzx + 19.19 ); return fract( ( p.x + p.y ) * p.z ); }
  float h2( vec2 p ){ return h1( vec3( p, 7.3 ) ); }
  float ruido( vec2 p ){ vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( h2( i ), h2( i + vec2( 1, 0 ) ), f.x ), mix( h2( i + vec2( 0, 1 ) ), h2( i + vec2( 1, 1 ) ), f.x ), f.y ); }`;
type Tipo = 'pared' | 'piso';
/** Material PBR con textura de bloques calculada en el shader, más moco (paredes) o hielo y agujero (piso) */
export function matCancha(tipo: Tipo, op: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, ...op });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute vec4 aux; varying vec4 vAux; varying vec3 vPos;'
      )
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPos = position; vAux = aux;');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
      uniform float uT, uHoyo, uMoco, uHielo, uPleno; varying vec4 vAux; varying vec3 vPos; float kEf = 0.; ${RUIDO}`
      )
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\n' +
          (tipo === 'pared'
            ? `
        vec3 q = vPos * 1.02 + .013; float a1 = h1( floor( q ) ), a2 = h1( floor( q * .5 ) + 31. );
        if ( ! DIBUJO ) diffuseColor.rgb *= 1. + ( ( a1 - .5 ) * .1 + step( .84, a2 ) * .1 - step( a2, .1 ) * .08 ) * mix( .42, 1., uPleno );
        if ( uMoco > .001 && vAux.w > .5 && vAux.w < 2.5 && abs( vAux.x - uHoyo ) < .5 ) {
          float u = vAux.y, n = ruido( vec2( u * 1.7, 3. ) ), g = ruido( vec2( u * 5.2, 9. ) );
          float baja = ( .1 + .42 * n * n + .12 * g + .05 * sin( uT * 1.1 + u * 1.9 ) ) * uMoco * 1.25;
          kEf = vAux.w > 1.5 ? smoothstep( .1, .5, uMoco ) : smoothstep( -.025, .02, vAux.z - ( .5 - baja ) );
          float bur = smoothstep( .72, .9, ruido( vec2( u * 3.1, vAux.z * 4. + uT * .35 ) ) );
          diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( .13, .62, .02 ), vec3( .5, 1., .1 ), .35 + .4 * n + .4 * bur ), kEf );
        }`
            : `
        if ( distance( vPos.xz, vAux.yz ) < ${M.RH.toFixed(3)} && abs( vPos.y - vAux.w ) < .6 ) discard;
        vec2 q = vPos.xz * 4. + .007; float a1 = h2( floor( q ) ), a2 = h2( floor( q * .25 ) + 13. ); vec2 f = abs( fract( q ) - .5 ), f4 = abs( fract( q * .25 ) - .5 );
        float w = fwidth( q.x ) + fwidth( q.y ), cerca = 1. - smoothstep( .15, .6, w );
        if ( DIBUJO ) diffuseColor.rgb *= 1. + ( mod( floor( q.x * .25 ) + floor( q.y * .25 ), 2. ) - .5 ) * .035 * ( 1. - smoothstep( 1., 3., w ) );   // dibujito: color plano, con un damero que apenas se nota para leer la distancia. Sin líneas
        else diffuseColor.rgb *= 1. + ( ( ( a1 - .5 ) * .09 - smoothstep( .44, .5, max( f.x, f.y ) ) * .07 ) * cerca - smoothstep( .485, .5, max( f4.x, f4.y ) ) * .05 ) * mix( .3, 1., uPleno ) + ( a2 - .5 ) * .05;
        float yelo = vIh > 900. ? 1. : abs( vIh - uHoyo ) < .5 ? uHielo : 0.; if ( yelo > .001 ) {
          vec2 p = vPos.xz * .9, ip = floor( p ), fp = fract( p ); float d1 = 9., d2 = 9.; for ( int j = -1; j <= 1; j ++ ) for ( int i = -1; i <= 1; i ++ ) { vec2 o = vec2( i, j ), r = o + vec2( h2( ip + o ), h2( ip + o + 57. ) ) - fp; float d = dot( r, r ); if ( d < d1 ) { d2 = d1; d1 = d; } else d2 = min( d2, d ); }
          float grieta = 1. - smoothstep( .0, .05, sqrt( d2 ) - sqrt( d1 ) ), frente = smoothstep( 0., .2, yelo * 1.3 - ruido( vPos.xz * .5 ) ); kEf = frente;
          diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( .07, .3, .52 ), vec3( .24, .52, .7 ), ruido( vPos.xz * 1.4 ) * .6 + grieta * .6 ), kEf * .88 );
        }`)
      )
      .replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\nroughnessFactor = mix( roughnessFactor, ' +
          (tipo === 'pared' ? '.24' : '.4') +
          ', kEf );'
      )
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n' +
          (tipo === 'pared'
            ? 'totalEmissiveRadiance += diffuseColor.rgb * kEf * .12;'
            : 'if ( kEf > 0. ) { vec2 g = floor( vPos.xz * 9. ); totalEmissiveRadiance += vec3( .7, .95, 1. ) * step( .985, h2( g ) ) * pow( .5 + .5 * sin( uT * 2.4 + h2( g + 3. ) * 40. ), 12. ) * .45 * kEf; }')
      );
    if (tipo === 'piso') {
      s.vertexShader = s.vertexShader
        .replace('varying vec3 vPos;', 'varying vec3 vPos; attribute float ih; varying float vIh;')
        .replace('vPos = position;', 'vPos = position; vIh = ih;');
      s.fragmentShader = s.fragmentShader.replace(
        'varying vec3 vPos;',
        'varying vec3 vPos; varying float vIh;'
      );
    }
  };

  m.customProgramCacheKey = () => 'cancha-' + tipo;
  return m;
}
/** Normales de una pelota de golf: hoyuelos repartidos con la espiral de Fibonacci */
let hoyuelos: THREE.DataTexture | null = null;
export function normalesGolf(): THREE.DataTexture {
  if (hoyuelos) {
    return hoyuelos;
  }

  const W = 512;
  const H = 256;
  const N = 330;
  const R = 0.098;
  const d = new Uint8Array(W * H * 4);
  const P: number[][] = [];
  const fil: number[][] = Array.from({ length: 24 }, () => []);
  for (let i = 0; i < N; i++) {
    const y = 1 - (2 * (i + 0.5)) / N;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.399963;
    P.push([Math.cos(a) * r, y, Math.sin(a) * r]);
    const f = Math.min(23, ((Math.acos(y) / Math.PI) * 24) | 0);
    for (const k of [f - 1, f, f + 1]) {
      fil[k]?.push(i);
    }
  }

  for (let j = 0; j < H; j++) {
    const te = (1 - (j + 0.5) / H) * Math.PI;
    const st = Math.sin(te);
    const y = Math.cos(te);
    const f = fil[Math.min(23, ((te / Math.PI) * 24) | 0)];
    for (let i = 0; i < W; i++) {
      const ph = ((i + 0.5) / W) * Math.PI * 2;
      const x = -Math.cos(ph) * st;
      const z = Math.sin(ph) * st;
      let m = 9;
      let b = -1;
      for (const k of f) {
        const q = P[k];
        const e = (q[0] - x) ** 2 + (q[1] - y) ** 2 + (q[2] - z) ** 2;
        if (e < m) {
          m = e;
          b = k;
        }
      }

      const r = Math.sqrt(m) / R;
      let nx = 0;
      let ny = 0;
      if (r < 1 && b >= 0) {
        const q = P[b];
        const s = Math.sin(Math.min(1, r) * Math.PI) * 0.62;
        const dx = q[0] - x;
        const dy = q[1] - y;
        const dz = q[2] - z;
        const l = Math.sqrt(m) || 1;
        const tx = Math.sin(ph);
        const tz = Math.cos(ph);
        const bx = Math.cos(ph) * y;
        const by = st;
        const bz = -Math.sin(ph) * y;
        nx = ((dx * tx + dz * tz) / l) * s;
        ny = ((dx * bx + dy * by + dz * bz) / l) * s;
      }

      const o = (j * W + i) * 4;
      const l = 1 / Math.hypot(nx, ny, 1);
      d[o] = (nx * l * 0.5 + 0.5) * 255;
      d[o + 1] = (ny * l * 0.5 + 0.5) * 255;
      d[o + 2] = (l * 0.5 + 0.5) * 255;
      d[o + 3] = 255;
    }
  }

  hoyuelos = new THREE.DataTexture(d, W, H);
  hoyuelos.wrapS = THREE.RepeatWrapping;
  hoyuelos.magFilter = THREE.LinearFilter;
  hoyuelos.minFilter = THREE.LinearMipmapLinearFilter;
  hoyuelos.generateMipmaps = true;
  hoyuelos.anisotropy = 4;
  hoyuelos.needsUpdate = true;
  return hoyuelos;
}
