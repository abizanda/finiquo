/* Falla si a algún idioma le falta una clave o si el motor usa claves que no existen en el diccionario. */
import { describe, expect, it } from 'vitest';
import { es } from './es';
import { en } from './en';
import { pt } from './pt';
import { tr } from './tr';
import { ar } from './ar';
import { COUNTRY_I18N, dict, fmtDate, lookup, plural, t } from './index';
import { CONTENT } from '@/content';
import { calculate } from '@/engine/calculate';
import { COUNTRIES, MODULES } from '@/engine/countries';
import { ES } from '@/engine/countries/es/module';
import { flatKeys, missingI18n } from '@/engine/testkit';
import type { CalcInput } from '@/engine/types';

const flat = (o: unknown, p = ''): string[] =>
  typeof o === 'string' ? [p] : Object.entries(o as Record<string, unknown>).flatMap(([k, v]) => flat(v, p ? `${p}.${k}` : k));

describe('i18n', () => {
  // Las formas de plural zero/two/few/many son opcionales (solo las usa el árabe).
  const keysOf = (d: unknown) => flat(d).filter((k) => !/^unit\.\w+\.(zero|two|few|many)$/.test(k)).sort();
  it('en, pt, tr y ar tienen exactamente las mismas claves que es', () => {
    for (const [l, d] of Object.entries({ en, pt, tr, ar })) expect(keysOf(d), l).toEqual(keysOf(es));
  });
  it('ninguna traducción vacía', () => {
    for (const d of [es, en, pt, tr, ar]) for (const k of flat(d)) expect(lookup(d, k), k).not.toBe('');
  });
  it('todas las claves que emite el motor para España existen', () => {
    const inputs = ES.terminationTypes.flatMap((ty): CalcInput[] => [
      { country: 'ES' as const, type: ty.id, start: '2005-01-01', end: '2026-11-08', salary: '100000', salaryUnit: 'year' as const, advanced: { pagas: '14', irpf: '20', noticeGiven: 'false', vacationTaken: '30' } },
      { country: 'ES' as const, type: ty.id, start: '2026-02-01', end: '2027-03-01', salary: '900', salaryUnit: 'month' as const, advanced: { pagas: '12', extraAccrual: 'annual' } },
    ]);
    const keys = new Set<string>();
    for (const i of inputs) {
      const r = calculate(i);
      for (const c of [...r.concepts, ...r.deductions]) {
        keys.add(`concept.${c.id}`);
        if (c.formula) keys.add(`f.${c.formula.key.replace(/^f\./, '')}`);
        if (c.reason) keys.add(c.reason.key);
        if (c.cap) keys.add(c.cap.key);
        if (c.taxNote) keys.add(`taxNote.${c.taxNote.key.replace(/^tax\./, '')}`);
      }
      for (const w of r.warnings) keys.add(w.key);
      if (r.netNote) keys.add(r.netNote.key);
      keys.add(`type.ES.${i.type}`);
      keys.add(`typeDesc.ES.${i.type}`);
    }
    for (const f of ES.fields) { keys.add(`field.${f.id}`); for (const o of f.options ?? []) keys.add(`opt.${f.id}.${o}`); }
    for (const k of keys) expect(lookup(es, k), k).toBeDefined();
  });
  it('cada país tiene en sus textos las mismas claves en todos sus idiomas', () => {
    for (const [code, ci] of Object.entries(COUNTRY_I18N)) {
      for (const l of ['en', 'pt', 'tr', 'ar'] as const) if (ci![l]) expect(flatKeys(ci![l]).sort(), `${code} ${l}`).toEqual(flatKeys(ci!.es).sort());
    }
  });
  it('cada país publicado en un idioma tiene sus textos y su página en ese idioma', () => {
    for (const c of COUNTRIES) for (const l of Object.keys(c.slug) as (keyof typeof c.slug)[]) {
      if (l === 'es' || l === 'en') continue;
      expect(COUNTRY_I18N[c.code]?.[l], `${c.code} ${l}`).toBeDefined();
      expect(CONTENT[c.code]?.[l], `${c.code} ${l}`).toBeDefined();
    }
  });
  it('plurales y formato del árabe: formas de Intl.PluralRules y cifras latinas', () => {
    expect([1, 2, 3, 11, 100].map((n) => plural('ar', 'year', n))).toEqual(['سنة واحدة', 'سنتان', '3 سنوات', '11 سنة', '100 سنة']);
    expect(fmtDate('2026-11-08', 'ar')).toMatch(/8/);
    expect(plural('tr', 'year', 5)).toBe('5 yıl');
  });
  it('todos los países publicados tienen sus textos completos', () => {
    for (const mod of Object.values(MODULES)) {
      const ci = COUNTRY_I18N[mod!.code] ?? { es: {}, en: {} };
      const inputs: CalcInput[] = mod!.terminationTypes.flatMap((ty) => [
        { country: mod!.code, type: ty.id, start: '2018-03-10', end: '2026-06-20', salary: '50000', salaryUnit: 'month' as const, advanced: {} },
        { country: mod!.code, type: ty.id, start: '2026-01-05', end: '2026-04-30', salary: '20000', salaryUnit: 'month' as const, advanced: {} },
      ]);
      expect(missingI18n(mod!, ci, inputs), mod!.code).toEqual([]);
      for (const c of COUNTRIES.filter((x) => x.code === mod!.code && x.available)) for (const l of ['es', 'en'] as const) {
        expect(dict(l).country.names[c.code], `${c.code} ${l}`).toBeTruthy();
      }
    }
  });
  it('t() rellena variables y formatea decimales', () => {
    expect(t('es', 'result.uncapped', { amount: '1.000 €' })).toBe('Sin tope serían 1.000 €');
    expect(t('en', 'f.es.notice', { days: 15, daily: '76.71' }, 'EUR')).toBe('15 days × 76.71 €/day');
    expect(t('es', 'f.es.notice', { days: 15, daily: '76.71' }, 'EUR')).toBe('15 días × 76,71 €/día');
  });
});
