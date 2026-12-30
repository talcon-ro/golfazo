/* Los estilos del juego (Ajustes → Video → Estilo): de lo más cuqui a lo menos cuqui. Cambian todo lo que se ve, también el
   menú, pero los tres son coloridos: ninguno tiene que quedar gris ni triste. El aspecto de los paneles está en
   src/estilos/menosCuqui.css. No tienen que ver con los niveles de gráficos */

/** Lo que cambia de un estilo a otro */
export interface AspectoDeEstilo {
  /** cuánto color queda: 1 = todo. Las pelotas conservan el suyo, para poder distinguirlas */
  color: number;
  /** la gente del fondo, las criaturas que vuelan y las caritas */
  personajes: boolean;
  /** el confeti y las sorpresas del cielo. Sin ellas queda el tiempo: luna, estrellas fugaces, lluvia y nieve */
  fiesta: boolean;
}

/** Los estilos que se pueden elegir */
export const ESTILOS = {
  normal: { color: 1, personajes: true, fiesta: true },
  menosCuqui: { color: 0.94, personajes: false, fiesta: true },
  nadaCuqui: { color: 0.86, personajes: false, fiesta: false }
} satisfies Record<string, AspectoDeEstilo>;

export type Estilo = keyof typeof ESTILOS;
