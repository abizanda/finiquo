/* Diccionarios y utilidades de traducción y formato.
   El diccionario de cada idioma es el base (es.ts / en.ts) más los textos de cada país (countries/*.ts). */
import type { CountryCode, Lang } from '@/engine/types';
import { es as esBase, type Dict } from './es';
import { en as enBase } from './en';
import { pt as ptBase } from './pt';
import { tr as trBase } from './tr';
import { ar as arBase } from './ar';
import { fill, lookup, mergeCountry } from './core';
import type { CountryI18n } from './countries/types';
import { MX_I18N } from './countries/mx';
import { BR_I18N } from './countries/br';
import { AR_I18N } from './countries/ar';
import { CO_I18N } from './countries/co';
import { CL_I18N } from './countries/cl';
import { TR_I18N } from './countries/tr';
import { AE_I18N } from './countries/ae';
import { SA_I18N } from './countries/sa';
import { IN_I18N } from './countries/in';

export { fill, lookup };

export const COUNTRY_I18N: Partial<Record<CountryCode, CountryI18n>> = {
  MX: MX_I18N, BR: BR_I18N, AR: AR_I18N, CO: CO_I18N, CL: CL_I18N, TR: TR_I18N, AE: AE_I18N, SA: SA_I18N, IN: IN_I18N,
};

/** Diccionario base de un idioma con los textos de los países que existen en ese idioma
    (pt, tr y ar solo los tienen Brasil, Turquía, EAU y Arabia Saudí). */
const build = (base: Dict, lang: Lang): Dict =>
  Object.entries(COUNTRY_I18N).reduce((d, [code, ci]) => (ci![lang] ? mergeCountry(d, code, ci![lang]!) : d), base);

export const LANGS: Lang[] = ['es', 'en', 'pt', 'tr', 'ar'];
export const RTL: Lang[] = ['ar'];
export const DICTS: Record<Lang, Dict> = {
  es: build(esBase, 'es'), en: build(enBase, 'en'), pt: build(ptBase, 'pt'), tr: build(trBase, 'tr'), ar: build(arBase, 'ar'),
};

export const isLang = (s: string): s is Lang => (LANGS as string[]).includes(s);
export const dict = (lang: Lang): Dict => DICTS[lang] ?? DICTS.es;

/* Árabe con cifras latinas y calendario gregoriano (las cifras árabes orientales y el calendario de la hégira son
   el valor por defecto de algunos locales del Golfo; las leyes y nóminas usan cifras latinas y fechas gregorianas). */
export const LOCALE: Record<Lang, string> = { es: 'es-ES', en: 'en-GB', pt: 'pt-BR', tr: 'tr-TR', ar: 'ar-AE-u-ca-gregory-nu-latn' };

export const fmtMoney = (amount: string | number, currency: string, lang: Lang, locale?: string): string =>
  new Intl.NumberFormat(locale ?? LOCALE[lang], { style: 'currency', currency, maximumFractionDigits: 2 }).format(Number(amount));

export const fmtMoneyInt = (amount: string | number, currency: string, lang: Lang, locale?: string): string =>
  new Intl.NumberFormat(locale ?? LOCALE[lang], { style: 'currency', currency, maximumFractionDigits: 0 }).format(Number(amount));

export const fmtNum = (n: string | number, lang: Lang, dp?: number): string =>
  new Intl.NumberFormat(LOCALE[lang], dp === undefined ? { maximumFractionDigits: 2 } : { minimumFractionDigits: dp, maximumFractionDigits: dp }).format(Number(n));

export const fmtDate = (iso: string, lang: Lang): string => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat(LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y!, m! - 1, d!)));
};

/** Decimales habituales de una moneda (EUR 2, CLP 0). */
export const currencyDecimals = (currency: string): number =>
  new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2;

export const currencySymbol = (currency: string, lang: Lang): string =>
  new Intl.NumberFormat(LOCALE[lang], { style: 'currency', currency }).formatToParts(0).find((p) => p.type === 'currency')?.value ?? currency;

/** Traduce una clave con variables; los decimales ("1234.56") se formatean con el idioma. */
export function t(lang: Lang, key: string, vars: Record<string, string | number> = {}, currency?: string): string {
  const d = dict(lang);
  const tpl = lookup(d, key) ?? lookup(DICTS.en, key) ?? lookup(DICTS.es, key) ?? key;
  const fv: Record<string, string | number> = {};
  // Monedas sin céntimos (CLP…): "1500000.00" se muestra sin ",00". Los tipos ("0.46") no cambian.
  const noCents = currency ? currencyDecimals(currency) === 0 : false;
  for (const [k, v] of Object.entries(vars)) {
    if (typeof v !== 'string') { fv[k] = v; continue; }
    if (/^\d{4}-\d{2}-\d{2}$/.test(v)) fv[k] = fmtDate(v, lang); // fechas ISO → "10 de noviembre de 2025"
    // Se respetan los decimales con que llega cada cifra: "5101.20" → "5101,20" (importe), "6.5" → "6,5" (tipo).
    else if (/^-?\d+\.\d+$/.test(v)) fv[k] = noCents && v.endsWith('.00') ? fmtNum(v, lang, 0) : fmtNum(v, lang, v.split('.')[1]!.length);
    else fv[k] = v;
  }
  if (currency) fv.cur = currencySymbol(currency, lang);
  return fill(tpl, fv);
}

export const plural = (lang: Lang, unit: 'year' | 'month' | 'day', n: number): string => {
  const d = dict(lang).unit[unit];
  const form = new Intl.PluralRules(LOCALE[lang]).select(n) as keyof typeof d;
  return fill(d[form] ?? d.other, { n: fmtNum(n, lang) });
};

/** Une «7 años», «8 meses», «8 días» como lo hace cada idioma («7 años, 8 meses y 8 días»; en árabe con «و»). */
export const listUnits = (lang: Lang, parts: string[]): string =>
  new Intl.ListFormat(LOCALE[lang], { type: 'unit', style: 'long' }).format(parts);

/** Separador decimal del idioma ("," en es, pt y tr; "." en en y ar con cifras latinas). */
export const decimalSep = (lang: Lang): string => fmtNum('1.5', lang, 1).replace(/\d/g, '');
