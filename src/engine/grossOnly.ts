/* Modo «solo bruto»: fuera de España la interfaz no resta impuestos ni cotizaciones, porque dependen de la situación
   fiscal de cada persona. Los módulos de país los siguen calculando (sus tests lo comprueban); aquí solo se quitan del
   resultado que ve la interfaz. Se mantienen los descuentos que la empresa resta por ley y que no son impuestos. */
import type { CountryCode, ParamSet, Result } from './types';
import { round, sub, sum } from './money';

/** Qué se quita en cada país: opciones avanzadas que solo alimentan impuestos o cotizaciones (se ocultan),
    avisos que solo hablan de ellos y parámetros pendientes que solo usan las deducciones. */
export const GROSS_ONLY: Partial<Record<CountryCode, { fields: string[]; warnings: string[]; pending: string[] }>> = {
  MX: { fields: [], warnings: ['w.mx.isrEstimate'], pending: [] },
  BR: { fields: ['brDependents'], warnings: ['w.br.irrfAssumptions'], pending: [] },
  AR: { fields: ['arWithholding'], warnings: [], pending: [] },
  CO: { fields: ['coRetencion'], warnings: ['w.co.ssBase', 'w.co.withholdingSeverance'], pending: [] },
  CL: { fields: ['clAfp'], warnings: ['w.cl.topePartialMonth', 'w.cl.ufTopeFallback', 'w.cl.utmFallback'], pending: [] },
  TR: { fields: ['trTaxRate'], warnings: ['w.tr.minWageExemption'], pending: [] },
  AE: { fields: [], warnings: [], pending: [] },
  SA: { fields: ['saSaudi', 'saGosiScheme', 'saGosiWage'], warnings: ['w.sa.gosiNew', 'w.sa.gosiNote', 'w.sa.gosiWageAssumed'], pending: ['sa.gosiTrancheMonth'] },
  IN: { fields: ['inEpf', 'inTds'], warnings: ['w.in.gratuityTaxMismatch'], pending: ['in.epfRate', 'in.epfCeiling'] },
};

/** Descuentos que no son impuestos: el adelanto del 13.º ya cobrado, el preaviso no cumplido y la imputación del
    seguro de cesantía chileno. La empresa los resta por ley, así que se mantienen. */
export const SETTLEMENT_DEDUCTIONS = new Set(['br.noticeDiscount', 'br.thirteenthAdvance', 'cl.afcOffset', 'in.noticeRecovery']);

/** Resultado sin impuestos ni cotizaciones para los países de GROSS_ONLY. Devuelve un objeto nuevo: `r.params` es la
    constante compartida del módulo y no se toca. */
export function toGrossOnly(r: Result): Result {
  const scope = GROSS_ONLY[r.country];
  if (!scope) return r;
  const deductions = r.deductions.filter((d) => SETTLEMENT_DEDUCTIONS.has(d.id));
  const deducted = sum(deductions.map((d) => d.amount));
  const pending = (r.params.pending ?? []).filter((k) => !scope.pending.includes(k));
  const params: ParamSet = { ...r.params };
  if (pending.length) params.pending = pending;
  else delete params.pending;
  const warnings = r.warnings
    .filter((w) => !scope.warnings.includes(w.key) && (w.key !== 'w.paramsPending' || pending.length > 0))
    .map((w) => (w.key === 'w.paramsPending' ? { ...w, vars: { ...w.vars, list: pending.join(', ') } } : w));
  const out: Result = { ...r, deductions, deducted, net: deductions.length ? round(sub(r.gross, deducted)) : null, grossOnly: true, params, warnings };
  delete out.netNote;
  return out;
}
