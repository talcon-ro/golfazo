/* Una página de mentira, para probar sin navegador lo que pasa entre un toque y el juego.
   Hay que importarla antes que nada de src/juego: algunos archivos buscan sus botones apenas se cargan */

/** Un elemento que acepta todo lo que se le pida y no hace nada */
const elemento: unknown = new Proxy(() => {}, {
  get: (_, clave) => (clave === Symbol.toPrimitive ? () => '' : elemento),
  set: () => true,
  apply: () => elemento
});
Object.assign(globalThis, { window: {}, document: elemento, addEventListener: () => {} });
