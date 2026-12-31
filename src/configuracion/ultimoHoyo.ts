/* Los números de Último Hoyo, el modo donde cada uno defiende su hoyo. Están todos acá porque el equilibrio depende de
   todos a la vez: después de cambiar uno, `npm run equilibrio` juega cientos de partidas entre bots y dice si algún
   personaje, algún objeto o alguna esquina quedó con ventaja.
   Las distancias van en metros de la cancha y los tiempos en segundos. */

/** Una partida tiene que durar unos 3 minutos. No hay límite de tiempo, porque solo se gana embocando: lo que hace que
    termine rápido es que cada vez queda menos defendiendo los hoyos, hasta que ellos mismos se llevan a las pelotas */
export const TIEMPOS = {
  /** Desde acá los guardianes que caen no vuelven, y los escudos se van abriendo aunque sigan en pie */
  RECTA_FINAL: 150,
  /** Desde acá nada los defiende (caen los guardianes que quedaban y no queda ningún escudo), y cada pelota se va yendo
      sola hacia el hoyo enemigo: gana quien llega primero */
  SIN_DEFENSAS: 210
};

export const PELEA = {
  /** Desde esta rapidez un choque saca un corazón */
  GOLPE_FUERTE: 3.6,
  /** Cuánto rebotan dos pelotas al chocar: 1 conserva todo */
  REBOTE: 0.86,
  /** Después de un golpe, por un ratito no se puede recibir otro */
  RESPIRO: 1.1,
  /** Lo que tarda en volver quien se quedó sin corazones */
  VUELVE: 4,
  /** Y al volver, cuánto dura la protección */
  PROTEGIDO: 1.6,
  /** La tapa de repuesto salva el hoyo y lo deja cerrado estos segundos */
  TAPADO: 3,
  /** En su base recupera un corazón cada tantos segundos */
  CURA: 2.5,
  /** Hasta dónde llega la base, contando desde la salida: ahí se cura y se compra */
  RADIO_BASE: 4.2,
  /** Más despacio que esto ya se puede volver a tirar, sin esperar a que frene del todo */
  YA_PUEDE_TIRAR: 1.6,
  /** Y recién a los tantos segundos del tiro anterior */
  ENTRE_TIROS: 0.45
};

/** Funciona como la torre de un MOBA: elige un blanco y no lo suelta hasta que se va o se queda sin vida. Quien llegó
    primero recibe primero; si no hay nadie desde antes, las bochitas van antes que las pelotas */
export const GUARDIAN = {
  VIDA: 80,
  /** Lo que le saca el choque de una pelota, y con una habilidad de ataque: todos los personajes tienen alguna */
  GOLPE_DE_PELOTA: 2,
  GOLPE_CON_HABILIDAD: 4,
  /** Desde esta rapidez el choque le duele */
  LE_DUELE: 3,
  /** Después de un choque, por un ratito no le duele otro */
  RESPIRO: 0.8,
  RADIO: 0.62,
  /** El círculo que vigila */
  ALCANCE: 4.6,
  /** Lo que tarda en apuntarle a un blanco nuevo, y después entre un disparo y otro. Cada disparo a la misma pelota saca
      un corazón */
  APUNTA: 0.7,
  ENTRE_DISPAROS: 1,
  /** Lo que tarda en levantarse. Mientras tanto el escudo está abierto */
  CAIDO: 9,
  /** Con qué parte de la vida vuelve */
  VUELVE_CON: 0.6
};

export const ESCUDO = {
  RADIO: 1.15,
  GROSOR: 0.12,
  /** Como el nexo de un MOBA: mientras el guardián está en pie, el hoyo está cerrado del todo. Cuando cae se abre un
      hueco que gira, y hay que acertarle. Es la mitad de la abertura, en radianes: 0.45 son unos 50 grados en total */
  HUECO: 0.45,
  /** Radianes por segundo */
  GIRO: 1.1
};

/** Los minions: pelotitas que ruedan solas hacia el hoyo de un rival */
export const BOCHITAS = {
  PRIMERA: 6,
  /** Segundos entre tandas: [desde cuándo, cada cuánto]. Cada vez vienen más seguido */
  CADA: [
    [0, 15],
    [90, 13],
    [165, 10]
  ],
  POR_TANDA: 3,
  /** Cada tantas tandas viene además una grande */
  GRANDE_CADA: 3,
  /** Metros entre una y la siguiente */
  SEPARACION: 0.75,
  RADIO: 0.17,
  RADIO_GRANDE: 0.27,
  /** Golpes que aguanta cada una */
  VIDA: 1,
  VIDA_GRANDE: 2,
  RAPIDEZ: 1.9,
  /** Con esta rapidez alcanza para pegarle a una */
  SE_REVIENTA: 1.2,
  /** Parte de la velocidad que pierde la pelota por cada una */
  FRENA: 0.06,
  /** Dos tandas que se cruzan se traban, y a los tantos segundos se anulan solas */
  PELEAN: 5,
  /** Al llegar al guardián se quedan ahí, y cada tantos segundos cada una le saca 1 de vida (la grande, 2) */
  PEGA_CADA: 1.5
};

/** En monedas. Lo que más rinde son las bochitas; sacar a un rival es un extra */
export const PREMIOS = {
  INICIAL: 20,
  BOCHITA: 10,
  BOCHITA_GRANDE: 20,
  RIVAL: 15,
  GUARDIAN: 25,
  ELIMINAR: 40
};

/** Cuántos objetos se pueden llevar */
export const MAX_OBJETOS = 3;
