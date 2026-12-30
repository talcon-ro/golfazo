/* Cuánto brillan las cosas. Cambiá un número y se nota en todas las canchas */

/** Lo que queda del brillo mientras se juega, para no cansar la vista: 1 = todo, 0 = nada.
    En el menú va siempre todo, y el metal lo conserva: una copa sin brillo no parece una copa */
export const BRILLO_JUGANDO = {
  /** qué tan lisas son las superficies: con menos, la mancha de luz del sol se abre y se apaga */
  pulido: 0.55,
  /** cuánto se ve el cielo reflejado en pisos, paredes y objetos */
  reflejo: 0.5,
  /** la capa transparente que llevan las pelotas y los botones */
  laca: 0.5
};

/** Los retoques del cuadro terminado mientras se juega. Son suaves a propósito: 0 = sin retoque.
    El menú y las canchas de dibujito no los llevan, porque tienen su propio acabado */
export const RETOQUES = {
  /** esquinas apenas más oscuras, para llevar la mirada al centro */
  esquinas: 0.12,
  /** separa un poco lo claro de lo oscuro */
  contraste: 0.13,
  /** sombras hacia el azul y luces hacia el amarillo, como a la tarde. En la Bahía no va: le sacaría lo fresco */
  calidez: 0.01,
  /** baja lo casi blanco, para que nada encandile */
  sinEncandilar: 0.4
};
