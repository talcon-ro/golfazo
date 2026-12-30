/* Los colores que puede elegir cada jugador: suaves, para que no cansen la vista, y todos más claros que cualquier piso,
   para que ninguno se pierda. Si cambiás uno, que siga siendo claro */

/** Nombre y color de la pelota. El orden no se cambia: se guarda el número */
export const COLORES: [string, string][] = [
  ['Rojo', '#ec7f76'],
  ['Azul', '#7ea8f4'],
  ['Amarillo', '#f2d25c'],
  ['Verde', '#6fcf8c'],
  ['Violeta', '#b897f0'],
  ['Naranja', '#f3a45c'],
  ['Rosa', '#f3a0cc'],
  ['Blanco', '#e6e8ef']
];
/** Los mismos, un poco más claros, para la estela y las partículas de cada jugador */
export const VIVO = ['#e87a72', '#76a3ee', '#eed27a', '#7bcb90', '#b295e4', '#eeac76', '#eeabd0', '#eef3fa'];
/** Colores fuertes, solo para lo que pasa lejos de la cancha: globos y avionetas */
export const DE_FIESTA = [
  '#ff2e2a',
  '#2468ff',
  '#ffcc0a',
  '#14c23f',
  '#a02fff',
  '#ff7a0a',
  '#ff62c4',
  '#e6e8ef'
];
