/* Teleport vale adentro del hoyo: cae al centro, emboca y no suma golpes; una XL queda trabada hasta
   achicarse; con un bumper encima, no */

import { MEDIDAS } from '../../src/configuracion/medidas';
import { SEGUNDOS_TRABADA } from '../../src/configuracion/reglas';
import { recibirAviso } from '../../src/partida/enRed';
import { apuntarLugar, motivoNoLugar } from '../../src/partida/lugares';
import { aplicarPoder, usarPoder } from '../../src/partida/poderes';
import type { AvisoRed } from '../../src/partida/tipos';
import { sinProblemas } from '../comun/comprobar';
import { partidaDeEquipo } from '../comun/enLinea';
import { HOYOS } from '../comun/hoyos';
import { correr, hubo, partidaNueva } from '../comun/partida';
import '../comun/azar';

/** Las seis situaciones que se prueban en cada hoyo */
const SITUACIONES = [
  'sin haber tirado',
  'por turnos',
  'con Super Size',
  'con Fun House',
  'con un bumper encima',
  'desde muy lejos'
] as const;
type Situacion = (typeof SITUACIONES)[number];

/** Tira un Teleport adentro de la copa. Devuelve qué salió mal, si algo salió mal */
function teleportAlHoyo(iCancha: number, iHoyo: number, situacion: Situacion): string | null {
  const { partida, avisos } = partidaNueva(2, { iCancha, iHoyo, turnos: situacion === 'por turnos' });
  const [yo, rival] = partida.jugadores;
  const [copa] = partida.mundo.hoyos;
  const golpes = situacion === 'sin haber tirado' ? 0 : 3;
  Object.assign(yo, { golpes, salio: true, poderes: ['teleport'], reloj: 1e6 });
  rival.reloj = 1e6;
  if (partida.config.turnos) {
    partida.turno = yo;
  }

  if (situacion === 'con Super Size') {
    yo.proximoTiro.super = true;
    yo.bola.r = MEDIDAS.RADIO_SUPER_SIZE;
  }

  if (situacion === 'con Fun House') {
    yo.proximoTiro.fun = true;
    aplicarPoder(partida, rival, 'fun');
    correr(partida, 0.1);
  }

  // en cualquier parte de la copa: cae igual al centro
  const angulo = Math.random() * 6.283;
  const distancia = Math.random() * (MEDIDAS.RADIO_HOYO + 0.04);
  const punto = { x: copa.x + Math.cos(angulo) * distancia, y: 0, z: copa.z + Math.sin(angulo) * distancia };
  Object.assign(yo.bola.p, { x: copa.x + 3, y: copa.y + yo.bola.r, z: copa.z + 2 });
  if (situacion === 'con un bumper encima') {
    const encima = { x: copa.x + 0.3, y: copa.y, z: copa.z };
    partida.entorno.puestos.push({ id: 9, tipo: 'bumper', p: encima, golpes: 0, de: 1 });
  }

  if (situacion === 'desde muy lejos') {
    yo.bola.p.x = copa.x + 9;
  }

  if (situacion === 'con un bumper encima' || situacion === 'desde muy lejos') {
    const sePudo =
      !motivoNoLugar(partida, yo, 'teleport', punto.x, punto.z) || usarPoder(partida, yo, 0, { p: punto });
    return sePudo || yo.poderes.length !== 1 ? 'se pudo, o gastó el poder' : null;
  }

  const apuntado = apuntarLugar(partida, yo, 'teleport', punto);
  if (apuntado.motivo || Math.hypot(apuntado.lugar.x - copa.x, apuntado.lugar.z - copa.z) > 0.001) {
    return `no apunta al hoyo: ${apuntado.motivo}`;
  }

  if (!usarPoder(partida, yo, 0, { p: apuntado.lugar })) {
    return 'no se pudo';
  }

  if (situacion === 'con Super Size') {
    correr(partida, 1);
    if (yo.embocada || !(yo.quedaTrabada > 0)) {
      return 'la XL no quedó trabada';
    }

    correr(partida, SEGUNDOS_TRABADA);
  }

  correr(partida, 2);
  // embocar sin ningún tiro anota 1: menos no puede ser
  const bien =
    yo.embocada && yo.golpes === Math.max(1, golpes) && !yo.poderes.length && hubo(avisos, 'embocada');
  return bien ? null : `${yo.fase}, golpes ${yo.golpes}`;
}

/** El otro equipo la ve embocar con los mismos golpes */
function enLinea(): string | null {
  const enviados: AvisoRed[] = [];
  const mia = partidaDeEquipo(0, 2, {}, aviso => enviados.push(aviso));
  const otra = partidaDeEquipo(1, 2, {}, () => {});
  for (const jugador of [...mia.jugadores, ...otra.jugadores]) {
    Object.assign(jugador, { reloj: 1e6, golpes: 2, salio: true });
  }

  const [yo] = mia.jugadores;
  const [remota] = otra.jugadores;
  const [copa] = mia.mundo.hoyos;
  yo.poderes = ['teleport'];
  Object.assign(yo.bola.p, { x: copa.x + 2, y: copa.y + yo.bola.r, z: copa.z });
  enviados.length = 0;
  const sePudo = usarPoder(mia, yo, 0, { p: { ...copa } });
  correr(mia, 2);
  for (const aviso of enviados) {
    recibirAviso(otra, aviso);
  }

  correr(otra, 1);
  const bien = sePudo && remota.embocada && remota.golpes === 2 && !remota.poderes.length;
  return bien ? null : `${remota.fase}, golpes ${remota.golpes}`;
}

const problemas: string[] = [];
let casos = 0;
for (const { iCancha, iHoyo, nombre } of HOYOS) {
  for (const situacion of SITUACIONES) {
    casos++;
    const problema = teleportAlHoyo(iCancha, iHoyo, situacion);
    if (problema) {
      problemas.push(`${nombre}, ${situacion}: ${problema}`);
    }
  }
}

casos++;
const problemaEnLinea = enLinea();
if (problemaEnLinea) {
  problemas.push(`en línea: ${problemaEnLinea}`);
}

sinProblemas(problemas, `Teleport al hoyo: ${casos} casos en los ${HOYOS.length} hoyos`);
