/* En una partida todo pasa lejos, en un plano que está siempre más allá del hoyo que se juega: nunca puede taparlo. Si se ve bastante cielo, ese plano va detrás de todas las torres; si no, justo detrás del hoyo. Las medidas del plano van en medias pantallas de alto, desde el centro */
import * as THREE from 'three';
import { uno } from '../../comun/azar';
import type { Campo } from '../cancha/campo';

/** Un pedazo de cielo sin nada adelante */
export interface Hueco {
  x: number;
  y: number;
  /** lugar libre alrededor */
  r: number;
}

/** El plano lejano donde pasan las sorpresas */
export interface Marco {
  camara: THREE.Vector3;
  adelante: THREE.Vector3;
  derecha: THREE.Vector3;
  arriba: THREE.Vector3;
  distancia: number;
  /** media pantalla de alto, en unidades del mundo, a esa distancia */
  media: number;
  /** ancho sobre alto de la pantalla */
  proporcion: number;
  /** los lugares donde se ve cielo, y el mejor */
  libres: Hueco[];
  hueco: Hueco;
  /** la altura con más cielo de lado a lado, para lo que cruza la pantalla */
  fila: { y: number; largo: number };
  /** va detrás de todas las torres */
  lejos: boolean;
}

/** Los datos de la cámara que hacen falta para tirar rayos. Las posiciones son relativas a ella */
interface Mirada {
  camara: THREE.Vector3;
  adelante: THREE.Vector3;
  derecha: THREE.Vector3;
  arriba: THREE.Vector3;
  apertura: number;
  proporcion: number;
}

/** Lo que tapa el cielo: hoyos, con su contorno, y torres redondas */
interface Tapa {
  hoyos: { contorno: number[][]; alto: number }[];
  torres: { x: number; z: number; r: number; alto: number }[];
}

function mirada(camara: THREE.PerspectiveCamera, raiz: THREE.Vector3): Mirada {
  return {
    camara: camara.position.clone().sub(raiz),
    adelante: camara.getWorldDirection(new THREE.Vector3()),
    arriba: new THREE.Vector3(0, 1, 0).applyQuaternion(camara.quaternion),
    derecha: new THREE.Vector3(1, 0, 0).applyQuaternion(camara.quaternion),
    apertura: Math.tan((camara.fov * Math.PI) / 360),
    proporcion: camara.aspect
  };
}

const loQueTapa = (campo: Campo, p: THREE.Vector3): Tapa => ({
  hoyos: campo.lugares.flatMap(({ mundo, origen }) =>
    mundo.contornos.map(poligono => ({
      contorno: poligono.map(a => [a.x + origen.x - p.x, a.z + origen.z - p.z]),
      alto: Math.max(...poligono.map(a => a.y)) + origen.y + 0.7 - p.y
    }))
  ),
  torres: campo.ocupado.map(q => ({ x: q.x - p.x, z: q.z - p.z, r: q.r, alto: (q.y ?? 3) - p.y }))
});

/** A qué distancia se topa con algo el rayo que sale por ese punto de la pantalla. Infinito: se ve cielo */
function distanciaAlChoque(m: Mirada, { hoyos, torres }: Tapa, x: number, y: number) {
  const { adelante: f, derecha: r, arriba, apertura } = m;
  const dx = f.x + r.x * x * apertura + arriba.x * y * apertura;
  const dy = f.y + r.y * x * apertura + arriba.y * y * apertura;
  const dz = f.z + r.z * x * apertura + arriba.z * y * apertura;
  const largo = Math.hypot(dx, dz) || 1e-6;
  const ux = dx / largo;
  const uz = dz / largo;
  const sube = dy / largo;
  let choque = Infinity;
  /** el rayo pasa sobre algo entre esas dos distancias: choca si va más bajo que su techo */
  const probar = (desde: number, hasta: number, alto: number) => {
    if (hasta <= 0) {
      return;
    }

    const entra = Math.max(0, desde);
    if (entra * sube <= alto) {
      choque = Math.min(choque, entra);
    } else if (hasta * sube <= alto) {
      choque = Math.min(choque, alto / sube);
    }
  };

  for (const t of torres) {
    const alFrente = t.x * ux + t.z * uz;
    const alCostado = t.x * uz - t.z * ux;
    if (Math.abs(alCostado) < t.r) {
      const media = Math.sqrt(t.r * t.r - alCostado * alCostado);
      probar(alFrente - media, alFrente + media, t.alto);
    }
  }

  for (const { contorno, alto } of hoyos) {
    const cruces: number[] = [];
    contorno.forEach((a, i) => {
      const b = contorno[(i + 1) % contorno.length];
      const u = a[0] * uz - a[1] * ux;
      const v = b[0] * uz - b[1] * ux;
      if (u > 0 !== v > 0) {
        const t = u / (u - v);
        cruces.push((a[0] + (b[0] - a[0]) * t) * ux + (a[1] + (b[1] - a[1]) * t) * uz);
      }
    });
    cruces.sort((a, b) => a - b);
    for (let i = 0; i + 1 < cruces.length; i += 2) {
      probar(cruces[i], cruces[i + 1], alto);
    }
  }

  return choque / largo;
}

/** Una grilla de puntos de la pantalla y a qué distancia choca cada uno. Donde hay botones o carteles, 0 */
function mirarPantalla(m: Mirada, tapa: Tapa, botones: DOMRect[]) {
  const dePie = m.proporcion < 1;
  const columnas = dePie ? 13 : Math.round(13 * m.proporcion);
  const filas = dePie ? 21 : 13;
  const margen = 14;
  const puntos: { x: number; y: number; choque: number }[] = [];
  for (let j = 0; j < filas; j++) {
    const y = 1 - ((j + 0.5) / filas) * 2;
    for (let i = 0; i < columnas; i++) {
      const x = (((i + 0.5) / columnas) * 2 - 1) * m.proporcion;
      const px = ((i + 0.5) / columnas) * innerWidth;
      const py = ((j + 0.5) / filas) * innerHeight;
      const tapado = botones.some(
        q => px > q.left - margen && px < q.right + margen && py > q.top - margen && py < q.bottom + margen
      );
      puntos.push({ x, y, choque: tapado ? 0 : distanciaAlChoque(m, tapa, x, y) });
    }
  }

  return { puntos, columnas, filas };
}

/** El marco a esa distancia, con los huecos de cielo que quedan */
function marcoA(
  m: Mirada,
  { puntos, columnas, filas }: ReturnType<typeof mirarPantalla>,
  distancia: number,
  lejos: boolean
): Marco {
  const { camara, adelante, derecha, arriba, proporcion } = m;
  const seVe = (choque: number) => choque > distancia * 1.03;
  const tapados = puntos.filter(q => !seVe(q.choque));
  const libres: Hueco[] = puntos
    .filter(q => seVe(q.choque))
    .map(({ x, y }) => ({
      x,
      y,
      r: tapados.reduce(
        (r, n) => Math.min(r, Math.hypot(n.x - x, n.y - y) - 0.8 / filas),
        Math.min(proporcion - Math.abs(x), 1 - Math.abs(y)) + 0.1
      )
    }));
  const valor = (q: Hueco) => Math.min(q.r, 0.5) + q.y * 0.06;
  const mejor = Math.max(0, ...libres.map(valor));
  const buenos = libres.filter(q => valor(q) > mejor * 0.82);
  const cieloEn = (y: number) =>
    (libres.filter(q => q.y === y && q.r > 0.05).length / columnas) * 2 * proporcion;
  const alturas = Array.from({ length: filas }, (_, j) => 1 - ((j + 0.5) / filas) * 2);
  const y = alturas.sort((a, b) => cieloEn(b) + b * 0.2 - cieloEn(a) - a * 0.2)[0];
  return {
    camara,
    adelante,
    derecha,
    arriba,
    distancia,
    media: distancia * m.apertura,
    proporcion,
    libres: libres.filter(q => q.r > 0.04),
    hueco: buenos.length ? uno(buenos) : { x: 0, y: 0, r: 0 },
    fila: { y, largo: cieloEn(y) },
    lejos
  };
}

/** Hasta dónde llega lo último que se ve hacia ese lado, y dónde termina el hoyo que se juega */
function hastaDonde(m: Mirada, tapa: Tapa, campo: Campo) {
  const { camara: p, adelante: f } = m;
  const horizontal = Math.hypot(f.x, f.z) || 1e-6;
  let ultimo = 34;
  const sumar = (x: number, z: number) => {
    const alFrente = (x * f.x + z * f.z) / horizontal;
    const alCostado = Math.abs(x * f.z - z * f.x) / horizontal;
    if (alFrente > ultimo && alCostado < alFrente * m.apertura * m.proporcion * 1.25 + 5) {
      ultimo = alFrente;
    }
  };

  for (const [x, z] of tapa.hoyos.flatMap(h => h.contorno)) {
    sumar(x, z);
  }

  for (const q of campo.pilares) {
    sumar(q.x - p.x, q.z - p.z);
  }

  const { mundo, origen } = campo.lugares[campo.actual];
  let finDelHoyo = 22;
  for (const a of mundo.contornos.flat()) {
    const alFrente =
      (a.x + origen.x - p.x) * f.x + (a.y + origen.y - p.y) * f.y + (a.z + origen.z - p.z) * f.z;
    finDelHoyo = Math.max(finDelHoyo, alFrente);
  }

  return { ultimo: Math.min(230, (ultimo + 12) / Math.max(0.35, horizontal)), finDelHoyo: finDelHoyo + 9 };
}

/** Busca el cielo libre: por cada punto de la pantalla sale un rayo y se fija a qué distancia se topa con un hoyo o una torre */
export function buscarCielo(campo: Campo, camara: THREE.PerspectiveCamera, botones: DOMRect[]): Marco {
  const m = mirada(camara, campo.raiz.position);
  const tapa = loQueTapa(campo, m.camara);
  const pantalla = mirarPantalla(m, tapa, botones);
  const { ultimo, finDelHoyo } = hastaDonde(m, tapa, campo);
  const lejos = marcoA(m, pantalla, ultimo, true);
  const cerca = marcoA(m, pantalla, finDelHoyo, false);
  return lejos.hueco.r > Math.min(0.19, cerca.hueco.r * 0.8) ? lejos : cerca;
}
