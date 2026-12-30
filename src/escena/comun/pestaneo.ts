/* El pestañeo de todos los que tienen cara. Como el de verdad: se cierran rápido, quedan así un instante y se abren más
   despacio. Cada personaje lleva su cuenta en segundos: lo que falta para el próximo, y en negativo mientras pestañea */

const SE_CIERRA = 0.07;
const CERRADO = 0.04;
const SE_ABRE = 0.18;
const DURA = SE_CIERRA + CERRADO + SE_ABRE;

/** Arranca y frena de a poco. t: de 0 a 1 */
const suave = (t: number) => t * t * (3 - 2 * t);

/** Pasa el tiempo. Devuelve la cuenta nueva: cuando termina un pestañeo, sortea cuánto falta para el otro */
export function contarPestaneo(falta: number, dt: number): number {
  const queda = falta - dt;
  if (queda > -DURA) {
    return queda;
  }

  // cada tanto, dos seguidos
  return Math.random() < 0.18 ? 0.09 : 1.8 + Math.random() * 3.8;
}

/** Cuánto están cerrados los ojos: 0 = abiertos, 1 = cerrados */
export function cierreDeOjos(falta: number): number {
  const lleva = -falta;
  if (lleva <= 0 || lleva >= DURA) {
    return 0;
  }

  if (lleva < SE_CIERRA) {
    return suave(lleva / SE_CIERRA);
  }

  return 1 - suave(Math.max(0, lleva - SE_CIERRA - CERRADO) / SE_ABRE);
}
