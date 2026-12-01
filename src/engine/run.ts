/* Ejecución de un módulo de país sin depender del registro de países.
   Lo usan calculate.ts (con el módulo del registro) y los tests de cada país (con su módulo importado directamente). */
import type { CalcInput, CountryModule, Decimal, ParamSet, Result, RuleVersion, Warning } from './types';
import { isISODate } from './dates';
import { isDecimal, gt } from './money';

export interface Validation {
  ok: boolean;
  errors: Warning[];
}

/** Límite de plausibilidad del salario mensual (errores de tecleo), en unidades de la moneda local. */
export const SALARY_PLAUSIBLE_MONTHLY: Record<string, number> = { EUR: 100000, MXN: 2000000, BRL: 500000, ARS: 500000000, COP: 500000000, CLP: 100000000, TRY: 5000000, AED: 500000, SAR: 500000, INR: 10000000 };

export function validateWith(mod: CountryModule, input: CalcInput): Validation {
  const errors: Warning[] = [];
  if (!mod.terminationTypes.some((t) => t.id === input.type)) errors.push({ level: 'error', key: 'e.type' });
  if (!isISODate(input.start)) errors.push({ level: 'error', key: 'e.start' });
  if (!isISODate(input.end)) errors.push({ level: 'error', key: 'e.end' });
  if (isISODate(input.start) && isISODate(input.end) && input.end < input.start) errors.push({ level: 'error', key: 'e.endBeforeStart' });
  if (!isDecimal(input.salary) || !gt(input.salary, 0)) errors.push({ level: 'error', key: 'e.salary' });
  else {
    const monthly = input.salaryUnit === 'year' ? Number(input.salary) / 12 : Number(input.salary);
    const limit = SALARY_PLAUSIBLE_MONTHLY[mod.currency] ?? 1e7;
    if (monthly > limit) errors.push({ level: 'error', key: 'e.salaryImplausible' });
  }
  for (const f of mod.fields) {
    const v = input.advanced[f.id];
    if (v === undefined || v === '') continue;
    if (f.kind === 'integer' || f.kind === 'number' || f.kind === 'percent') {
      const n = Number(v);
      if (!Number.isFinite(n) || (f.min !== undefined && n < f.min) || (f.max !== undefined && n > f.max) || (f.kind === 'integer' && !Number.isInteger(n))) {
        errors.push({ level: 'error', key: 'e.field', vars: { field: f.id } });
      }
    } else if (f.kind === 'select' && f.options && !f.options.includes(v)) errors.push({ level: 'error', key: 'e.field', vars: { field: f.id } });
    else if (f.kind === 'boolean' && v !== 'true' && v !== 'false') errors.push({ level: 'error', key: 'e.field', vars: { field: f.id } });
  }
  return { ok: errors.length === 0, errors };
}

/** Parámetros vigentes en la fecha de fin (o los más cercanos si no hay cobertura). */
export function pickParams(sets: ParamSet[], end: string): { params: ParamSet; warnings: Warning[] } {
  const sorted = [...sets].sort((a, b) => (a.validFrom < b.validFrom ? -1 : 1));
  const warnings: Warning[] = [];
  const exact = sorted.find((p) => p.validFrom <= end && (!p.validTo || end <= p.validTo));
  if (exact) {
    if (end > exact.nextReview) warnings.push({ level: 'warn', key: 'w.paramsReview', vars: { date: exact.nextReview, version: exact.version } });
    return { params: exact, warnings };
  }
  const first = sorted[0]!, last = sorted[sorted.length - 1]!;
  if (end < first.validFrom) {
    warnings.push({ level: 'warn', key: 'w.paramsBefore', vars: { date: first.validFrom, version: first.version } });
    return { params: first, warnings };
  }
  warnings.push({ level: 'warn', key: 'w.paramsReview', vars: { date: last.nextReview, version: last.version } });
  return { params: last, warnings };
}

export function pickRules(versions: RuleVersion[], end: string): RuleVersion {
  const sorted = [...versions].sort((a, b) => (a.validFrom < b.validFrom ? -1 : 1));
  return sorted.find((r) => r.validFrom <= end && (!r.validTo || end <= r.validTo)) ?? sorted[sorted.length - 1]!;
}

/** Valida, elige parámetros y reglas por la fecha de fin y ejecuta el módulo. Lanza si la entrada no es válida. */
export function runWith(mod: CountryModule, input: CalcInput): Result {
  const v = validateWith(mod, input);
  if (!v.ok) throw new Error(`Entrada no válida: ${v.errors.map((e) => e.key).join(', ')}`);
  const { params, warnings } = pickParams(mod.params, input.end);
  const rules = pickRules(mod.ruleVersions, input.end);
  const res = mod.calculate(input, params, rules);
  if (params.pending?.length) warnings.push({ level: 'info', key: 'w.paramsPending', vars: { list: params.pending.join(', ') } });
  res.warnings = [...warnings, ...res.warnings];
  return res;
}

export interface Comparison {
  type: string;
  gross: Decimal;
  net: Decimal | null;
  /** Diferencia bruta respecto al tipo elegido (puede ser negativa). */
  diff: Decimal;
}

/** Total de cada tipo de terminación con los mismos datos, para el comparador. */
export function compareWith(mod: CountryModule, input: CalcInput): Comparison[] {
  const base = runWith(mod, input);
  return mod.terminationTypes.map((t) => {
    const r = t.id === input.type ? base : runWith(mod, { ...input, type: t.id });
    return { type: t.id, gross: r.gross, net: r.net, diff: (Number(r.gross) - Number(base.gross)).toFixed(2) };
  });
}
