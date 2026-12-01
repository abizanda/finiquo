/* Ayudas para los tests de cada país. No las usa la interfaz. */
import type { CalcInput, CountryModule, Result } from './types';
import { runWith } from './run';
import { es } from '@/i18n/es';
import { en } from '@/i18n/en';
import { pt } from '@/i18n/pt';
import { tr } from '@/i18n/tr';
import { ar } from '@/i18n/ar';
import { lookup, mergeCountry } from '@/i18n/core';
import type { CountryI18n } from '@/i18n/countries/types';

/** Claves de texto que necesita un resultado (conceptos, fórmulas, razones, topes, notas fiscales, avisos, neto). */
export function resultKeys(r: Result): string[] {
  const keys = new Set<string>();
  for (const c of [...r.concepts, ...r.deductions]) {
    keys.add(`concept.${c.id}`);
    if (c.formula) keys.add(`f.${c.formula.key.replace(/^f\./, '')}`);
    if (c.reason) keys.add(c.reason.key);
    if (c.cap) keys.add(c.cap.key);
    if (c.taxNote) keys.add(`taxNote.${c.taxNote.key.replace(/^tax\./, '')}`);
  }
  for (const w of r.warnings) keys.add(w.key);
  if (r.netNote) keys.add(r.netNote.key);
  return [...keys];
}

/** Claves que necesita el módulo en sí: tipos, opciones avanzadas, fuentes y parámetros pendientes. */
export function moduleKeys(mod: CountryModule): string[] {
  const keys = new Set<string>();
  for (const ty of mod.terminationTypes) for (const s of ['type', 'typeDesc', 'typeChip']) keys.add(`${s}.${mod.code}.${ty.id}`);
  for (const f of mod.fields) {
    keys.add(`field.${f.id}`);
    for (const o of f.options ?? []) keys.add(`opt.${f.id}.${o}`);
  }
  for (const p of mod.params) {
    for (const k of Object.keys(p.sources)) keys.add(`param.${k}`);
    for (const k of p.pending ?? []) keys.add(`param.${k}`);
  }
  return [...keys];
}

/** Ejecuta las entradas y devuelve las claves que faltan en es o en en (vacío = todo bien). */
export function missingI18n(mod: CountryModule, ci: CountryI18n, inputs: CalcInput[]): string[] {
  const keys = new Set(moduleKeys(mod));
  for (const i of inputs) for (const k of resultKeys(runWith(mod, i))) keys.add(k);
  const missing: string[] = [];
  // es y en siempre; pt, tr y ar solo si el país tiene textos en ese idioma.
  for (const [lang, base] of [['es', es], ['en', en], ['pt', pt], ['tr', tr], ['ar', ar]] as const) {
    if (!ci[lang]) continue;
    const d = mergeCountry(base, mod.code, ci[lang]!);
    for (const k of keys) if (!lookup(d, k)) missing.push(`${lang}: ${k}`);
  }
  return missing;
}

/** Claves de un objeto anidado, para comparar es con en. */
export const flatKeys = (o: unknown, p = ''): string[] =>
  typeof o === 'string' ? [p] : Object.entries(o as Record<string, unknown>).flatMap(([k, v]) => flatKeys(v, p ? `${p}.${k}` : k));

/** Suma en céntimos de los conceptos que aplican (para comprobar que el bruto cuadra). */
export const centsOfApplied = (r: Result): number => r.concepts.filter((c) => c.applies).reduce((a, c) => a + Math.round(Number(c.amount) * 100), 0);
