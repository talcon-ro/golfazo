/* Cuánto brillan las cosas. Cambiá un número y se nota en todas las canchas */

/** Lo que queda del brillo de cada superficie, para no cansar la vista: 1 = todo, 0 = nada.
    El metal lo conserva entero: una copa sin brillo no parece una copa */
export const BRILLO = {
  /** qué tan lisas son las superficies: con menos, la mancha de luz del sol se abre y se apaga */
  pulido: 0.55,
  /** cuánto se ve el cielo reflejado en pisos, paredes y objetos */
  reflejo: 0.5,
  /** la capa transparente que llevan las pelotas y los botones */
  laca: 0.5
};

/** Cuánto se nota la sombra del sol para quien lo prende en Ajustes: 0 = nada, 1 = entera. Es suave, para que no moleste al
    jugar. De entrada el sol está apagado (juego/preferencias.ts): la cancha se lee mejor y el juego corre más liviano */
export const SOMBRA_DEL_SOL = 0.32;

/** Todos los pisos tienen como mucho esta claridad (0 = negro, 1 = blanco), y todas las pelotas son bastante más claras:
    así se distinguen por igual, sea cual sea la cancha y el color. Vale también para los mapas del creador */
export const PISO = {
  claridad: 0.165,
  /** cuánto más se oscurecen los rojos y naranjas: la pelota roja es la menos clara de todas, y ahí se perdería */
  calidos: 0.25,
  /** cuánto se le llena el color a un piso que hubo que oscurecer, para que no quede gris */
  llenar: 0.85
};

/** La pelota va satinada, como una de golf de verdad: así se ven su forma y su color, y no una mancha blanca */
export const PELOTA = {
  /** 0 = espejo, 1 = tiza. Es lo mínimo: las que ya son ásperas, como la de tenis, siguen igual */
  aspereza: 0.72,
  /** cuánto queda de la capa brillosa que tienen algunas de otros deportes: 1 = toda, 0 = nada */
  laca: 0.15,
  /** luz propia: lo justo para que no se pierda en la sombra ni de noche */
  luz: 0.12,
  /** hacia el borde se va oscureciendo de a poco, como todo lo redondo: eso la separa del piso. 0 = nada, 1 = negro */
  volumen: 0.5,
  /** y arriba recibe un poco más de luz */
  luzDeArriba: 0.16,
  /** en las canchas de dibujito, cuánto más vivo va su color */
  viveza: 0.05,
  /** la mancha en el piso que dice dónde va a caer, cuando vuela. tamano: en radios de pelota */
  alVolar: { fuerza: 0.34, tamano: 1.7 }
};

/** Los retoques del cuadro terminado. Son suaves a propósito: 0 = sin retoque.
    Las canchas de dibujito no los llevan, porque tienen su propio acabado, y el creador de mapas tampoco */
export const RETOQUES = {
  /** esquinas apenas más oscuras, para llevar la mirada al centro */
  esquinas: 0.12,
  /** separa un poco lo claro de lo oscuro */
  contraste: 0.24,
  /** sombras hacia el azul y luces hacia el amarillo, como a la tarde. En la Bahía no va: le sacaría lo fresco */
  calidez: 0.01,
  /** les baja la fuerza a los colores chillones. A los que ya son tranquilos no los toca */
  serenar: 0.5,
  /** baja lo casi blanco, para que nada encandile */
  sinEncandilar: 0.4,
  /** afina los bordes de las cosas. Se nota más cuando se dibuja a menos resolución */
  nitidez: 0.35,
  /** la sombra donde dos cosas se tocan, en los gráficos que la llevan */
  contacto: 0.55,
  /** el halo de lo que brilla */
  resplandor: 0.14
};
