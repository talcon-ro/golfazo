/** Lo próximo que va a pasar solo: pasar de hoyo, abrir la tabla… Hay una sola cosa a la vez */
let pendiente: { falta: number; hacer: () => void } | null = null;

/** Hace algo dentro de unos segundos de juego. Con una ventana abierta el tiempo no corre, salvo en línea */
export function programar(segundos: number, hacer: () => void) {
  pendiente = { falta: segundos, hacer };
}
/** Ya no va a pasar */
export function cancelarLoProgramado() {
  pendiente = null;
}
/** Descuenta el tiempo, y cuando llega la hora lo hace */
export function correrLoProgramado(dt: number) {
  if (!pendiente) {
    return;
  }

  pendiente.falta -= dt;
  if (pendiente.falta <= 0) {
    const { hacer } = pendiente;
    pendiente = null;
    hacer();
  }
}
