/** Un valor con resorte: persigue su meta y se pasa un poco */
export class Resorte {
  velocidad = 0;
  meta: number;

  constructor(
    public valor = 0,
    private fuerza = 130,
    private freno = 9
  ) {
    this.meta = valor;
  }

  /** Lo deja quieto en ese valor */
  poner(valor: number) {
    this.valor = valor;
    this.meta = valor;
    this.velocidad = 0;
  }

  paso(dt: number) {
    this.velocidad += ((this.meta - this.valor) * this.fuerza - this.velocidad * this.freno) * dt;
    this.valor += this.velocidad * dt;
  }
}
