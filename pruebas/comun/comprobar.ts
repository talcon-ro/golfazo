/** Muestra una comprobación. Si alguna no se cumple, la prueba entera falla */
export function comprobar(ok: boolean, texto: string) {
  console.log(`${ok ? '✓' : '✗'} ${texto}`);
  if (!ok) {
    process.exitCode = 1;
  }
}
