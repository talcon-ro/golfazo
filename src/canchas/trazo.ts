/* Las herramientas para dibujar un hoyo con pocas palabras.

   Hay dos maneras, y se pueden mezclar:
   - Por losas: se dice dónde va cada pedazo de piso, en coordenadas (x, v) de la cancha.
   - Con el lápiz: avanza por el recorrido, dobla, sube, y va dejando piso atrás.

   Cada función devuelve el mismo Trazo, así se escriben una detrás de la otra:

     hoyo('Mi hoyo', 3, t => t.losa(-2, 0, 2, 10).pon({ hoyos: [[0, 8]] })) */

import { GRADO } from '../comun/numeros';
import type { DatosHoyo, Piso } from './tipos';

type Punto = [x: number, v: number];

interface OpcionesDeSendero {
  ancho?: number;
  /** Altura de cada punta */
  alturas?: [number, number];
  apoyo?: [number, number];
  color?: string;
}

interface OpcionesDeHondonada {
  /** las puntas de afuera, como en losa */
  cortes?: number[];
  /** el del piso hundido: de otro tono se nota de lejos */
  color: string;
  /** cuánto baja */
  hondo?: number;
}

/** Tres decimales alcanzan, y así los datos quedan cortos */
const redondear = (n: number) => Math.round(n * 1000) / 1000;

/** Las cuatro puntas de un cuadrado con centro en (x, v). medio: la mitad de su lado */
const cuadrado = (x: number, v: number, medio: number): Punto[] => [
  [x - medio, v - medio],
  [x + medio, v - medio],
  [x + medio, v + medio],
  [x - medio, v + medio]
];

/** Número de cada aspecto de obstáculo: el orden es el de ASPECTOS, en escena/adornos/aspectos.ts */
export const ASPECTO: Record<string, number> = {
  sofa: 1,
  auto: 2,
  mesa: 3,
  pupitre: 4,
  colectivo: 5,
  rosquillas: 6,
  tele: 7,
  tablero: 8,
  cerco: 9,
  barriles: 10,
  armarios: 11,
  mostrador: 12,
  pez: 13,
  regalo: 14,
  trencito: 15,
  hogar: 16,
  muneco: 17,
  expendedora: 18,
  tren: 19,
  daruma: 20,
  puesto: 21
};
/** El aspecto va al final de los datos del obstáculo, y solo si tiene uno */
const conAspecto = (aspecto?: string): [number?] => (aspecto ? [ASPECTO[aspecto]] : []);

/**
 * El lápiz. Todo lo que se ubica con (s, l) se cuenta desde donde está parado y hacia donde mira:
 * s = cuánto hacia adelante (negativo: hacia atrás, sobre lo ya dibujado) y l = cuánto hacia la derecha.
 */
export class Trazo {
  /** Dónde está el lápiz, a qué altura y hacia dónde mira, en grados: 90 = hacia adelante, 0 = hacia la derecha */
  private x = 0;
  private v = 0;
  private altura = 0;
  private rumbo = 90;
  /** Si lo que se dibuja queda sin pared a los costados */
  private sinCostados = false;

  /** Lo dibujado hasta ahora */
  datos: DatosHoyo = {
    nombre: '',
    par: 3,
    salida: [0, 1.6],
    hoyos: [],
    pisos: [],
    abiertos: [],
    muros: [],
    cajas: [],
    bumpers: [],
    trampolines: [],
    ventiladores: [],
    aspas: [],
    portales: [],
    impulsos: [],
    moviles: [],
    bloques: [],
    enlaces: []
  };

  constructor(private anchoDelCamino = 4.4) {}

  /** Pasa un lugar visto desde el lápiz (s, l) a coordenadas de la cancha (x, v) */
  lugar(s: number, l: number): Punto {
    const coseno = Math.cos(this.rumbo * GRADO);
    const seno = Math.sin(this.rumbo * GRADO);
    return [redondear(this.x + coseno * s + seno * l), redondear(this.v + seno * s - coseno * l)];
  }

  private agregarPiso(puntas: Punto[], alturas: number[]) {
    this.datos.pisos.push({ p: puntas.flat(), h: alturas });
    return this;
  }

  private quitarPared(desde: Punto, hasta: Punto) {
    this.datos.abiertos!.push([...desde, ...hasta]);
  }

  /** Un tramo de camino. puntas: atrás a la izquierda, atrás a la derecha, adelante a la derecha y adelante a la izquierda */
  private agregarTramo(puntas: [Punto, Punto, Punto, Punto], atras: number, adelante: number) {
    this.agregarPiso(puntas, [atras, atras, adelante, adelante]);
    if (this.sinCostados) {
      this.quitarPared(puntas[1], puntas[2]);
      this.quitarPared(puntas[3], puntas[0]);
    }
  }

  /* ---- Con el lápiz: el recorrido ---- */

  ancho(ancho: number) {
    this.anchoDelCamino = ancho;
    return this;
  }

  /** Desde acá los costados quedan sin pared (true) o con pared (false) */
  cornisa(si = true) {
    this.sinCostados = si;
    return this;
  }

  /** Tramo derecho. sube: cuánto más alto termina */
  recto(largo: number, sube = 0) {
    const medio = this.anchoDelCamino / 2;
    this.agregarTramo(
      [this.lugar(0, -medio), this.lugar(0, medio), this.lugar(largo, medio), this.lugar(largo, -medio)],
      this.altura,
      this.altura + sube
    );
    this.ir(...this.lugar(largo, 0));
    this.altura += sube;
    return this;
  }

  /** Tramo de otro ancho, sin cambiar el del camino; corrido l hacia la derecha */
  sala(largo: number, ancho: number, l = 0) {
    const anchoDeAntes = this.anchoDelCamino;
    this.ir(...this.lugar(0, l));
    this.ancho(ancho).recto(largo).ancho(anchoDeAntes);
    return this.ir(...this.lugar(0, -l));
  }

  /** Curva: con grados > 0 dobla a la derecha. radio: hasta el centro del camino */
  curva(grados: number, radio: number, sube = 0) {
    const lado = Math.sign(grados);
    const medio = this.anchoDelCamino / 2;
    const gajos = Math.max(2, Math.round(Math.abs(grados) / 11.25));
    const [centroX, centroV] = this.lugar(0, lado * radio);
    const inicio = this.rumbo + lado * 90;
    const enElArco = (distancia: number, gajo: number): Punto => {
      const angulo = (inicio - (grados * gajo) / gajos) * GRADO;
      return [
        redondear(centroX + distancia * Math.cos(angulo)),
        redondear(centroV + distancia * Math.sin(angulo))
      ];
    };

    for (let i = 0; i < gajos; i++) {
      this.agregarTramo(
        [
          enElArco(radio - medio, i),
          enElArco(radio + medio, i),
          enElArco(radio + medio, i + 1),
          enElArco(radio - medio, i + 1)
        ],
        this.altura + (sube * i) / gajos,
        this.altura + (sube * (i + 1)) / gajos
      );
    }

    this.ir(...enElArco(radio, gajos));
    this.rumbo -= grados;
    this.altura += sube;
    return this;
  }

  /** Esquina de 90° (1 = a la derecha, -1 = a la izquierda), con la punta de afuera cortada para hacer banda.
      El camino sigue con el ancho nuevo */
  esquina(lado: 1 | -1, corte = 2, anchoNuevo = this.anchoDelCamino) {
    const afuera = (-this.anchoDelCamino / 2) * lado;
    const adentro = -afuera;
    const cortado = Math.min(corte, this.anchoDelCamino - 0.4, anchoNuevo - 0.4);
    const puntas = [this.lugar(0, afuera), this.lugar(0, adentro), this.lugar(anchoNuevo, adentro)];
    if (cortado > 0) {
      puntas.push(this.lugar(anchoNuevo, afuera + cortado * lado), this.lugar(anchoNuevo - cortado, afuera));
    } else {
      puntas.push(this.lugar(anchoNuevo, afuera));
    }

    this.agregarPiso(
      puntas,
      puntas.map(() => this.altura)
    );
    this.ir(...this.lugar(anchoNuevo / 2, adentro));
    this.rumbo -= 90 * lado;
    this.anchoDelCamino = anchoNuevo;
    return this;
  }

  /** Piso redondo que empieza donde está el lápiz */
  disco(radio: number, lados = 20) {
    const [centroX, centroV] = this.lugar(radio * 0.96, 0);
    const puntas = Array.from({ length: lados }, (_, i): Punto => {
      const angulo = ((i + 0.5) * 2 * Math.PI) / lados;
      return [redondear(centroX + radio * Math.cos(angulo)), redondear(centroV + radio * Math.sin(angulo))];
    });
    return this.agregarPiso(
      puntas,
      puntas.map(() => this.altura)
    );
  }

  /** Cambia la altura de golpe */
  escalon(sube: number) {
    this.altura += sube;
    return this;
  }

  /** Lleva el lápiz a un punto de la cancha, sin dibujar */
  ir(x: number, v: number, rumbo = this.rumbo, altura = this.altura) {
    this.x = x;
    this.v = v;
    this.rumbo = rumbo;
    this.altura = altura;
    return this;
  }

  /** Lleva el lápiz a otro lugar visto desde donde está, sin dibujar */
  mueve(s: number, l: number, gira = 0) {
    this.ir(...this.lugar(s, l));
    this.rumbo -= gira;
    return this;
  }

  /* ---- Por losas: coordenadas (x, v) de la cancha, sin mover el lápiz ---- */

  /** Losa entre dos esquinas opuestas.
      cortes: cuánto se corta cada punta, en orden: abajo izquierda, abajo derecha, arriba derecha y arriba izquierda */
  losa(x0: number, v0: number, x1: number, v1: number, altura = 0, cortes: number[] = []) {
    const [a = 0, b = 0, c = 0, d = 0] = cortes;
    return this.planta(
      [
        ...(a ? [x0, v0 + a, x0 + a, v0] : [x0, v0]),
        ...(b ? [x1 - b, v0, x1, v0 + b] : [x1, v0]),
        ...(c ? [x1, v1 - c, x1 - c, v1] : [x1, v1]),
        ...(d ? [x0 + d, v1, x0, v1 - d] : [x0, v1])
      ],
      altura
    );
  }

  /** Losa de cualquier forma. contorno: x, v, x, v… */
  planta(contorno: number[], altura = 0) {
    this.datos.pisos.push({
      p: contorno.map(redondear),
      h: Array.from({ length: contorno.length / 2 }, () => altura)
    });
    return this;
  }

  /** Rampa entre dos esquinas opuestas: sube hacia adelante, o hacia la derecha con eje 'x' */
  cuesta(
    x0: number,
    v0: number,
    x1: number,
    v1: number,
    alturaInicial: number,
    alturaFinal: number,
    eje: 'v' | 'x' = 'v'
  ) {
    const [a, b] = [alturaInicial, alturaFinal];
    this.datos.pisos.push({
      p: [x0, v0, x1, v0, x1, v1, x0, v1],
      h: eje === 'v' ? [a, a, b, b] : [a, b, b, a]
    });
    return this;
  }

  /** Sendero angosto y sin pared entre dos puntos: un atajo sobre el vacío.
      apoyo: para qué lado corre el borde donde se apoya cada punta, en grados: 0 = hacia la derecha, 90 = hacia adelante */
  sendero(
    desde: Punto,
    hasta: Punto,
    { ancho = 1.1, alturas = [0, 0], apoyo = [0, 0], color = '' }: OpcionesDeSendero = {}
  ) {
    const rumbo = Math.atan2(hasta[1] - desde[1], hasta[0] - desde[0]);
    // si la punta no cae derecha sobre el borde, el corte queda más largo que el ancho
    const punta = ([x, v]: Punto, grados: number): [izquierda: Punto, derecha: Punto] => {
      const medio = ancho / 2 / Math.sin(rumbo - grados * GRADO);
      const [dx, dv] = [Math.cos(grados * GRADO) * medio, Math.sin(grados * GRADO) * medio];
      return [
        [redondear(x - dx), redondear(v - dv)],
        [redondear(x + dx), redondear(v + dv)]
      ];
    };

    const [atrasIzquierda, atrasDerecha] = punta(desde, apoyo[0]);
    const [adelanteIzquierda, adelanteDerecha] = punta(hasta, apoyo[1]);
    this.quitarPared(atrasDerecha, adelanteDerecha);
    this.quitarPared(adelanteIzquierda, atrasIzquierda);
    this.datos.pisos.push({
      p: [atrasIzquierda, atrasDerecha, adelanteDerecha, adelanteIzquierda].flat(),
      h: [alturas[0], alturas[0], alturas[1], alturas[1]],
      ...(color ? { c: color } : {})
    });
    return this;
  }

  /** Losa con un pozo en el medio. pozo: x, v, x, v…, de cualquier forma sin entradas.
      Un piso no puede tener agujeros, así que se arma con dos: uno a cada lado, unidos por la punta de
      abajo y la de arriba del pozo */
  marco(x0: number, v0: number, x1: number, v1: number, pozo: number[], altura = 0, cortes: number[] = []) {
    const [a = 0, b = 0, c = 0, d = 0] = cortes;
    const { izquierda, derecha } = partirPozo(pozo);
    const abajo = derecha[0];
    const arriba = derecha[derecha.length - 1];
    return this.planta(
      [
        ...[abajo[0], v0],
        ...(b ? [x1 - b, v0, x1, v0 + b] : [x1, v0]),
        ...(c ? [x1, v1 - c, x1 - c, v1] : [x1, v1]),
        ...[arriba[0], v1],
        ...[...derecha].reverse().flat()
      ],
      altura
    ).planta(
      [
        ...(a ? [x0, v0 + a, x0 + a, v0] : [x0, v0]),
        ...[abajo[0], v0],
        ...izquierda.flat(),
        ...[arriba[0], v1],
        ...(d ? [x0 + d, v1, x0, v1 - d] : [x0, v1])
      ],
      altura
    );
  }

  /** Losa con un rectángulo hundido en el medio: [x0, v0, x1, v1]. De ahí se sale con un saltador */
  hondonada(
    x0: number,
    v0: number,
    x1: number,
    v1: number,
    [a, b, c, d]: [number, number, number, number],
    { cortes, color, hondo = 1.2 }: OpcionesDeHondonada
  ) {
    const agujero = [a, b, c, b, c, d, a, d];
    return this.marco(x0, v0, x1, v1, agujero, 0, cortes).pintado(color, trazo =>
      trazo.losa(a, b, c, d, -hondo)
    );
  }

  /** Losa con una loma cuadrada en (x, v): la copa va arriba, y la pelota que no llega o se pasa vuelve a bajar */
  loma(
    x0: number,
    v0: number,
    x1: number,
    v1: number,
    x: number,
    v: number,
    altura = 0,
    sube = 0.6,
    cima = 1.1,
    falda = 1.5,
    cortes?: number[]
  ) {
    const alPie = cuadrado(x, v, cima + falda).flat();
    return this.marco(x0, v0, x1, v1, alPie, altura, cortes).monte(x, v, altura, sube, cima, falda);
  }

  /** La loma sola, para el agujero de un marco. cima: medio lado de la parte plana de arriba. falda: largo de la ladera */
  monte(x: number, v: number, altura: number, sube: number, cima: number, falda: number) {
    const alPie = cuadrado(x, v, cima + falda);
    const arriba = cuadrado(x, v, cima);
    const alturaDeLaCima = altura + sube;
    this.losa(x - cima, v - cima, x + cima, v + cima, alturaDeLaCima);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      this.datos.pisos.push({
        p: [...alPie[i], ...alPie[j], ...arriba[j], ...arriba[i]].map(redondear),
        h: [altura, altura, alturaDeLaCima, alturaDeLaCima]
      });
    }

    return this;
  }

  /** Los pisos que se dibujen ahí adentro están, pero no se ven */
  fantasma(dibujar: (trazo: Trazo) => void) {
    return this.conPisos({ i: true }, dibujar);
  }

  /** Los que se dibujen ahí adentro no están: tienen las mismas paredes que uno fantasma, pero la pelota se cae */
  falso(dibujar: (trazo: Trazo) => void) {
    return this.conPisos({ n: true }, dibujar);
  }

  /** Los pisos que se dibujen ahí adentro están congelados */
  helado(dibujar: (trazo: Trazo) => void) {
    return this.conPisos({ f: true }, dibujar);
  }

  /** Los pisos que se dibujen ahí adentro llevan ese color */
  pintado(color: string, dibujar: (trazo: Trazo) => void) {
    return this.conPisos({ c: color }, dibujar);
  }

  private conPisos(cambio: Partial<Piso>, dibujar: (trazo: Trazo) => void) {
    const yaEstaban = this.datos.pisos.length;
    dibujar(this);
    this.datos.pisos.slice(yaEstaban).forEach(piso => Object.assign(piso, cambio));
    return this;
  }

  /** Deja sin pared los cuatro lados de un rectángulo: un pozo abierto en el piso, o una isla sin bordes */
  borde(x0: number, v0: number, x1: number, v1: number) {
    this.datos.abiertos!.push([x0, v0, x1, v0], [x1, v0, x1, v1], [x1, v1, x0, v1], [x0, v1, x0, v0]);
    return this;
  }

  /** Pisos ya escritos con el formato de los datos, para una forma que no sale de otra manera */
  crudo(...pisos: Piso[]) {
    this.datos.pisos.push(...pisos);
    return this;
  }

  /** Suma objetos en coordenadas de la cancha, con el mismo formato de DatosHoyo: las listas se agregan
      a lo que había y lo demás lo reemplaza */
  pon(objetos: Partial<DatosHoyo>) {
    const datos = this.datos as unknown as Record<string, unknown>;
    for (const [clave, valor] of Object.entries(objetos)) {
      const lista = datos[clave] ?? [];
      const seSuma = Array.isArray(valor) && Array.isArray(lista) && clave !== 'salida';
      datos[clave] = seSuma ? [...lista, ...valor] : valor;
    }

    return this;
  }

  /* ---- Con el lápiz: los objetos ---- */

  hoyo(s: number, l = 0) {
    this.datos.hoyos.push(this.lugar(s, l));
    return this;
  }

  /** Cajas sorpresa "?" */
  bloques(...lugares: [s: number, l: number][]) {
    this.datos.bloques!.push(...lugares.map(([s, l]) => this.lugar(s, l)));
    return this;
  }

  bumper(...lugares: [s: number, l: number][]) {
    this.datos.bumpers!.push(...lugares.map(([s, l]) => this.lugar(s, l)));
    return this;
  }

  /** Obstáculo macizo. aspecto: un nombre de ASPECTO, o nada para que sea liso */
  caja(s: number, l: number, ancho = 1.2, largo = 1.2, alto = 0.8, gira = 0, aspecto?: string) {
    const giro = this.rumbo - 90 - gira;
    this.datos.cajas!.push([...this.lugar(s, l), ancho, largo, alto, giro, ...conAspecto(aspecto)]);
    return this;
  }

  /** Pared suelta entre dos lugares */
  muro(s0: number, l0: number, s1: number, l1: number) {
    this.datos.muros!.push([...this.lugar(s0, l0), ...this.lugar(s1, l1)]);
    return this;
  }

  /** Ventilador. direccion: 0 = hacia adelante, 90 = hacia la izquierda, -90 = hacia la derecha */
  viento(s: number, l: number, direccion: number, largo: number, ancho: number, fuerza: number) {
    this.datos.ventiladores!.push([...this.lugar(s, l), this.rumbo + direccion, largo, ancho, fuerza]);
    return this;
  }

  /** Aspa giratoria. periodo: segundos por vuelta; negativo, gira para el otro lado. fase: de 0 a 1 */
  aspa(s: number, l: number, brazos: number, largo: number, periodo: number, fase = 0) {
    this.datos.aspas!.push([...this.lugar(s, l), brazos, largo, periodo, fase]);
    return this;
  }

  /** Acelerador. direccion: como en viento */
  impulso(s: number, l = 0, direccion = 0, largo = 2.2, ancho = 1.8) {
    this.datos.impulsos!.push([...this.lugar(s, l), this.rumbo + direccion, largo, ancho]);
    return this;
  }

  /** Bloque que va y viene. haciaElCostado y haciaAdelante: cuánto recorre. periodo: segundos de ida y vuelta */
  movil(
    s: number,
    l: number,
    ancho: number,
    largo: number,
    haciaElCostado: number,
    haciaAdelante: number,
    periodo: number,
    fase = 0,
    aspecto?: string
  ) {
    const [x, v] = this.lugar(s, l);
    const [finX, finV] = this.lugar(s + haciaAdelante, l + haciaElCostado);
    const alto = 0.8;
    this.datos.moviles!.push([
      ...([x, v, ancho, largo, alto, this.rumbo - 90] as const),
      ...([redondear(finX - x), redondear(finV - v), periodo, fase] as const),
      ...conAspecto(aspecto)
    ]);
    return this;
  }

  /* ---- Solo para la vista: no cambian el juego ---- */

  /** Colores propios de este hoyo */
  colores(piso: string, pared: string, obstaculos?: string) {
    this.datos.colores = { piso, pared, ...(obstaculos ? { obst: obstaculos } : {}) };
    return this;
  }

  /** Adorno a la altura del lápiz más sube. gira: 0 = mira hacia atrás, a quien juega; 90 = hacia la derecha */
  adorno(cual: string, s: number, l: number, gira = 0, sube = 0, tamano = 1, color = 0) {
    const altura = redondear(this.altura + sube);
    this.datos.adornos ??= [];
    this.datos.adornos.push([cual, ...this.lugar(s, l), altura, this.rumbo - 90 + gira, tamano, color]);
    return this;
  }

  /** Torre de fondo con la tapa a la altura del lápiz más sube, y adornos encima, ubicados desde su centro */
  lote(
    s: number,
    l: number,
    ancho: number,
    largo: number,
    sube: number,
    color: number,
    ...encima: [cual: string, l: number, s: number, gira?: number, tamano?: number, color?: number][]
  ) {
    const altura = redondear(this.altura + sube);
    this.datos.torres ??= [];
    this.datos.torres.push([...this.lugar(s, l), ancho, largo, altura, this.rumbo - 90, color]);
    for (const [cual, dl, ds, gira, tamano, colorDelAdorno] of encima) {
      this.adorno(cual, s + ds, l + dl, gira, sube, tamano, colorDelAdorno);
    }

    return this;
  }
}

/** Parte el contorno de un pozo en dos caminos que van de su punta de abajo a la de arriba: uno por cada lado */
function partirPozo(contorno: number[]) {
  const puntas: Punto[] = [];
  for (let i = 0; i < contorno.length; i += 2) {
    puntas.push([contorno[i], contorno[i + 1]]);
  }

  // si hay varias a la misma altura, gana la primera
  const masAbajo = puntas.reduce((mejor, [, v], i) => (v < puntas[mejor][1] - 1e-6 ? i : mejor), 0);
  const masArriba = puntas.reduce((mejor, [, v], i) => (v > puntas[mejor][1] + 1e-6 ? i : mejor), 0);
  const caminar = (paso: 1 | -1) => {
    const camino = [puntas[masAbajo]];
    for (let i = masAbajo; i !== masArriba;) {
      i = (i + paso + puntas.length) % puntas.length;
      camino.push(puntas[i]);
    }

    return camino;
  };

  const promedioX = (camino: Punto[]) => camino.reduce((suma, [x]) => suma + x, 0) / camino.length;
  const [uno, otro] = [caminar(1), caminar(-1)];
  return promedioX(uno) > promedioX(otro)
    ? { derecha: uno, izquierda: otro }
    : { derecha: otro, izquierda: uno };
}

/** Un hoyo entero: su nombre, su par y cómo se dibuja. ancho: el del camino al empezar */
export function hoyo(
  nombre: string,
  par: number,
  dibujar: (trazo: Trazo) => void,
  ancho?: number
): DatosHoyo {
  const trazo = new Trazo(ancho);
  dibujar(trazo);
  return { ...trazo.datos, nombre, par };
}
