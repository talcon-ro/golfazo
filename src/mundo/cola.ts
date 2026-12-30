/* Una lista que siempre entrega primero el valor más chico */

/** Lista que siempre entrega primero el más chico */
export class ColaOrdenada {
  private readonly l: [number, number][] = [];
  get vacia() {
    return !this.l.length;
  }

  poner(valor: number, dato: number) {
    const l = this.l;
    let k = l.length;
    l.push([valor, dato]);
    while (k) {
      const p = (k - 1) >> 1;
      if (l[p][0] <= valor) {
        break;
      }

      l[k] = l[p];
      k = p;
    }

    l[k] = [valor, dato];
  }

  sacar(): [number, number] {
    const l = this.l;
    const primero = l[0];
    const u = l.pop()!;
    if (!l.length) {
      return primero;
    }

    let k = 0;
    for (let h = 1; h < l.length; h = 2 * k + 1) {
      if (h + 1 < l.length && l[h + 1][0] < l[h][0]) {
        h++;
      }

      if (l[h][0] >= u[0]) {
        break;
      }

      l[k] = l[h];
      k = h;
    }

    l[k] = u;
    return primero;
  }
}
