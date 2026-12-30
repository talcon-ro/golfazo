/** Dos pasos que se dan desde muchos lugares. main.ts dice qué hace cada uno: así los archivos no se importan en círculo */
export const ir = {
  /** a la portada, dejando lo que se estaba haciendo. Está en pantallas/inicio.ts */
  alInicio: () => {},
  /** a lo que sigue cuando todos terminaron el hoyo. Está en alTerminarHoyo.ts */
  aLoQueSigue: () => {}
};
