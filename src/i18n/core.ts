/* Utilidades de diccionario sin dependencias de los países (las usan index.ts y los tests de cada país). */
import type { Dict } from './es';
import type { CountryDict } from './countries/types';

/** Sustituye {variables} en una plantilla. */
export const fill = (tpl: string, vars: Record<string, string | number> = {}): string =>
  tpl.replace(/\{(\w+)\}/g, (_, k: string) => (vars[k] !== undefined ? String(vars[k]) : `{${k}}`));

/** Busca una clave con puntos ("w.es.belowSmi") en el diccionario; las secciones con claves punteadas se resuelven por prefijo. */
export function lookup(d: Dict, key: string): string | undefined {
  const [section, ...rest] = key.split('.');
  const sec = (d as unknown as Record<string, unknown>)[section!];
  if (!sec || typeof sec !== 'object') return undefined;
  const joined = rest.join('.');
  const direct = (sec as Record<string, unknown>)[joined];
  if (typeof direct === 'string') return direct;
  let cur: unknown = sec;
  for (const part of rest) {
    if (!cur || typeof cur !== 'object') return undefined;
    cur = (cur as Record<string, unknown>)[part];
  }
  return typeof cur === 'string' ? cur : undefined;
}

/** Secciones planas (clave → texto) que un país puede ampliar. */
const FLAT = ['concept', 'field', 'fieldHint', 'opt', 'f', 'r', 'w', 'cap', 'taxNote', 'net', 'param', 'e'] as const;
/** Secciones indexadas por país (type.MX.renuncia). */
const BY_COUNTRY = ['type', 'typeDesc', 'typeChip'] as const;

/** Devuelve una copia del diccionario base con los textos de un país añadidos. */
export function mergeCountry(base: Dict, code: string, cd: CountryDict): Dict {
  const out = { ...base } as Record<string, unknown>;
  for (const s of FLAT) if (cd[s]) out[s] = { ...(base[s] as Record<string, string>), ...cd[s] };
  for (const s of BY_COUNTRY) if (cd[s]) out[s] = { ...(base[s] as Record<string, Record<string, string>>), [code]: cd[s] };
  if (cd.salaryHint) out.salaryHintBy = { ...base.salaryHintBy, [code]: cd.salaryHint };
  if (cd.payment) out.paymentBy = { ...base.paymentBy, [code]: cd.payment };
  if (cd.netUnavailable) out.netUnavailableBy = { ...base.netUnavailableBy, [code]: cd.netUnavailable };
  if (cd.taxLabel) out.taxBy = { ...base.taxBy, [code]: cd.taxLabel };
  return out as unknown as Dict;
}
