import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { M } from '../configuracion/medidas';
import { NIVEL_MAR } from './aero';
import { RUIDO, U } from './materiales';
import { cil, fundir, TAU, type Pieza } from './util';

/* Mecanismos de la Bahía Burbuja. Miden exactamente lo mismo que los de siempre: solo cambia de qué están hechos. */

const torno = (l: number[][], n = 44) =>
  new THREE.LatheGeometry(
    l.map(([x, y]) => new THREE.Vector2(x, y)),
    n
  );
const claro = (c: string, k: number) => new THREE.Color(c).lerp(new THREE.Color('#ffffff'), k);
/** Botón de gel: aro cromado y una gota gorda de color, con su reflejo blanco arriba */
export const gBumperGel = (a: string): THREE.BufferGeometry => {
  const R = M.R_BUMPER;
  const H = M.ALTO_BUMPER;
  return fundir(
    [
      {
        g: torno([
          [R * 1.08, 0],
          [R * 1.08, 0.03],
          [R * 1.04, 0.06],
          [R * 0.98, 0.075],
          [R * 0.9, 0.07]
        ]),
        c: '#e8f3fa'
      },
      {
        g: torno([
          [R * 0.9, 0.05],
          [R * 0.985, H * 0.3],
          [R, H * 0.48],
          [R * 0.97, H * 0.68],
          [R * 0.86, H * 0.87],
          [R * 0.66, H * 0.97],
          [R * 0.4, H],
          [0.001, H * 1.005]
        ]),
        c: a
      },
      {
        g: new THREE.TorusGeometry(R * 0.5, 0.012, 6, 40),
        c: claro(a, 0.75),
        p: [0, H * 0.985, 0],
        r: [Math.PI / 2, 0, 0]
      }
    ],
    true
  );
};
/** Saltador: placa de vidrio con un resorte de ondas, como el ícono de un botón */
export const gSaltadorGel = (a: string): THREE.BufferGeometry =>
  fundir(
    [
      { g: new RoundedBoxGeometry(1.6, 0.08, 1.6, 4, 0.04), c: '#eef7fc', p: [0, 0.04, 0] },
      { g: new RoundedBoxGeometry(1.42, 0.09, 1.42, 4, 0.045), c: a, p: [0, 0.085, 0] },
      ...[0.52, 0.35, 0.17].map((r, i): Pieza => ({
        g: new THREE.TorusGeometry(r, 0.035, 8, 40),
        c: i % 2 ? claro(a, 0.55) : '#ffffff',
        p: [0, 0.135, 0],
        r: [Math.PI / 2, 0, 0]
      }))
    ],
    true
  );
/** Hélice de molino: tres palas finas y blancas con la punta de color */
export const gHelice = (a: string): THREE.BufferGeometry => {
  const l: Pieza[] = [{ g: new THREE.SphereGeometry(0.19, 18, 14), c: '#ffffff', s: [1.25, 1, 1] }];
  for (let i = 0; i < 3; i++) {
    const f = (i * TAU) / 3;
    const p = (r: number): [number, number, number] => [0, Math.sin(f) * r, Math.cos(f) * r];
    l.push(
      {
        g: new THREE.SphereGeometry(0.5, 16, 12),
        c: '#ffffff',
        p: p(0.52),
        r: [-f, 0, 0.34],
        s: [0.07, 0.3, 0.98]
      },
      { g: new THREE.SphereGeometry(0.5, 14, 10), c: a, p: p(0.93), r: [-f, 0, 0.34], s: [0.072, 0.2, 0.2] }
    );
  }

  return fundir(l, true);
};
/** Aro de vidrio y mástil que baja hasta el mar */
export const gAroViento = (y: number): THREE.BufferGeometry =>
  fundir(
    [
      { g: new THREE.TorusGeometry(1.13, 0.075, 12, 52), c: '#ffffff', r: [0, Math.PI / 2, 0] },
      {
        g: new THREE.TorusGeometry(1.13, 0.03, 8, 52),
        c: '#7fd9f7',
        p: [0.075, 0, 0],
        r: [0, Math.PI / 2, 0]
      },
      { g: cil(0.03, 0.03, 2.2, 8), c: '#e6f4fb', p: [-0.16, 0, 0] },
      { g: cil(0.03, 0.03, 2.2, 8), c: '#e6f4fb', p: [-0.16, 0, 0], r: [Math.PI / 2, 0, 0] },
      { g: new THREE.SphereGeometry(0.13, 14, 10), c: '#ffffff', p: [-0.16, 0, 0] },
      { g: cil(0.12, 0.26, y, 20), c: '#ffffff', p: [-0.04, -1.1 - y / 2, 0] },
      {
        g: new THREE.TorusGeometry(0.14, 0.03, 8, 24),
        c: '#8be32a',
        p: [-0.04, -1.35, 0],
        r: [Math.PI / 2, 0, 0]
      }
    ],
    true
  );
export const alturaMastil = (y: number) => y + 1.15 - 1.1 - NIVEL_MAR + 1;
/** Aspa: barra de vidrio con franjas de color adentro. Se calculan en el shader para que no se deformen al estirarla */
export function matBarra(a: string, b: string, tipo: 'aspa' | 'movil'): THREE.MeshPhysicalMaterial {
  const m = new THREE.MeshPhysicalMaterial({
    roughness: 0.06,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    envMapIntensity: 1.5
  });
  m.onBeforeCompile = s => {
    s.uniforms.ca = { value: new THREE.Color(a) };
    s.uniforms.cb = { value: new THREE.Color(b) };
    s.uniforms.uT = U.uT;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vL, vE;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>\nvL = position; vE = vec3( 1. );\n#ifdef USE_INSTANCING\n vE = vec3( length( instanceMatrix[ 0 ].xyz ), length( instanceMatrix[ 1 ].xyz ), length( instanceMatrix[ 2 ].xyz ) );\n#endif`
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform vec3 ca, cb; uniform float uT; varying vec3 vL, vE; vec3 kLuz = vec3( 0. );'
      )
      .replace(
        '#include <color_fragment>',
        '#include <color_fragment>\n' +
          (tipo === 'aspa'
            ? `
      { float x = vL.x * vE.x, f = abs( fract( x * 1.15 ) - .5 ), w = fwidth( x ) * 1.15 + .004; diffuseColor.rgb = mix( cb, ca, smoothstep( .25 - w, .25 + w, f ) ); kLuz = diffuseColor.rgb * .22; }`
            : `
      { // barra de ecualizador: cuadraditos de luz que siguen la música
        vec3 q = vL * vE; float larga = step( vE.x, vE.z ), u = mix( q.x, q.z, larga ), L = mix( vE.x, vE.z, larga ), n = floor( L / .42 ), k = floor( ( .5 - u / L ) * n ), f = abs( fract( ( .5 - u / L ) * n ) - .5 ), A = mix( vE.z, vE.x, larga ), v = abs( mix( q.z, q.x, larga ) / A );
        float t = clamp( k / max( 1., n - 1. ), 0., 1. ), adentro = smoothstep( .4, .34, f ) * smoothstep( .4, .36, v ) * smoothstep( .3, .5, vL.y );
        vec3 luz = mix( mix( vec3( .25, .95, .15 ), vec3( 1., .82, .1 ), smoothstep( .45, .7, 1. - t ) ), vec3( 1., .36, .1 ), smoothstep( .75, .95, 1. - t ) );
        diffuseColor.rgb = mix( ca, luz, adentro ); kLuz = mix( ca * .16, luz * .55, adentro ); }`)
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>\n{ float f = 1. - max( dot( normal, normalize( vViewPosition ) ), 0. ); totalEmissiveRadiance += kLuz + vec3( .7, .95, 1. ) * pow( f, 3. ) * .3; }`
      );
  };

  m.customProgramCacheKey = () => 'barra-' + tipo;
  return m;
}
/** Portal: remolino de agua con espuma en espiral */
export const VORTICE = `vec2 p = vUv * 2. - 1.; float r = length(p), a = atan(p.y, p.x), w = uT * .9; float n = ruido(vec2(a * 1.6 + r * 3. - w, r * 6. + w * 1.5)); float s = .5 + .5 * sin(a * 3. - log(r + .06) * 5. - w * 3.6 + n * 1.6);
  vec3 c = mix(vC * .5, vC * 1.1 + .06, smoothstep(.1, 1., r)); c = mix(c, vec3(.92, 1., 1.), pow(s, 5.) * smoothstep(.12, .5, r) * .8); c = mix(c, vC * .12, smoothstep(.34, .0, r)); c += vec3(.8) * smoothstep(.9, 1., r) * .5; gl_FragColor = vec4(c, 1.);`;
/** Y la columna de agua que sube, con gotas */
export const CHORRO = `float y = vUv.y, x = vUv.x * 9.; vec2 q = vec2(x, y * 3.4 - uT * .8), c = floor(q), d = fract(q) - .5 - (vec2(h2(c), h2(c + 4.)) - .5) * .5; float r = .1 + .16 * h2(c + 8.), l = length(d * vec2(1., 1.25)) / r, g = step(.45, h2(c + 2.)) * smoothstep(1., .82, l); float luz = smoothstep(.5, .2, length(d / r - vec2(-.3, .35)));
  float vel = pow(1. - y, 2.2) * (.34 + .2 * sin(vUv.x * 37.7 + y * 6. - uT * 2.4)); gl_FragColor = vec4(mix(vC * 1.15 + .1, vec3(1.), g * .45 + luz * g), clamp(vel + g * (1. - y) * .62, 0., .9));`;
/** Aro de vidrio con gotas alrededor */
export const gAroPortal = (): THREE.BufferGeometry =>
  fundir(
    [
      {
        g: new THREE.TorusGeometry(0.73, 0.085, 14, 52),
        c: '#ffffff',
        r: [Math.PI / 2, 0, 0],
        p: [0, 0.045, 0]
      },
      ...[0, 1, 2, 3, 4, 5, 6].map((i): Pieza => {
        const a = (i * TAU) / 7;
        const r = 0.07 + (i % 3) * 0.035;
        return {
          g: new THREE.SphereGeometry(r, 14, 10),
          c: '#ffffff',
          p: [Math.cos(a) * 0.9, r * 0.5, Math.sin(a) * 0.9],
          s: [1, 0.7, 1]
        };
      })
    ],
    true
  );
/** Caja de poderes: un "?" de gel adentro de un cubo de vidrio */
export function gSignoGel(col: string): THREE.BufferGeometry {
  const l: THREE.Vector3[] = [];
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI * (0.95 - (i / 12) * 1.32);
    l.push(new THREE.Vector3(Math.cos(a) * 0.15, 0.1 + Math.sin(a) * 0.15, 0));
  }

  l.push(new THREE.Vector3(0.014, -0.075, 0), new THREE.Vector3(0, -0.135, 0));
  const punta: [number, number, number] = [l[0].x, l[0].y, 0];
  return fundir(
    [
      { g: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l), 34, 0.058, 14), c: col },
      { g: new THREE.SphereGeometry(0.058, 14, 12), c: col, p: punta },
      { g: new THREE.SphereGeometry(0.058, 14, 12), c: col, p: [0, -0.135, 0] },
      { g: new THREE.SphereGeometry(0.07, 16, 12), c: col, p: [0, -0.25, 0] }
    ],
    true
  );
}
export const gCubo = () => new RoundedBoxGeometry(0.72, 0.72, 0.72, 6, 0.13);
/** Vidrio del cubo: transparente de frente, celeste y brillante en los cantos, con el reflejo de una ventana en cada cara */
export const matCubo = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uT: U.uT },
    vertexShader:
      'varying vec3 vN, vV, vP; void main(){ mat4 m = modelMatrix * instanceMatrix; vP = position; vec4 w = m * vec4( position, 1. ); vN = normalize( mat3( m ) * normal ); vV = cameraPosition - w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 vN, vV, vP; ${RUIDO} void main(){ vec3 N = normalize( vN ), V = normalize( vV ), a = abs( vP ) / .36; float f = 1. - max( dot( N, V ), 0. ), m1 = max( a.x, max( a.y, a.z ) ), m2 = a.x + a.y + a.z - m1 - min( a.x, min( a.y, a.z ) ), canto = smoothstep( .62, .98, m2 );
    vec2 q = a.x >= m1 ? vP.zy : a.y >= m1 ? vP.xz : vP.xy; float brillo = smoothstep( .004, .02, q.y / .36 - .12 - .5 * ( q.x / .36 ) * ( q.x / .36 ) * .5 ) * smoothstep( .86, .8, max( abs( q.x ), abs( q.y ) ) / .36 ); vec3 R = reflect( -V, N ); float sol = pow( max( dot( R, normalize( vec3( -.42, .92, .34 ) ) ), 0. ), 60. );
    vec3 c = mix( vec3( .55, .9, 1. ), vec3( 1. ), canto * .6 + brillo * .7 ); gl_FragColor = vec4( c + sol * 2., clamp( .16 + canto * .5 + pow( f, 2. ) * .4 + brillo * .16 + sol, 0., .95 ) ); }`
  });
/** Bandera de botón brillante con su número */
export function banderas(col: string, l: number[], filas: number): THREE.CanvasTexture {
  const A = Math.min(192, Math.floor(4096 / filas));
  const c = document.createElement('canvas');
  c.width = 1536;
  c.height = A * filas;
  const x = c.getContext('2d')!;
  const k = new THREE.Color(col);
  const t = (f: number, w: number) =>
    '#' +
    k
      .clone()
      .lerp(new THREE.Color(w > 0 ? '#ffffff' : '#00264a'), f)
      .getHexString();
  for (let i = 0; i < l.length; i++) {
    const X = (i % 6) * 256;
    x.setTransform(1, 0, 0, A / 192, X, ((i / 6) | 0) * A);
    let g = x.createLinearGradient(0, 0, 0, 192);
    g.addColorStop(0, t(0.35, 1));
    g.addColorStop(0.5, t(0, 1));
    g.addColorStop(0.52, t(0.16, -1));
    g.addColorStop(1, t(0.3, 1));
    x.fillStyle = g;
    x.fillRect(0, 0, 256, 192);
    g = x.createLinearGradient(0, 0, 0, 96);
    g.addColorStop(0, 'rgba(255,255,255,.75)');
    g.addColorStop(1, 'rgba(255,255,255,.12)');
    x.fillStyle = g;
    x.beginPath();
    x.ellipse(128, 0, 210, 92, 0, 0, TAU);
    x.fill();
    x.fillStyle = '#ffffff';
    x.shadowColor = 'rgba(0,50,100,.65)';
    x.shadowBlur = 10;
    x.shadowOffsetY = 4;
    x.font = '700 128px Hind, Rubik, sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(String(l[i]), 122, 106);
    x.shadowColor = 'transparent';
  }

  const r = new THREE.CanvasTexture(c);
  r.colorSpace = THREE.SRGBColorSpace;
  r.anisotropy = 4;
  return r;
}
