/* Cómo cuenta una prueba si algo anda o no */

/** Escribe ✓ o ✗ y qué se comprobó. Con un solo ✗, la prueba entera falla */
export function comprobar(ok: boolean, texto: string) {
  console.log(`${ok ? '✓' : '✗'} ${texto}`);
  if (!ok) {
    process.exitCode = 1;
  }
}

/** Comprueba que no se haya anotado ningún problema. Si hay, muestra los primeros.
    ademas: otra condición que también se tiene que cumplir */
export function sinProblemas(problemas: string[], texto: string, ademas = true) {
  const distintos = [...new Set(problemas)].slice(0, 8).join('; ');
  const detalle = problemas.length ? ` | MAL ${problemas.length}: ${distintos}` : '';
  comprobar(!problemas.length && ademas, texto + detalle);
}
