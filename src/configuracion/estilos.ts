/* Los estilos del juego (Ajustes → Video → Estilo): de lo más juguetón a lo más serio. Cambian todo lo que se ve, también
   el menú. El aspecto de los paneles está en src/estilos/sobrio.css. No tienen que ver con los niveles de gráficos */

export interface AspectoDeEstilo {
  /** cuánto color queda: 1 = todo, 0 = blanco y negro. Las pelotas conservan el suyo, para poder distinguirlas */
  color: number;
  /** la gente del fondo, las criaturas que vuelan y las caritas */
  personajes: boolean;
  /** el confeti y las sorpresas del cielo. Sin ellas queda el tiempo: luna, estrellas fugaces, lluvia y nieve */
  fiesta: boolean;
}

export const ESTILOS = {
  normal: { color: 1, personajes: true, fiesta: true },
  sobrio: { color: 0.62, personajes: false, fiesta: true },
  muySobrio: { color: 0.32, personajes: false, fiesta: false }
} satisfies Record<string, AspectoDeEstilo>;

export type Estilo = keyof typeof ESTILOS;
