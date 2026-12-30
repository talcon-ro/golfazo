/** Nicks de los bots: inventados, como de jugador, nunca nombres de persona. Hasta 9 letras: más largos se cortan en el celular */
const NICKS = [
  'xBochazo',
  'RobaHoyos',
  'NoScope18',
  'PixelRata',
  'Birdie404',
  'LagMaster',
  'GGolfito',
  'Turbito',
  'Rebotin_',
  'Lagarto77',
  'Zorrino64',
  'CapiVeloz',
  'ChoriXL',
  'YerbaMala',
  'Empanadix',
  'TeclaRota',
  'Nube9',
  'Tanquito',
  'TopoLoco',
  'BichoRaro',
  'DrRebote',
  'SrTrampa',
  'HoyoEn99',
  'ParONada',
  'CriptoGol',
  'NeonRana',
  'Vortex_7',
  'Chispazo',
  'Tornillo',
  'MedusaZ',
  'AFK_Total',
  'ModoAvion',
  'Cascote3D',
  'PatoLaser',
  'MoscaTsé',
  'Bunkerito',
  'RayoPum',
  'Glitchón',
  'Polenta_X',
  'Wasabina',
  'CactusPro',
  'Fantasmix'
];

/** Un nick que no tenga nadie de la lista */
export function nickLibre(jugadores: { nombre: string }[]): string {
  const libres = NICKS.filter(nick => !jugadores.some(j => j.nombre === nick));
  return libres[(Math.random() * libres.length) | 0] || 'Bot';
}
