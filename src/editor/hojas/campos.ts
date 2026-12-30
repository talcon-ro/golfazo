/* Los controles que usan todos los paneles: números, llaves, colores y botones */

import { el, txt } from '../../interfaz/dom';
import { LEJOS } from '../../mapas/archivo';
import { E } from '../iconos';

/* Paneles del creador. El fácil y el experto usan los mismos; el de números solo aparece en el experto */
const num = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',');
const leerNum = (s: string) => parseFloat(s.replace(',', '.').replace(/[^\d.eE+-]/g, ''));
const MUESTRAS = [
  '#ffffff',
  '#d4d7e1',
  '#6b7090',
  '#17151f',
  '#ff4b45',
  '#ff8a1f',
  '#ffc83d',
  '#ffe23a',
  '#8fd04e',
  '#2fa84f',
  '#0f9c94',
  '#16c4de',
  '#2f7cf0',
  '#6a35d0',
  '#a02fe8',
  '#ff62c4',
  '#ff9fd0',
  '#f2c78a',
  '#b9724a',
  '#7a4a2f'
];
/* ---------- controles ---------- */
/** Número con − y +. lee devuelve null si hay varias piezas con valores distintos */
export function numero(
  n: string,
  lee: () => number | null,
  pone: (v: number) => void,
  op: { paso: number; min?: number; max?: number; u?: string }
): { n: HTMLElement; al: () => void } {
  const f = el(
    `<label class="ed-num"><span>${n}</span><button tabindex="-1" aria-label="Menos">−</button><input inputmode="decimal" autocomplete="off" spellcheck="false"><button tabindex="-1" aria-label="Más">+</button></label>`
  );
  const i = f.querySelector('input')!;
  const [me, ma] = f.querySelectorAll('button');
  const lim = (v: number) => Math.max(op.min ?? -LEJOS, Math.min(op.max ?? LEJOS, v));
  const al = () => {
    if (document.activeElement === i) {
      return;
    }

    const v = lee();
    i.value = v === null ? '' : num(v) + (op.u ?? '');
    i.placeholder = v === null ? 'varios' : '';
  };

  const manda = () => {
    const v = leerNum(i.value);
    if (!Number.isNaN(v)) {
      pone(lim(v));
    }
  };

  const d = (k: number) => {
    pone(lim(Math.round(((lee() ?? 0) + k * op.paso) * 1000) / 1000));
    al();
  };

  i.onfocus = () => i.select();
  i.onchange = manda;
  i.onblur = () => setTimeout(al);
  i.onkeydown = e => {
    if (e.key === 'Enter') {
      manda();
      i.select();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      manda();
      d((e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 10 : 1));
      const v = lee();
      if (v !== null) {
        i.value = num(v);
      }
    }
  };

  for (const [b, s] of [
    [me, -1],
    [ma, 1]
  ] as const) {
    let t = 0;
    const para = () => clearTimeout(t);
    b.onpointerdown = e => {
      e.preventDefault();
      d(s);
      const f = () => {
        d(s);
        t = window.setTimeout(f, 70);
      };

      t = window.setTimeout(f, 420);
    };

    b.onpointerup = b.onpointerleave = b.onpointercancel = para;
    b.onclick = e => {
      e.preventDefault();
      if (!e.detail) {
        d(s);
      }
    };
  }

  al();
  return { n: f, al };
}
export const llave = (n: string, ic: string, si: boolean, f: (v: boolean) => void) => {
  const b = el(`<button class="ed-op" aria-pressed="${si}">${ic}<span>${n}</span></button>`);
  b.onclick = () => {
    const v = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(v));
    f(v);
  };

  return b;
};
export const cuadro = (cl: string, ...l: (HTMLElement | null)[]) => {
  const d = el(`<div class="${cl}"></div>`);
  d.append(...l.filter((x): x is HTMLElement => !!x));
  return d;
};
export const titulo = (t: string) => el(`<h3>${t}</h3>`);
export const elegidor = (n: string, ops: [string, string][], v: string, f: (v: string) => void) => {
  const s = el(
    `<label class="ed-eli"><span>${n}</span><select>${ops.map(([k, t]) => `<option value="${k}"${k === v ? ' selected' : ''}>${txt(t)}</option>`).join('')}</select></label>`
  );
  s.querySelector('select')!.onchange = e => f((e.target as HTMLSelectElement).value);
  return s;
};
/** Evita rearmar la cancha en cada movimiento de una perilla */
export const calma = (f: () => void, ms = 90) => {
  let t = 0;
  return () => {
    clearTimeout(t);
    t = window.setTimeout(f, ms);
  };
};
/** Un color: muestras a un toque, cualquier otro con la rueda y volver al de la cancha */
export function color(
  n: string,
  v: string | undefined,
  base: string,
  f: (c?: string) => void,
  chico = false
): HTMLElement {
  const d = el(
    `<div class="ed-col${chico ? ' chico' : ''}"><span>${n}</span><div>${chico ? '' : MUESTRAS.map(c => `<button data-c="${c}" style="--k:${c}" aria-label="${c}"></button>`).join('')}<label class="otro" style="--k:${v ?? base}" title="Otro color"><input type="color" value="${v ?? base}" aria-label="${n}: elegir color"></label><button class="base" aria-label="${n}: volver al color de la cancha" title="Como la cancha">${E.deshacer}</button></div></div>`
  );
  const i = d.querySelector('input')!;
  const o = d.querySelector<HTMLElement>('.otro')!;
  let ult: string | undefined = v;
  const pin = () => {
    d.querySelectorAll<HTMLElement>('[data-c]').forEach(b =>
      b.setAttribute('aria-pressed', String(b.dataset.c === ult))
    );
    d.querySelector<HTMLButtonElement>('.base')!.hidden = !ult;
    o.style.setProperty('--k', ult ?? base);
    i.value = ult ?? base;
    o.classList.toggle('va', !!ult && !MUESTRAS.includes(ult));
  };

  const manda = calma(() => f(ult));
  d.querySelectorAll<HTMLElement>('[data-c]').forEach(
    b =>
      (b.onclick = () => {
        ult = b.dataset.c;
        pin();
        f(ult);
      })
  );
  i.oninput = () => {
    ult = i.value;
    pin();
    manda();
  };

  d.querySelector<HTMLElement>('.base')!.onclick = () => {
    ult = undefined;
    pin();
    f(undefined);
  };

  pin();
  return d;
}
/** Quita la clave si queda vacía: el archivo guarda solo lo que se tocó */
export function pon<T extends object>(o: T, k: keyof T, v: unknown) {
  if (v === undefined || v === false) {
    delete o[k];
  } else {
    o[k] = v as T[keyof T];
  }
}
