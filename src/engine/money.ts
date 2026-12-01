/* Envoltorio de big.js: aritmética decimal exacta y redondeo explícito.
   Todo lo que sale del motor pasa por `round` para que el total sea la suma de conceptos ya redondeados. */
import Big from 'big.js';
import type { Decimal } from './types';

Big.RM = Big.roundHalfUp;
Big.DP = 20;

export type Num = Big | Decimal | number;

export const big = (v: Num): Big => (v instanceof Big ? v : new Big(v));
export const ZERO = new Big(0);

export const add = (a: Num, b: Num): Big => big(a).plus(b);
export const sub = (a: Num, b: Num): Big => big(a).minus(b);
export const mul = (a: Num, b: Num): Big => big(a).times(b);
export const div = (a: Num, b: Num): Big => big(a).div(b);
export const min = (a: Num, b: Num): Big => (big(a).lte(b) ? big(a) : big(b));
export const max = (a: Num, b: Num): Big => (big(a).gte(b) ? big(a) : big(b));
export const gt = (a: Num, b: Num): boolean => big(a).gt(b);
export const gte = (a: Num, b: Num): boolean => big(a).gte(b);
export const lt = (a: Num, b: Num): boolean => big(a).lt(b);
export const isZero = (a: Num): boolean => big(a).eq(0);

/** Redondea a `dp` decimales (2 por defecto) y devuelve texto decimal. */
export const round = (v: Num, dp = 2): Decimal => big(v).round(dp, Big.roundHalfUp).toFixed(dp);

/** Suma una lista de importes ya redondeados. */
export const sum = (xs: Num[]): Decimal => round(xs.reduce<Big>((acc, x) => acc.plus(x), ZERO));

/** Porcentaje: `pct(1000, '4.70')` → 47. */
export const pct = (base: Num, percent: Num): Big => big(base).times(percent).div(100);

/** ¿Es un decimal válido y finito? Acepta "1234", "1234.5", "-3". */
export const isDecimal = (s: string): boolean => /^-?\d+(\.\d+)?$/.test(s.trim());

/** Normaliza lo que teclea el usuario: quita espacios y separadores de miles, acepta coma decimal. */
export function parseUserNumber(raw: string): Decimal | null {
  let s = raw.trim().replace(/\s/g, '');
  if (!s) return null;
  const lastComma = s.lastIndexOf(',');
  const lastDot = s.lastIndexOf('.');
  if (lastComma > -1 && lastDot > -1) {
    // El último separador es el decimal; el otro es de miles.
    const dec = lastComma > lastDot ? ',' : '.';
    s = s.split(dec === ',' ? '.' : ',').join('').replace(',', '.');
  } else if (lastComma > -1) {
    // Solo comas: si hay varias o agrupa de tres en tres al final, son miles.
    const parts = s.split(',');
    s = parts.length > 2 || (parts[1] !== undefined && parts[1].length === 3 && parts[0]!.length <= 3) ? parts.join('') : s.replace(',', '.');
  } else if (lastDot > -1) {
    const parts = s.split('.');
    if (parts.length > 2) s = parts.join('');
  }
  return isDecimal(s) ? new Big(s).toString() : null;
}
