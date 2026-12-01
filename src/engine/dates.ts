/* Fechas de calendario sin hora ni zona horaria.
   Se trabaja con 'YYYY-MM-DD' y con números de día (días desde 1970-01-01 en UTC),
   así el resultado es el mismo en cualquier navegador y huso horario. */
import type { ISODate } from './types';

export interface YMD { y: number; m: number; d: number; }

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

export const isISODate = (s: string): boolean => {
  const m = ISO.exec(s);
  if (!m) return false;
  const y = +m[1]!, mo = +m[2]!, d = +m[3]!;
  return mo >= 1 && mo <= 12 && d >= 1 && d <= daysInMonth(y, mo);
};

export const parse = (s: ISODate): YMD => {
  const m = ISO.exec(s);
  if (!m) throw new Error(`Fecha no válida: ${s}`);
  return { y: +m[1]!, m: +m[2]!, d: +m[3]! };
};

export const iso = ({ y, m, d }: YMD): ISODate => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

export const isLeap = (y: number): boolean => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
export const daysInMonth = (y: number, m: number): number => [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]!;
export const daysInYear = (y: number): number => (isLeap(y) ? 366 : 365);

/** Número de día (días desde 1970-01-01). */
export const dayNumber = (s: ISODate): number => {
  const { y, m, d } = parse(s);
  return Math.round(Date.UTC(y, m - 1, d) / 86400000);
};
export const fromDayNumber = (n: number): ISODate => {
  const dt = new Date(n * 86400000);
  return iso({ y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() });
};

export const compare = (a: ISODate, b: ISODate): number => (a < b ? -1 : a > b ? 1 : 0);
export const minDate = (a: ISODate, b: ISODate): ISODate => (a < b ? a : b);
export const maxDate = (a: ISODate, b: ISODate): ISODate => (a > b ? a : b);

/** Días entre dos fechas, contando ambas (1 de enero a 31 de enero = 31). */
export const daysInclusive = (from: ISODate, to: ISODate): number => dayNumber(to) - dayNumber(from) + 1;

export const addDays = (s: ISODate, n: number): ISODate => fromDayNumber(dayNumber(s) + n);

/** Antigüedad en años, meses y días de calendario, contando el día de fin. */
export function diffYMD(start: ISODate, end: ISODate): { years: number; months: number; days: number } {
  // Se compara con el día siguiente al fin para que 1-ene → 31-dic sea 1 año exacto.
  const a = parse(start), b = parse(addDays(end, 1));
  let years = b.y - a.y, months = b.m - a.m, days = b.d - a.d;
  // Si faltan días se toman del mes anterior; con inicios el 29, 30 o 31 puede hacer falta más de un mes
  // (31-1 → 28-2 son 29 días, no "1 mes y −2 días").
  let py = b.y, pm = b.m;
  while (days < 0) {
    months -= 1;
    pm -= 1;
    if (pm === 0) { pm = 12; py -= 1; }
    days += daysInMonth(py, pm);
  }
  if (months < 0) { years -= 1; months += 12; }
  return { years, months, days };
}

/** Meses completos de servicio redondeando hacia arriba los días sobrantes
    (criterio del Tribunal Supremo para el prorrateo "por meses" de la indemnización). */
export function monthsCeil(start: ISODate, end: ISODate): number {
  const { years, months, days } = diffYMD(start, end);
  return years * 12 + months + (days > 0 ? 1 : 0);
}

/** Años de servicio con fracción exacta en días (p. ej. 4.5). */
export const yearsExact = (start: ISODate, end: ISODate): number => {
  const { years, months, days } = diffYMD(start, end);
  return years + months / 12 + days / 365;
};

export const year = (s: ISODate): number => parse(s).y;
export const month = (s: ISODate): number => parse(s).m;
export const day = (s: ISODate): number => parse(s).d;
export const firstOfYear = (y: number): ISODate => `${y}-01-01`;
export const lastOfYear = (y: number): ISODate => `${y}-12-31`;
export const firstOfMonth = (s: ISODate): ISODate => { const p = parse(s); return iso({ ...p, d: 1 }); };
export const today = (): ISODate => { const t = new Date(); return iso({ y: t.getFullYear(), m: t.getMonth() + 1, d: t.getDate() }); };
