/* Un ovni que se lleva una bandera. En el menú levanta la de un hoyo; en una partida, una perdida en el vacío: no toca los hoyos */
import * as THREE from 'three';
import { entre, uno } from '../../comun/azar';
import { TAU } from '../../comun/numeros';
import { matColor } from '../comun/colores';
import { bola, cilindro, fundir } from '../comun/piezas';
import { soltar } from '../comun/soltar';
import type { Marco } from './cieloLibre';
import type { Sorpresas } from './sorpresas';
import { CONFETI, type Sorpresa } from './tipos';

/* Segundos de cada parte */
const LLEGA = 3;
const SE_VA = 8.6;

const suave = (t: number) => t * t * (3 - 2 * t);

const gNave = () =>
  fundir(
    [
      {
        forma: new THREE.LatheGeometry(
          [
            [0, -0.35],
            [1.1, -0.3],
            [2.1, 0],
            [1.2, 0.32],
            [0.9, 0.42],
            [0, 0.45]
          ].map(([x, y]) => new THREE.Vector2(x, y)),
          36
        ),
        color: '#d9dcec'
      },
      { forma: new THREE.TorusGeometry(2.06, 0.1, 8, 40), color: '#8c7cd4', giro: [Math.PI / 2, 0, 0] },
      { forma: bola(0.36, 2), color: '#a2e897', lugar: [0, 0.72, 0], escala: [1, 1.15, 1] },
      { forma: bola(0.09, 1), color: '#1c1626', lugar: [0.13, 0.78, 0.31], escala: [1, 1.5, 0.6] },
      { forma: bola(0.09, 1), color: '#1c1626', lugar: [-0.13, 0.78, 0.31], escala: [1, 1.5, 0.6] }
    ],
    true
  );

/** La nave con su cúpula de vidrio y diez luces */
function armarNave() {
  const nave = new THREE.Group();
  const cupula = new THREE.SphereGeometry(0.92, 24, 14, 0, TAU, 0, Math.PI / 2).translate(0, 0.4, 0);
  const vidrio = new THREE.MeshPhysicalMaterial({
    color: '#bfeaff',
    transparent: true,
    opacity: 0.3,
    roughness: 0.05,
    clearcoat: 1,
    depthWrite: false
  });
  nave.add(
    new THREE.Mesh(gNave(), matColor({ roughness: 0.28, metalness: 0.15 })),
    new THREE.Mesh(cupula, vidrio)
  );
  const luces = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * TAU;
    const luz = new THREE.Mesh(bola(0.13, 1), new THREE.MeshBasicMaterial());
    luz.position.set(Math.cos(a) * 1.72, -0.13, Math.sin(a) * 1.72);
    nave.add(luz);
    return luz;
  });
  return { nave, luces };
}

/** El rayo de luz. En una partida se desvanece abajo, porque no llega a ningún piso */
const armarRayo = (seDesvanece: boolean) =>
  new THREE.Mesh(
    new THREE.CylinderGeometry(0.7, 2, 1, 28, 1, true).translate(0, -0.5, 0),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: { k: { value: 0 }, t: { value: 0 } },
      vertexShader:
        'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform float k, t; varying vec2 v; void main(){ gl_FragColor = vec4(vec3(.55, 1., .62) * 1.3, k * (.16 + .2 * v.y + .12 * step(.6, fract(v.y * 6. + t * 1.6)))${seDesvanece ? ' * smoothstep(0., .35, v.y)' : ''}); }`
    })
  );

const armarBandera = () =>
  new THREE.Mesh(
    fundir(
      [
        { forma: cilindro(0.05, 0.05, 2.2, 8), color: '#ffffff', lugar: [0, 1.1, 0] },
        {
          forma: new THREE.ConeGeometry(0.42, 1.1, 3).rotateZ(-Math.PI / 2).scale(1, 1, 0.16),
          color: '#d77068',
          lugar: [0.56, 1.72, 0]
        }
      ],
      true
    ),
    matColor()
  );

/** En el menú: uno de los dos hoyos que mejor se ven, sin contar el del medio */
function elegirHoyo(sorpresas: Sorpresas) {
  const { campo } = sorpresas.escena;
  const todos = campo.lugares.map((_, i) => i);
  const otros = todos.length > 1 ? todos.filter(i => i !== campo.actual) : todos;
  const medioX = innerWidth * (innerWidth < innerHeight ? 0.5 : 0.66);
  const medioY = innerHeight * 0.42;
  const r = campo.raiz.position;
  const porCercania = otros
    .map(hoyo => {
      const { mundo, origen } = campo.lugares[hoyo];
      const copa = mundo.hoyos[0];
      const p = new THREE.Vector3(copa.x + origen.x, copa.y + origen.y, copa.z + origen.z);
      const enPantalla = sorpresas.escena.aPantalla({ x: p.x + r.x, y: p.y + 4 + r.y, z: p.z + r.z });
      return { hoyo, p, lejos: Math.hypot(enPantalla.x - medioX, enPantalla.y - medioY) };
    })
    .sort((a, b) => a.lejos - b.lejos);
  return uno(porCercania.slice(0, 2));
}

/** De dónde viene, dónde se queda y por dónde se va */
function recorrido(sorpresas: Sorpresas, marco: Marco | null, bandera: THREE.Vector3) {
  if (marco) {
    const { x, y } = marco.hueco;
    return {
      viene: sorpresas.enPlano(marco.proporcion + 0.35, y + 0.3),
      queda: sorpresas.enPlano(x, y + 0.04),
      sale: sorpresas.enPlano(-marco.proporcion - 0.5, y + 0.7)
    };
  }

  return {
    viene: sorpresas.alCostado(1.9, 0.6, 24),
    queda: bandera.clone().setY(bandera.y + 4.6 + 2.2 * sorpresas.tamano),
    sale: sorpresas.alCostado(-1.5, 1.6, 34)
  };
}

export function ovni(sorpresas: Sorpresas): Sorpresa {
  const { marco, tamano } = sorpresas;
  const { campo } = sorpresas.escena;
  const elegido = marco
    ? { hoyo: -1, p: sorpresas.enPlano(marco.hueco.x, marco.hueco.y - 0.62) }
    : elegirHoyo(sorpresas);
  const base = elegido.p;
  const { nave, luces } = armarNave();
  nave.scale.setScalar(1.15 * tamano);
  const rayo = armarRayo(!!marco);
  const { k: fuerzaDelRayo, t: tiempoDelRayo } = rayo.material.uniforms;
  sorpresas.raiz.add(nave, rayo);
  const bandera = marco ? armarBandera() : null;
  if (bandera) {
    bandera.scale.setScalar(1e-4);
    sorpresas.raiz.add(bandera);
  }

  const { viene, queda, sale } = recorrido(sorpresas, marco, base);
  const escala = marco ? tamano : 1;
  const p = new THREE.Vector3();
  /** segundos desde que lo tocaron: se va enseguida */
  let huye = 0;
  let solto = false;
  const soltarBandera = () => {
    if (!solto) {
      solto = true;
      if (!marco) {
        campo.banderaAlzada[elegido.hoyo] = 0;
      }
    }
  };

  const mover = (t: number, momento: number) => {
    if (momento < LLEGA) {
      p.lerpVectors(viene, queda, suave(momento / LLEGA));
    } else if (momento < SE_VA) {
      p.copy(queda);
    } else {
      p.lerpVectors(queda, sale, Math.min(1, Math.pow((momento - SE_VA) / 3, 2.2)));
      soltarBandera();
    }

    nave.position.set(p.x + Math.sin(t * 1.7) * 0.4 * escala, p.y + Math.sin(t * 2.3) * 0.3 * escala, p.z);
    nave.rotation.set(
      Math.sin(t * 1.9) * 0.1,
      t * 1.2,
      Math.cos(t * 1.6) * 0.1 + (huye ? Math.sin(huye * 18) * 0.3 : 0)
    );
    luces.forEach((luz, i) => {
      const apagada = (i + ((t * 7) | 0)) % 3;
      luz.material.color.set(apagada ? '#4a3b84' : '#edd773').multiplyScalar(apagada ? 1 : 2);
    });
  };

  const levantarBandera = (t: number, momento: number) => {
    if (bandera) {
      const sube = Math.min(1, Math.max(0, (momento - 3.3) / 4.6));
      bandera.position.lerpVectors(base, nave.position, sube * 0.94);
      bandera.rotation.set(Math.sin(t * 2.1) * 0.25, t * 1.4, Math.sin(t * 1.7) * 0.3);
      bandera.scale.setScalar(Math.max(1e-4, tamano * 0.8 * Math.min(1, sube * 9, (1 - sube) * 6)));
    } else if (momento > 3.6 && !solto) {
      campo.banderaAlzada[elegido.hoyo] = Math.min(4.2, (momento - 3.6) * 1.1);
    }
  };

  const espantar = () => {
    huye = 0.001;
    sorpresas.chispas.emitir(50, {
      p: nave.position,
      colores: CONFETI,
      velocidad: 5 * tamano,
      sube: 4 * tamano,
      vida: 1.4,
      gravedad: 7 * tamano,
      tamano: 0.2 * tamano,
      papel: true,
      luz: 1.2
    });
    sorpresas.alTocar('ovni', nave.position);
  };

  return {
    dura: 14,
    paso: (dt, t) => {
      if (huye) {
        huye += dt;
      }

      const momento = huye ? SE_VA + huye * 1.4 : t;
      mover(t, momento);
      const prendido = momento > 3.1 && momento < 8.4;
      fuerzaDelRayo.value += (+prendido - fuerzaDelRayo.value) * Math.min(1, dt * 6);
      tiempoDelRayo.value = t;
      rayo.position.copy(nave.position).y -= 0.5;
      rayo.scale.set(0.8 * tamano, Math.max(0.1, nave.position.y - base.y - 0.4), 0.8 * tamano);
      rayo.visible = fuerzaDelRayo.value > 0.02;
      levantarBandera(t, momento);
      if (prendido && Math.random() < dt * 14) {
        sorpresas.chispas.emitir(1, {
          p: { x: base.x + entre(-1, 1) * escala, y: base.y + 0.3, z: base.z + entre(-1, 1) * escala },
          colores: ['#abed9e', '#ffffff'],
          velocidad: 0.1,
          sube: 3.6 * escala,
          vida: 1.3,
          gravedad: 0,
          tamano: 0.12 * escala,
          luz: 1.8
        });
      }
    },
    toca: () => (huye ? [] : [{ p: nave.position, radio: 2.4 * tamano, alTocar: espantar }]),
    fin: () => {
      soltarBandera();
      soltar(nave);
      soltar(rayo);
      if (bandera) {
        soltar(bandera);
      }
    }
  };
}
