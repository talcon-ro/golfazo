import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { azar, cil, fundir, TAU, type Pieza } from './util';
import { RUIDO, U } from './materiales';

/* Bahía Burbuja: el mundo optimista de los 2000. Mar transparente, cielo con nubes y auroras, colinas brillantes,
   una ciudad de vidrio con molinos de viento, burbujas con peces adentro. Todo dibujado por código. */

/** Hacia dónde está el sol que se ve en el cielo */
const SOL = 'normalize( vec3( -.46, .42, -.78 ) )';
/** Cielo celeste con cúmulos, sol y cintas de aurora. det: 0 = solo degradé y sol, para el reflejo en el mar */
export const CIELO_AERO = `${RUIDO}
  float fbmA( vec2 p ){ float s = 0., a = .5; for ( int i = 0; i < 4; i ++ ) { s += a * ruido( p ); p = p * 2.03 + 17.; a *= .5; } return s; }
  /* color de las nubes: blancas de día; de tarde, de noche o con otro cielo, toman el del horizonte */ vec3 luzAero( vec3 b ){ return mix( min( mix( b, vec3( max( b.r, max( b.g, b.b ) ) ), .35 ) * 1.25, vec3( 1. ) ), vec3( 1. ), smoothstep( .45, .9, b.b ) ); }
  vec3 cieloAero( vec3 v, vec3 a, vec3 b, float t, float det, float aur ){
    vec3 luz = luzAero( b ); float y = max( v.y, 0. ); vec2 q = normalize( v.xz + 1e-4 ); vec3 c = mix( b, a, smoothstep( 0., .6, y ) ); c = mix( c, luz, exp( - y * 10. ) * .5 );
    float d = max( dot( v, ${SOL} ), 0. ); c += vec3( 1., .96, .82 ) * ( pow( d, 1400. ) * 9. + pow( d, 90. ) * .55 + pow( d, 9. ) * .16 );
    if ( det > .5 ) {
      vec2 p = v.xz / ( y + .2 ) * 1.05 + vec2( t * .006, t * .002 ); float f = fbmA( p ), n = smoothstep( .52, .72, f ) * smoothstep( .1, .3, y );
      c = mix( c, mix( vec3( 1.1 ), vec3( .74, .87, .98 ), clamp( ( fbmA( p + vec2( -.1, -.16 ) ) - f ) * 4. + .3, 0., 1. ) ) * luz, n * .8 );
      float base = .02 + .2 * pow( ruido( q * 2.3 + 3. ), 2. ), bor = base + .045 * ruido( vec2( ( q.x - q.y ) * 9., y * 16. ) + q * 5. ) + .02 * ruido( q * 26. + y * 40. );
      c = mix( c, mix( vec3( .8, .91, 1. ), vec3( 1.12 ), smoothstep( bor - .12, bor - .004, v.y ) ) * luz, smoothstep( bor + .003, bor - .012, v.y ) * .9 );
    }
    for ( int i = 0; i < 3; i ++ ) { float k = float( i ), w = .3 + .13 * k + .09 * sin( q.x * 2.6 + q.y * 1.7 + t * .13 + k * 2.1 ) + .035 * sin( q.y * 7. - t * .19 + k * 4. ), r = y - w;
      vec3 co = mix( mix( vec3( .35, 1., .45 ), vec3( .1, .85, 1. ), .5 + .5 * sin( q.x * 3. + k * 1.7 + t * .1 ) ), vec3( .85, .4, 1. ), step( 1.5, k ) * .45 * aur );
      c += co * ( exp( - abs( r ) * 90. ) * .5 + step( 0., r ) * exp( - r * 9. ) * smoothstep( 0., .03, r ) * .3 * ( .6 + .4 * sin( ( q.x * 31. + q.y * 23. ) + t * .5 + k ) ) ) * ( .22 + aur ); }
    return c;
  }`;

/** Mar: se ve el fondo turquesa, con luces que bailan, y refleja el cielo de costado */
const mar = (a: THREE.IUniform, b: THREE.IUniform) =>
  new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { uT: U.uT, a, b },
    vertexShader:
      'varying vec3 vW; varying vec2 vP; void main(){ vP = position.xz; vec4 w = modelMatrix * vec4( position, 1. ); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float uT; uniform vec3 a, b; varying vec3 vW; varying vec2 vP; ${CIELO_AERO}
    float ola( vec2 p ){ return ruido( p * .32 + uT * vec2( .22, .1 ) ) * .55 + ruido( p * .85 - uT * vec2( .12, .3 ) ) * .28 + ruido( p * 2.1 + uT * .4 ) * .1; }
    void main(){
      vec3 V = cameraPosition - vW; float d = length( V ); V /= d; float cer = 1. - smoothstep( 25., 130., d ), e = .22, h = ola( vP ); vec3 N = normalize( vec3( ( h - ola( vP + vec2( e, 0. ) ) ) / e, 1.7 + ( 1. - cer ) * 6., ( h - ola( vP + vec2( 0., e ) ) ) / e ) );
      float fr = .03 + .97 * pow( 1. - max( dot( N, V ), 0. ), 5. ); vec3 R = reflect( - V, N ); R.y = abs( R.y ) + .02; R = normalize( R );
      vec3 fon = mix( vec3( 0., .15, .42 ), vec3( 0., .42, .58 ), smoothstep( .25, .75, ruido( vP * .045 + 3. ) ) ); fon = mix( fon, vec3( .05, .68, .66 ), smoothstep( .5, .9, ruido( vP * .11 + 40. ) ) * .6 );
      float k1 = 1. - abs( 2. * ruido( vP * .75 + vec2( uT * .28, h * 2. ) ) - 1. ), k2 = 1. - abs( 2. * ruido( vP * .8 - vec2( h * 2., uT * .24 ) + 9. ) - 1. ); fon += vec3( .3, .7, .66 ) * pow( k1 * k2, 6. ) * .8 * cer;
      vec3 c = mix( fon, cieloAero( R, a, b, uT, 0., 0. ), fr ); c += vec3( 1. ) * smoothstep( .8, .86, h ) * .25 * cer; c = mix( c, mix( b, luzAero( b ), .2 ), smoothstep( 90., 290., d ) * .85 ); gl_FragColor = vec4( c, mix( .84, 1., max( fr, 1. - cer ) ) );
    }`
  });

/** Burbuja: casi invisible de frente, con borde de colores y dos brillos */
export const matBurbuja = (tinte = '#d8f6ff', cuerpo = 0.06) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uT: U.uT, c: { value: new THREE.Color(tinte) }, k: { value: cuerpo } },
    vertexShader:
      'varying vec3 vN, vV; varying float vI; void main(){ mat4 m = modelMatrix; vI = 0.;\n#ifdef USE_INSTANCING\n m = modelMatrix * instanceMatrix; vI = instanceMatrix[ 3 ].x + instanceMatrix[ 3 ].z;\n#endif\n vec4 w = m * vec4( position, 1. ); vN = normalize( mat3( m ) * normal ); vV = normalize( cameraPosition - w.xyz ); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float uT, k; uniform vec3 c; varying vec3 vN, vV; varying float vI; void main(){ vec3 N = normalize( vN ), V = normalize( vV ); float f = 1. - abs( dot( N, V ) ); vec3 iri = .55 + .45 * cos( 6.283 * ( f * 1.3 + vI * .13 + N.y * .35 + vec3( 0., .33, .67 ) ) + uT * .4 );
    float l1 = smoothstep( .965, .985, dot( N, normalize( V + vec3( -.75, 1.05, .1 ) ) ) ), l2 = smoothstep( .9, 1., dot( N, normalize( V + vec3( .9, -.95, 0. ) ) ) ) * .5; vec3 co = mix( c, iri * 1.15, .5 * smoothstep( .3, .9, f ) ); float al = k + pow( f, 2.4 ) * .72; gl_FragColor = vec4( co + vec3( 1.5 ) * l1 + .6 * l2, min( 1., al + l1 * .9 + l2 * .5 ) ); }`
  });

const brillante = (o: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.16,
    metalness: 0.02,
    envMapIntensity: 1.5,
    ...o
  });
const torno = (p: [number, number][], n = 28) =>
  new THREE.LatheGeometry(
    p.map(([x, y]) => new THREE.Vector2(x, y)),
    n
  );
const esf = (r: number, n = 20) => new THREE.SphereGeometry(r, n, Math.round(n * 0.7));

/* ---- piezas del paisaje ---- */
const arbolito = (x: number, y: number, z: number, e: number, v: number): Pieza[] => [
  { g: cil(0.09, 0.14, 1, 8), c: '#a8784a', p: [x, y + 0.45 * e, z], s: e },
  { g: esf(0.62), c: ['#5fd21c', '#8be32a', '#2fb52a'][v % 3], p: [x, y + 1.35 * e, z], s: [e, e * 1.08, e] },
  {
    g: esf(0.4),
    c: ['#8be32a', '#b6f04a', '#5fd21c'][v % 3],
    p: [x + 0.34 * e, y + 1.62 * e, z + 0.22 * e],
    s: e
  }
];
export const palmera = (x: number, y: number, z: number, e: number): Pieza[] => {
  const l: Pieza[] = [];
  for (let i = 0; i < 6; i++) {
    l.push({
      g: cil(0.12 - i * 0.009, 0.14 - i * 0.009, 0.52, 8),
      c: i % 2 ? '#c89a62' : '#b98850',
      p: [x + Math.pow(i / 6, 2) * 0.7 * e, y + (0.24 + i * 0.46) * e, z],
      r: [0, 0, -0.08 * i],
      s: e
    });
  }

  for (let i = 0; i < 7; i++) {
    const a = (i * TAU) / 7;
    l.push({
      g: esf(0.5, 12),
      c: i % 2 ? '#4cc81e' : '#7ddf2c',
      p: [x + (0.72 + Math.cos(a) * 0.72) * e, y + 2.72 * e, z + Math.sin(a) * 0.72 * e],
      r: [0, -a, -0.42],
      s: [1.6 * e, 0.14 * e, 0.42 * e]
    });
  }

  return l;
};

const flor = (x: number, y: number, z: number, c: string, e = 1): Pieza[] => [
  ...[0, 1, 2, 3, 4].map((i): Pieza => ({
    g: esf(0.13, 10),
    c,
    p: [x + Math.cos((i * TAU) / 5) * 0.15 * e, y + 0.3 * e, z + Math.sin((i * TAU) / 5) * 0.15 * e],
    s: [e, 0.5 * e, e]
  })),
  { g: esf(0.09, 10), c: '#ffc21a', p: [x, y + 0.34 * e, z], s: e },
  { g: cil(0.025, 0.025, 0.3, 6), c: '#4cc81e', p: [x, y + 0.14 * e, z], s: e }
];
/** Isla de pasto con orilla de arena. El nivel del agua es y = 0 */
const isla = (r: number, h: number): Pieza[] => [
  {
    g: torno(
      [
        [0, 0.34],
        [r * 1.02, 0.3],
        [r * 1.16, 0.02],
        [r * 1.22, -0.8]
      ],
      36
    ),
    c: '#fff0c4'
  },
  {
    g: torno(
      [
        [0, h],
        [r * 0.3, h * 0.97],
        [r * 0.6, h * 0.8],
        [r * 0.85, h * 0.46],
        [r * 0.97, 0.36],
        [r, 0.2]
      ].reverse() as [number, number][],
      36
    ),
    c: '#6fd822'
  }
];
const ISLAS = (): Pieza[][] => [
  [
    ...isla(3, 1.1),
    ...palmera(-0.6, 0.8, 0.2, 1.15),
    ...arbolito(1.3, 0.7, -0.6, 0.9, 1),
    ...flor(0.6, 0.85, 1.5, '#ffffff', 1.3),
    ...flor(1.5, 0.6, 1, '#ff7fb8', 1.1),
    ...flor(-1.7, 0.55, 1.1, '#ffffff', 1.1)
  ],
  [
    ...isla(3.4, 1.5),
    ...arbolito(-1, 1.1, 0.5, 1.25, 0),
    ...arbolito(0.7, 1.25, -0.8, 1.05, 1),
    ...arbolito(1.8, 0.8, 0.9, 0.8, 2),
    ...flor(-0.1, 1.3, 1.6, '#ffe23a', 1.2),
    ...flor(-2.1, 0.7, 1.4, '#ffffff', 1.2)
  ],
  [
    ...isla(2.4, 0.8),
    ...palmera(0.2, 0.6, 0, 1.4),
    ...palmera(-0.9, 0.5, 0.8, 0.95),
    ...flor(1.2, 0.5, 0.9, '#ff9a2e', 1.2)
  ]
];
/** Hoja flotante con gotas y una flor de loto */
export const nenufar = (): Pieza[] => {
  const s = new THREE.CylinderGeometry(1.5, 1.42, 0.08, 40, 1, false, 0.22, TAU - 0.44);
  const l: Pieza[] = [
    { g: s, c: '#4fcf2a', p: [0, 0.06, 0] },
    {
      g: new THREE.TorusGeometry(1.47, 0.05, 8, 40, TAU - 0.44),
      c: '#a6ee4e',
      p: [0, 0.1, 0],
      r: [-Math.PI / 2, 0, -Math.PI / 2 + 0.22]
    }
  ];
  for (const [x, z, r] of [
    [0.5, 0.3, 0.16],
    [-0.6, 0.5, 0.11],
    [0.1, -0.8, 0.13],
    [-0.3, -0.2, 0.07],
    [0.85, -0.4, 0.08]
  ]) {
    l.push({ g: esf(r, 14), c: '#dffcff', p: [x, 0.12, z], s: [1, 0.62, 1] });
  }

  for (let k = 0; k < 2; k++) {
    for (let i = 0; i < 7; i++) {
      const a = (i * TAU) / 7 + k * 0.45;
      const q = 0.3 - k * 0.1;
      l.push({
        g: esf(0.2, 10),
        c: k ? '#ffd3e8' : '#ffffff',
        p: [-0.55 + Math.cos(a) * q, 0.26 + k * 0.1, 0.45 + Math.sin(a) * q],
        r: [0, -a, 0.75 + k * 0.3],
        s: [1.35, 0.28, 0.7]
      });
    }
  }

  l.push({ g: esf(0.1, 10), c: '#ffc21a', p: [-0.55, 0.36, 0.45] });
  return l;
};

/** Edificios de vidrio con terrazas verdes */
export const EDIFICIOS = (): Pieza[][] => {
  const V = '#8fdcf8';
  const V2 = '#5cc3f0';
  const B = '#ffffff';
  const P = '#7ddf2c';
  const vela: Pieza[] = [
    {
      g: torno(
        [
          [1.7, 0],
          [1.95, 3],
          [1.8, 7],
          [1.25, 11.5],
          [0.45, 14.6],
          [0, 15.4]
        ],
        32
      ),
      c: V
    }
  ];
  for (let i = 0; i < 7; i++) {
    const y = 1.6 + i * 1.9;
    const r = 1.96 - Math.pow(Math.max(0, y - 2.6) / 12, 1.7) * 1.55;
    vela.push({ g: new THREE.TorusGeometry(r, 0.09, 8, 36), c: B, p: [0, y, 0], r: [Math.PI / 2, 0, 0] });
  }

  vela.push({ g: cil(0.05, 0.09, 2.6, 8), c: B, p: [0, 16.4, 0] });
  const discos: Pieza[] = [{ g: cil(0.8, 0.9, 11, 24), c: V2, p: [0, 5.5, 0] }];
  for (let i = 0; i < 5; i++) {
    const y = 1.8 + i * 2.2;
    const r = 2.5 - i * 0.24;
    discos.push(
      { g: cil(r, r * 0.9, 0.5, 36), c: B, p: [Math.sin(i * 2) * 0.3, y, Math.cos(i * 2) * 0.3] },
      {
        g: cil(r * 0.94, r * 0.94, 0.14, 36),
        c: P,
        p: [Math.sin(i * 2) * 0.3, y + 0.3, Math.cos(i * 2) * 0.3]
      }
    );
    for (let k = 0; k < 4; k++) {
      const a = k * 1.7 + i;
      discos.push({
        g: esf(0.34, 12),
        c: k % 2 ? '#5fd21c' : '#9fea3a',
        p: [
          Math.sin(i * 2) * 0.3 + Math.cos(a) * r * 0.72,
          y + 0.6,
          Math.cos(i * 2) * 0.3 + Math.sin(a) * r * 0.72
        ]
      });
    }
  }

  const cupula: Pieza[] = [
    { g: cil(3, 3.1, 0.5, 40), c: B, p: [0, 0.25, 0] },
    { g: new THREE.SphereGeometry(2.8, 32, 16, 0, TAU, 0, Math.PI / 2), c: V, p: [0, 0.45, 0] }
  ];
  for (let i = 0; i < 6; i++) {
    cupula.push({
      g: new THREE.TorusGeometry(2.83, 0.055, 6, 40, Math.PI),
      c: B,
      p: [0, 0.45, 0],
      r: [0, (i * Math.PI) / 6, 0]
    });
  }

  cupula.push({
    g: new THREE.TorusGeometry(2.05, 0.05, 6, 40),
    c: B,
    p: [0, 2.4, 0],
    r: [Math.PI / 2, 0, 0]
  });
  const curva: Pieza[] = [];
  for (let i = 0; i < 9; i++) {
    const y = 0.65 + i * 1.25;
    curva.push(
      {
        g: new RoundedBoxGeometry(3.1 - i * 0.12, 1.02, 2.2 - i * 0.08, 3, 0.3),
        c: i % 2 ? V : V2,
        p: [Math.sin(i * 0.42) * 0.7, y, 0],
        r: [0, i * 0.09, 0]
      },
      {
        g: new RoundedBoxGeometry(3.3 - i * 0.12, 0.2, 2.4 - i * 0.08, 2, 0.09),
        c: B,
        p: [Math.sin(i * 0.42) * 0.7, y + 0.6, 0],
        r: [0, i * 0.09, 0]
      }
    );
  }

  curva.push(...arbolito(Math.sin(3.4) * 0.7, 11.4, 0, 0.9, 1));
  return [vela, discos, cupula, curva];
};

export const mastil = (): Pieza[] => [
  {
    g: torno(
      [
        [0.3, 0],
        [0.2, 4],
        [0.13, 8.9],
        [0, 9]
      ],
      16
    ),
    c: '#ffffff'
  },
  { g: new THREE.CapsuleGeometry(0.24, 0.7, 6, 14), c: '#f2f8ff', p: [0, 9.05, 0.12], r: [Math.PI / 2, 0, 0] }
];
export const aspasMolino = (e = 1): Pieza[] => [
  { g: esf(0.26 * e, 14), c: '#ffffff' },
  ...[0, 1, 2].map((i): Pieza => {
    const a = (i * TAU) / 3;
    return {
      g: esf(0.5, 14),
      c: '#ffffff',
      p: [-Math.sin(a) * 1.9 * e, Math.cos(a) * 1.9 * e, 0],
      r: [0, 0, a],
      s: [0.3 * e, 3.9 * e, 0.1 * e]
    };
  })
];
/** Pez tropical que mira hacia +x */
export const PECES = (): Pieza[][] =>
  [
    ['#ff8a1a', '#ffffff'],
    ['#ffd91a', '#1478e0'],
    ['#19b8ff', '#ffe23a']
  ].map(
    ([a, b]) =>
      [
        { g: esf(0.5, 18), c: a, s: [1, 0.72, 0.4] },
        { g: esf(0.5, 18), c: b, p: [0.12, 0, 0], s: [0.2, 0.74, 0.42] },
        { g: esf(0.5, 18), c: b, p: [-0.24, 0, 0], s: [0.14, 0.62, 0.4] },
        { g: esf(0.36, 12), c: a, p: [-0.62, 0.16, 0], r: [0, 0, 0.7], s: [0.4, 1, 0.14] },
        { g: esf(0.36, 12), c: a, p: [-0.62, -0.16, 0], r: [0, 0, -0.7], s: [0.4, 1, 0.14] },
        { g: esf(0.32, 12), c: b, p: [-0.04, 0.36, 0], r: [0, 0, 0.5], s: [1, 0.5, 0.14] },
        { g: esf(0.07, 10), c: '#ffffff', p: [0.33, 0.1, 0.15] },
        { g: esf(0.07, 10), c: '#ffffff', p: [0.33, 0.1, -0.15] },
        { g: esf(0.042, 10), c: '#0a1a3a', p: [0.37, 0.1, 0.19] },
        { g: esf(0.042, 10), c: '#0a1a3a', p: [0.37, 0.1, -0.19] }
      ] as Pieza[]
  );

type Sitio = { x: number; y: number; z: number };

/** Destello de lente: círculos de luz en la línea que va del sol al centro de la pantalla. Solo aparece si el sol entra en cuadro */
function destello(): THREE.Mesh {
  const g = new THREE.InstancedBufferGeometry();
  const q = new THREE.PlaneGeometry(2, 2);
  g.index = q.index;
  g.setAttribute('position', q.attributes.position);
  const D = [
    [0, 0.5, 0, 1, 0.97, 0.86],
    [0.42, 0.05, 1, 0.6, 1, 0.75],
    [0.62, 0.1, 1, 0.45, 0.85, 1],
    [0.95, 0.035, 1, 1, 0.85, 0.5],
    [1.28, 0.15, 1, 0.55, 1, 0.9],
    [1.6, 0.07, 1, 0.75, 0.7, 1],
    [1.95, 0.24, 1, 0.5, 0.85, 1]
  ];
  g.setAttribute('d', new THREE.InstancedBufferAttribute(new Float32Array(D.flatMap(d => d.slice(0, 3))), 3));
  g.setAttribute('c', new THREE.InstancedBufferAttribute(new Float32Array(D.flatMap(d => d.slice(3))), 3));
  g.instanceCount = D.length;
  const m = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `attribute vec3 d, c; varying vec2 vQ; varying vec3 vC; varying float vK; void main(){ vec4 s = projectionMatrix * viewMatrix * vec4( cameraPosition + ${SOL} * 500., 1. ); vec2 n = s.xy / s.w; float asp = projectionMatrix[ 1 ][ 1 ] / projectionMatrix[ 0 ][ 0 ], dentro = s.w > 0. ? smoothstep( 1.15, .75, max( abs( n.x ), abs( n.y ) ) ) : 0.; vQ = position.xy; vC = c * dentro; vK = d.z; gl_Position = dentro > 0. ? vec4( n * ( 1. - d.x ) + position.xy * d.y * vec2( 1. / asp, 1. ), 0., 1. ) : vec4( 2., 2., 2., 1. ); }`,
      fragmentShader:
        'varying vec2 vQ; varying vec3 vC; varying float vK; void main(){ float r = length( vQ ), a = mix( pow( max( 0., 1. - r ), 3. ) * .55, smoothstep( 1., .93, r ) * ( .05 + .1 * smoothstep( .6, .97, r ) ), vK ); gl_FragColor = vec4( vC * a, 1. ); }'
    })
  );
  m.frustumCulled = false;
  m.renderOrder = 60;
  return m;
}

export interface Zona {
  centro: Sitio;
  radio: number;
  caja: { x0: number; x1: number; z0: number; z1: number };
  libre: (x: number, z: number, r: number) => boolean;
  tapa: (x: number, z: number) => boolean;
  ocupar: (x: number, z: number, r: number) => void;
  a: THREE.IUniform;
  b: THREE.IUniform;
}
export const NIVEL_MAR = -7.5;

export class Aero {
  g = new THREE.Group();
  private o = new THREE.Object3D();
  private bur: THREE.InstancedMesh;
  private lb: { x: number; y: number; z: number; r: number; f: number; v: number }[] = [];
  private asp: THREE.InstancedMesh;
  private la: { x: number; y: number; z: number; g: number; e: number; f: number }[] = [];
  private peces: {
    im: THREE.InstancedMesh;
    l: { x: number; y: number; z: number; r: number; f: number; v: number; e: number }[];
  }[] = [];
  private bolas: { x: number; y: number; z: number; r: number; f: number }[] = [];
  private grandes: THREE.InstancedMesh;
  private hojas: { im: THREE.InstancedMesh; l: { x: number; z: number; g: number; e: number }[] };

  /** cuanto: cuánto paisaje. Con 0 queda solo el mar */
  constructor(z: Zona, semilla: number, cuanto = 1) {
    const az = azar(semilla * 31 + 77);
    const M0 = NIVEL_MAR;
    const c = z.centro;
    const cerca = (n0: number, r: number, borde: number, max = 400): Sitio[] => {
      const l: Sitio[] = [];
      const n = Math.round(n0 * cuanto);
      for (let i = 0; i < max && l.length < n; i++) {
        const x = z.caja.x0 - borde + az() * (z.caja.x1 - z.caja.x0 + borde * 2);
        const q = z.caja.z0 - borde + az() * (z.caja.z1 - z.caja.z0 + borde * 2);
        if (!z.libre(x, q, r) || z.tapa(x, q)) {
          continue;
        }

        z.ocupar(x, q, r);
        l.push({ x, y: M0, z: q });
      }

      return l;
    };

    const pon = (
      ps: Pieza[] | THREE.BufferGeometry,
      m: THREE.Material,
      l: { x: number; y: number; z: number; g?: number; e?: number }[],
      sombra = true
    ) => {
      const im = new THREE.InstancedMesh(Array.isArray(ps) ? fundir(ps, true) : ps, m, Math.max(1, l.length));
      im.count = l.length;
      im.frustumCulled = false;
      im.castShadow = sombra;
      im.receiveShadow = sombra;
      l.forEach((q, i) => {
        this.o.position.set(q.x, q.y, q.z);
        this.o.rotation.set(0, q.g ?? 0, 0);
        this.o.scale.setScalar(q.e ?? 1);
        this.o.updateMatrix();
        im.setMatrixAt(i, this.o.matrix);
      });
      this.g.add(im);
      return im;
    };

    const R = z.radio;
    const agua = new THREE.Mesh(new THREE.CircleGeometry(300, 96).rotateX(-Math.PI / 2), mar(z.a, z.b));
    agua.position.set(c.x, M0, c.z);
    agua.renderOrder = -2;
    this.g.add(agua);
    const bri = brillante();
    const con = (l: Sitio[], a: number, b: number) =>
      l.map(q => ({ ...q, g: az() * TAU, e: a + az() * (b - a) }));
    // islas y hojas entre los hoyos
    const is = con(cerca(11, 4.2, 14), 0.85, 1.25);
    ISLAS().forEach((p, k) =>
      pon(
        p,
        bri,
        is.filter((_, i) => i % 3 === k)
      )
    );
    const ho = con(cerca(26, 1.7, 9), 0.7, 1.35);
    this.hojas = { im: pon(nenufar(), brillante({ roughness: 0.1 }), ho), l: ho };
    // colinas lejanas, ciudad y molinos
    const col = [...Array(13)].map((_, i) => {
      const a = (i / 13) * TAU + az() * 0.3;
      const d = R + 58 + az() * 46;
      return {
        x: c.x + Math.cos(a) * d,
        y: M0 - 3,
        z: c.z + Math.sin(a) * d,
        g: az() * TAU,
        e: 1 + az() * 0.9
      };
    });
    pon(
      [
        { g: esf(16, 40), c: '#5ccc1e', s: [1.25, 0.62, 1] },
        { g: esf(11, 32), c: '#86de2c', p: [13, 0, 5], s: [1.1, 0.55, 1] },
        { g: esf(8, 28), c: '#3fb51f', p: [-13, 0, 3], s: [1.2, 0.6, 1] }
      ],
      brillante({ roughness: 0.38 }),
      col,
      false
    );
    const ciu: { x: number; y: number; z: number; g: number; e: number }[][] = [[], [], [], []];
    const cen = [
      [-0.62, 1],
      [0.5, 1.12],
      [2.2, 1.2]
    ].map(([a, k]) => ({ x: c.x + Math.sin(a) * (R + 34) * k, z: c.z - Math.cos(a) * (R + 34) * k }));
    pon(
      [
        { g: esf(15, 40), c: '#7ddf2c', p: [0, -1.4, 0], s: [1.15, 0.22, 0.85] },
        { g: esf(15, 40), c: '#fff0c4', p: [0, -2.3, 0], s: [1.27, 0.22, 0.97] }
      ],
      bri,
      cen.map(q => ({ ...q, y: M0 })),
      false
    );
    cen.forEach((q, i) => {
      for (let k = 0; k < 9; k++) {
        const a = k * 2.4 + i;
        const d = 2.6 + Math.sqrt(k) * 3.4;
        ciu[(k + i) % 4].push({
          x: q.x + Math.cos(a) * d * 1.15,
          y: M0 + 1.1 - d * 0.11,
          z: q.z + Math.sin(a) * d * 0.8,
          g: az() * TAU,
          e: (k ? 0.75 : 1.25) + az() * 0.4
        });
      }
    });
    const vid = brillante({ roughness: 0.05, metalness: 0.18, envMapIntensity: 1.9 });
    EDIFICIOS().forEach((p, k) => pon(p, vid, ciu[k], false));
    const mo = [
      ...con(cerca(5, 2.2, 16), 0.8, 1),
      ...cen.flatMap((q, i) =>
        [0, 1, 2].map(k => ({
          x: q.x + (k - 1) * 11 + 3 * i,
          y: M0 + 0.1,
          z: q.z + 14 + (k % 2) * 4,
          g: 0,
          e: 1.35 + az() * 0.5
        }))
      )
    ];
    mo.forEach(q => {
      q.g = Math.atan2(c.x - q.x, c.z - q.z) * 0.4;
    });
    pon(mastil(), bri, mo);
    this.la = mo.map(q => ({ ...q, f: az() * TAU }));
    this.asp = pon(aspasMolino(), bri, mo);
    // burbujas: las grandes llevan peces adentro
    this.bolas = cerca(7, 2.6, 7).map(q => ({
      x: q.x,
      y: 1.6 + az() * 3.4,
      z: q.z,
      r: 1.5 + az() * 0.8,
      f: az() * TAU
    }));
    const eb = new THREE.SphereGeometry(1, 40, 28);
    this.grandes = pon(eb, matBurbuja('#c8f2ff', 0.1), this.bolas, false);
    this.grandes.renderOrder = 4;
    this.lb = [...Array(90)].map((_, i) => ({
      x: z.caja.x0 - 12 + az() * (z.caja.x1 - z.caja.x0 + 24),
      y: az() * 20,
      z: z.caja.z0 - 12 + az() * (z.caja.z1 - z.caja.z0 + 24),
      r: i % 9 ? 0.08 + Math.pow(az(), 2.4) * 0.42 : 0.6 + az() * 0.5,
      f: az() * TAU,
      v: 0.35 + az() * 0.6
    }));
    this.bur = pon(new THREE.SphereGeometry(1, 20, 14), matBurbuja('#e4fbff', 0.04), this.lb, false);
    this.bur.renderOrder = 5;
    PECES().forEach((p, k) => {
      const l = [
        ...this.bolas.flatMap((b, i) =>
          i % 3 === k
            ? [0, 1].map(n => ({
                x: 0,
                y: (n - 0.5) * 0.5,
                z: 0,
                r: b.r * (0.42 + n * 0.1),
                f: az() * TAU,
                v: 0.7 + az() * 0.4,
                e: b.r * 0.42,
                b: i
              }))
            : []
        ),
        ...cerca(3, 1.5, 8).map(q => ({
          x: q.x,
          y: M0 + 0.1,
          z: q.z,
          r: 1.6 + az() * 1.4,
          f: az() * TAU,
          v: 0.5 + az() * 0.4,
          e: 0.9,
          b: -1
        }))
      ];
      this.peces.push({
        im: pon(
          p,
          bri,
          l.map(() => ({ x: 0, y: 0, z: 0 })),
          false
        ),
        l
      });
    });
    if (cuanto) {
      this.g.add(destello());
    }
  }

  actualizar(t: number) {
    const o = this.o;
    const fijar = (im: THREE.InstancedMesh) => {
      im.instanceMatrix.needsUpdate = true;
    };

    o.rotation.set(0, 0, 0);
    this.lb.forEach((b, i) => {
      const y = (b.y + t * b.v) % 20;
      o.position.set(
        b.x + Math.sin(t * 0.5 + b.f) * 0.5,
        NIVEL_MAR + y,
        b.z + Math.cos(t * 0.37 + b.f) * 0.4
      );
      const e = b.r * Math.min(1, y * 0.8, (20 - y) * 1.2);
      const w = Math.sin(t * 2.4 + b.f) * 0.045;
      o.scale.set(e * (1 + w), e * (1 - w), e * (1 + w));
      o.updateMatrix();
      this.bur.setMatrixAt(i, o.matrix);
    });
    fijar(this.bur);
    this.bolas.forEach((b, i) => {
      const w = Math.sin(t * 1.3 + b.f) * 0.025;
      o.position.set(b.x, b.y + Math.sin(t * 0.6 + b.f) * 0.35, b.z);
      o.scale.set(b.r * (1 + w), b.r * (1 - w), b.r * (1 + w));
      o.updateMatrix();
      this.grandes.setMatrixAt(i, o.matrix);
    });
    fijar(this.grandes);
    this.la.forEach((q, i) => {
      o.position.set(q.x + Math.sin(q.g) * 0.62 * q.e, q.y + 9.05 * q.e, q.z + Math.cos(q.g) * 0.62 * q.e);
      o.rotation.set(0, q.g, t * 1.1 + q.f, 'YXZ');
      o.scale.setScalar(q.e);
      o.updateMatrix();
      this.asp.setMatrixAt(i, o.matrix);
    });
    fijar(this.asp);
    for (const { im, l } of this.peces) {
      l.forEach((q, i) => {
        const a = q.f + t * q.v;
        const b = (q as { b?: number }).b ?? -1;
        const C = b < 0 ? q : this.bolas[b];
        const y =
          b < 0
            ? q.y + Math.sin(t * 0.9 + q.f) * 0.35 - 0.2
            : C.y + Math.sin(t * 0.6 + this.bolas[b].f) * 0.35 + q.y;
        o.position.set(C.x + Math.cos(a) * q.r, y, C.z - Math.sin(a) * q.r);
        o.rotation.set(0, a + Math.PI / 2 + Math.sin(t * 7 + q.f) * 0.16, 0, 'YXZ');
        o.scale.setScalar(q.e);
        o.updateMatrix();
        im.setMatrixAt(i, o.matrix);
      });
      fijar(im);
    }

    this.hojas.l.forEach((q, i) => {
      o.position.set(q.x, NIVEL_MAR + Math.sin(t * 0.9 + q.x) * 0.06, q.z);
      o.rotation.set(Math.sin(t * 0.8 + q.z) * 0.03, q.g, Math.cos(t * 0.7 + q.x) * 0.03, 'YXZ');
      o.scale.setScalar(q.e);
      o.updateMatrix();
      this.hojas.im.setMatrixAt(i, o.matrix);
    });
    fijar(this.hojas.im);
  }
}
