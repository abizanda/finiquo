/* Türkiye: ejemplos verificados a mano con la Ley 1475 (art. 14), la Ley 4857, la GVK, la DVK y la Ley 5510,
   contraste con publicaciones del Ministerio de Trabajo (ÇSGB) y pruebas de propiedades.
   Convenciones: salario diario = mensual / 30; antigüedad en años, meses y días de calendario contando el día de fin;
   kıdem = 30 días de salario giydirilmiş (con ayudas) por año × (años + meses / 12 + días / 365), cada año topado.
   Topes de la kıdem (ÇSGB): 46 655,43 (1-1-2025), 53 919,68 (1-7-2025), 64 948,77 (1-1-2026), 73 729,87 (1-7-2026).
   Salario mínimo bruto: 26 005,50 (2025) y 33 030,00 (2026). Timbre 0,759 %. SGK 14 % + 1 % de desempleo.
   Los importes de referencia se calcularon aparte con aritmética decimal y redondeo a céntimos de cada concepto. */
import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { compareWith, runWith, validateWith } from '../../run';
import { centsOfApplied, flatKeys, missingI18n } from '../../testkit';
import type { CalcInput, Result } from '../../types';
import { TR, incomeTax, lastMonthDays, leaveEntitlement, minWageTaxExemption, noticeWeeks } from './module';
import { TR_PARAMS } from './params';
import { TR_I18N } from '@/i18n/countries/tr';

const base = (over: Partial<CalcInput> = {}): CalcInput => ({
  country: 'TR', type: 'isverenFesih', start: '2019-03-01', end: '2026-11-08', salary: '50000', salaryUnit: 'month', advanced: {}, ...over,
});
const run = (over: Partial<CalcInput> = {}) => runWith(TR, base(over));
const concept = (r: Result, id: string) => r.concepts.find((c) => c.id === id)!;
const deduction = (r: Result, id: string) => r.deductions.find((c) => c.id === id);
const hasWarning = (r: Result, key: string) => r.warnings.some((w) => w.key === key);
const warning = (r: Result, key: string) => r.warnings.find((w) => w.key === key);
const V = (version: string) => TR_PARAMS.find((p) => p.version === version)!.values;

describe('Türkiye · parámetros', () => {
  it('un tramo por semestre, sin huecos, del 1-1-2025 en adelante', () => {
    expect(TR_PARAMS.map((p) => [p.version, p.validFrom, p.validTo])).toEqual([
      ['TR-2025.1', '2025-01-01', '2025-06-30'],
      ['TR-2025.2', '2025-07-01', '2025-12-31'],
      ['TR-2026.1', '2026-01-01', '2026-06-30'],
      ['TR-2026.2', '2026-07-01', undefined],
    ]);
    expect(TR_PARAMS.map((p) => p.values.kidemCap)).toEqual(['46655.43', '53919.68', '64948.77', '73729.87']);
    expect(TR_PARAMS.every((p) => !p.pending?.length)).toBe(true);
  });
  it('contraste con la hoja oficial del ÇSGB de julio de 2026: el tope sale de los coeficientes de los funcionarios', () => {
    // https://www.csgb.gov.tr/Media/5vuhphpb/k%C4%B1dem-tazminat%C4%B1-2026_temmuz-d%C3%B6nem.pdf
    // (1500 + 8000 + 500) × 1,575512 + 1000 × 25,794915 + (1500 + 8000) × 1,575512 × 2,15 = 73 729,87
    const k = 1.575512, taban = 25.794915;
    const cap = (1500 + 8000 + 500) * k + 1000 * taban + 9500 * k * 2.15;
    expect(cap.toFixed(2)).toBe(V('TR-2026.2').kidemCap);
  });
  it('tarifa del art. 103 GVK para salarios (GİB): 2026 y 2025', () => {
    expect(incomeTax(V('TR-2026.2'), '400000').toFixed(2)).toBe('70500.00');
    expect(incomeTax(V('TR-2026.2'), '1500000').toFixed(2)).toBe('367500.00');
    expect(incomeTax(V('TR-2026.2'), '5300000').toFixed(2)).toBe('1697500.00');
    expect(incomeTax(V('TR-2025.2'), '330000').toFixed(2)).toBe('58100.00');
    expect(incomeTax(V('TR-2025.2'), '4300000').toFixed(2)).toBe('1378000.00');
  });
  it('exención del salario mínimo en el impuesto sobre la renta (art. 23/18 GVK), por mes', () => {
    // 2026: 33 030 − 4624,20 − 330,30 = 28 075,50 de base al mes (el neto oficial del salario mínimo).
    // Enero-junio: 15 %; julio cruza los 190 000 (168 453 + 28 075,50); de agosto en adelante: 20 %.
    expect(minWageTaxExemption(V('TR-2026.1'), 1)).toEqual({ base: '28075.50', tax: '4211.33' });
    expect(minWageTaxExemption(V('TR-2026.2'), 7).tax).toBe('4537.75'); // 21 547 × 15 % + 6528,50 × 20 %
    expect(minWageTaxExemption(V('TR-2026.2'), 11).tax).toBe('5615.10');
    // 2025: 22 104,67 de base; agosto cruza los 158 000.
    expect(minWageTaxExemption(V('TR-2025.2'), 8)).toEqual({ base: '22104.67', tax: '4257.57' });
  });
});

describe('Türkiye · reglas de plazos', () => {
  it('semanas de preaviso del art. 17 y el año y medio exacto', () => {
    expect(noticeWeeks('2026-01-01', '2026-06-29')).toEqual({ weeks: 2, boundary: false }); // 5 m 29 d
    expect(noticeWeeks('2026-01-01', '2026-06-30')).toEqual({ weeks: 4, boundary: false }); // 6 meses justos
    expect(noticeWeeks('2025-01-01', '2026-06-29')).toEqual({ weeks: 4, boundary: false }); // 1 a 5 m 29 d
    expect(noticeWeeks('2025-01-01', '2026-06-30')).toEqual({ weeks: 6, boundary: true }); // 1,5 años justos
    expect(noticeWeeks('2023-07-01', '2026-06-30')).toEqual({ weeks: 6, boundary: false }); // 3 años justos
    expect(noticeWeeks('2023-07-01', '2026-07-01')).toEqual({ weeks: 8, boundary: false }); // 3 años y 1 día
  });
  it('días del último mes: el mes completo cuenta 30', () => {
    expect(lastMonthDays('2020-01-01', '2026-02-28')).toBe(30);
    expect(lastMonthDays('2020-01-01', '2026-01-31')).toBe(30);
    expect(lastMonthDays('2020-01-01', '2026-11-08')).toBe(8);
    expect(lastMonthDays('2026-02-10', '2026-02-28')).toBe(19);
  });
  it('vacaciones mínimas por año completo (art. 53)', () => {
    expect([0, 1, 5, 6, 14, 15, 30].map(leaveEntitlement)).toEqual([0, 14, 14, 20, 20, 26, 26]);
  });
});

describe('Türkiye · despido sin falta grave (art. 17 İş K. y art. 14 L. 1475)', () => {
  // 50 000 de salario + 5000 de ayudas = 55 000 giydirilmiş. 1-3-2019 → 8-11-2026 = 7 a 8 m 8 d. Tope 73 729,87 (no se alcanza).
  // Kıdem: 55 000 × (7 + 8/12 + 8/365) = 385 000 + 36 666,67 + 1205,48 = 422 872,15.
  // İhbar: más de 3 años → 8 semanas = 56 días × 55 000 / 30 = 102 666,67.
  // Salario: 8 días × 50 000 / 30 = 13 333,33. Bruto: 538 872,15.
  const r = run({ advanced: { trExtras: '5000' } });
  it('antigüedad y parámetros del segundo semestre de 2026', () => {
    expect(r.seniority).toEqual({ years: 7, months: 8, days: 8, totalDays: 2810 });
    expect(r.params.version).toBe('TR-2026.2');
  });
  it('kıdem con salario giydirilmiş, exenta salvo timbre', () => {
    const k = concept(r, 'tr.kidem');
    expect(k.amount).toBe('422872.15');
    expect(k.cap).toBeUndefined();
    expect(k.tax).toBe('exempt');
    expect(k.formula?.vars).toMatchObject({ base: '55000.00', factor: '7.6886', years: 7, months: 8, days: 8 });
  });
  it('preaviso de 8 semanas con el salario giydirilmiş; tributa pero no cotiza', () => {
    const n = concept(r, 'tr.notice');
    expect(n.amount).toBe('102666.67');
    expect(n.tax).toBe('taxedOnly');
  });
  it('salario de los días trabajados y bruto', () => {
    expect(concept(r, 'tr.salaryPending').amount).toBe('13333.33');
    expect(concept(r, 'tr.leavePay').applies).toBe(false);
    expect(r.gross).toBe('538872.15');
  });
  it('cotizaciones solo sobre el salario; timbre de la kıdem y de los salarios por encima del mínimo', () => {
    expect(deduction(r, 'tr.sgk')!.amount).toBe('1866.67'); // 13 333,33 × 14 %
    expect(deduction(r, 'tr.unemployment')!.amount).toBe('133.33'); // × 1 %
    // 422 872,15 × 0,759 % + (13 333,33 + 102 666,67 − 33 030) × 0,759 % = 3209,60 + 629,74
    expect(deduction(r, 'tr.stamp')!.amount).toBe('3839.34');
    expect(deduction(r, 'tr.incomeTax')).toBeUndefined();
    expect(r.net).toBeNull();
    expect(r.netNote?.key).toBe('net.tr.needTax');
    expect(hasWarning(r, 'w.tr.reinstatement')).toBe(true);
  });
  it('con tramo del 20 %: impuesto sobre salario neto de cotizaciones + preaviso, menos la exención de noviembre', () => {
    // Base: 13 333,33 − 1866,67 − 133,33 + 102 666,67 = 114 000 × 20 % = 22 800 − 5615,10 = 17 184,90.
    const r2 = run({ advanced: { trExtras: '5000', trTaxRate: '20' } });
    expect(deduction(r2, 'tr.incomeTax')!.amount).toBe('17184.90');
    expect(deduction(r2, 'tr.incomeTax')!.formula?.vars).toMatchObject({ base: '114000.00', gross: '22800.00', exemption: '5615.10' });
    expect(r2.net).toBe('515847.91'); // 538 872,15 − 1866,67 − 133,33 − 3839,34 − 17 184,90
  });
  it('tope del segundo semestre de 2026 alcanzado; preaviso trabajado', () => {
    // 100 000 > 73 729,87. 1-7-2016 → 30-9-2026 = 10 a 3 m → 73 729,87 × 10,25 = 755 731,17 (sin tope: 1 025 000).
    const r3 = run({ start: '2016-07-01', end: '2026-09-30', salary: '100000', advanced: { trNoticeGiven: 'true' } });
    const k = concept(r3, 'tr.kidem');
    expect(k.amount).toBe('755731.17');
    expect(k.cap?.uncapped).toBe('1025000.00');
    expect(k.cap?.vars).toEqual({ cap: '73729.87', from: '2026-07-01' });
    expect(concept(r3, 'tr.notice').applies).toBe(false);
    expect(concept(r3, 'tr.notice').reason?.key).toBe('r.tr.noticeGiven');
    expect(concept(r3, 'tr.salaryPending').amount).toBe('100000.00'); // septiembre completo = 30 días
    expect(r3.gross).toBe('855731.17');
    expect(deduction(r3, 'tr.stamp')!.amount).toBe('6244.30'); // 755 731,17 × 0,759 % + 66 970 × 0,759 %
  });
  it('tope del primer semestre de 2025 alcanzado', () => {
    // 60 000 > 46 655,43. 1-1-2015 → 31-5-2025 = 10 a 5 m → 46 655,43 × 10,41667 = 485 994,06.
    const r4 = run({ start: '2015-01-01', end: '2025-05-31', salary: '60000' });
    expect(r4.params.version).toBe('TR-2025.1');
    expect(concept(r4, 'tr.kidem').amount).toBe('485994.06');
    expect(concept(r4, 'tr.kidem').cap?.uncapped).toBe('625000.00');
    expect(concept(r4, 'tr.notice').amount).toBe('112000.00'); // 56 × 2000
  });
  it('tope del segundo semestre de 2025 alcanzado, con impuesto 2025', () => {
    // 70 000 > 53 919,68. 16-8-2020 → 15-8-2025 = 5 años justos → 269 598,40. Preaviso 8 semanas: 130 666,67. Salario 15 días: 35 000.
    // Impuesto (27 %): (35 000 − 4900 − 350 + 130 666,67) = 160 416,67 × 27 % = 43 312,50 − 4257,57 (agosto 2025) = 39 054,93.
    // Timbre: 269 598,40 × 0,759 % + (165 666,67 − 26 005,50) × 0,759 % = 3106,28.
    const r5 = run({ start: '2020-08-16', end: '2025-08-15', salary: '70000', advanced: { trTaxRate: '27' } });
    expect(r5.params.version).toBe('TR-2025.2');
    expect(concept(r5, 'tr.kidem').amount).toBe('269598.40');
    expect(concept(r5, 'tr.notice').amount).toBe('130666.67');
    expect(concept(r5, 'tr.salaryPending').amount).toBe('35000.00');
    expect(deduction(r5, 'tr.stamp')!.amount).toBe('3106.28');
    expect(deduction(r5, 'tr.incomeTax')!.amount).toBe('39054.93');
    expect(r5.net).toBe('387853.86');
  });
  it('menos de un año: sin kıdem; justo 6 meses: 4 semanas de preaviso', () => {
    const r6 = run({ start: '2026-01-01', end: '2026-06-30', salary: '40000' });
    expect(concept(r6, 'tr.kidem').applies).toBe(false);
    expect(concept(r6, 'tr.kidem').reason?.key).toBe('r.tr.kidemUnderYear');
    expect(concept(r6, 'tr.notice').amount).toBe('37333.33'); // 28 × 40 000 / 30
    expect(concept(r6, 'tr.salaryPending').amount).toBe('40000.00');
    const r7 = run({ start: '2026-01-01', end: '2026-06-29', salary: '40000' });
    expect(concept(r7, 'tr.notice').amount).toBe('18666.67'); // 5 m 29 d → 2 semanas
  });
  it('umbrales: año y medio (6 semanas, con aviso), 3 años (6) y 3 años y un día (8)', () => {
    const a = run({ start: '2025-01-01', end: '2026-06-29', salary: '40000' });
    expect(concept(a, 'tr.notice').amount).toBe('37333.33');
    expect(concept(a, 'tr.kidem').amount).toBe('59844.75'); // 40 000 × (1 + 5/12 + 29/365)
    const b = run({ start: '2025-01-01', end: '2026-06-30', salary: '40000' });
    expect(concept(b, 'tr.notice').amount).toBe('56000.00');
    expect(concept(b, 'tr.kidem').amount).toBe('60000.00');
    expect(warning(b, 'w.tr.noticeBoundary')?.vars).toEqual({ weeks: 6 });
    const c = run({ start: '2023-07-01', end: '2026-06-30', salary: '40000' });
    expect(concept(c, 'tr.notice').amount).toBe('56000.00');
    expect(concept(c, 'tr.kidem').amount).toBe('120000.00');
    expect(hasWarning(c, 'w.tr.noticeBoundary')).toBe(false);
    const d = run({ start: '2023-07-01', end: '2026-07-01', salary: '40000' });
    expect(concept(d, 'tr.notice').amount).toBe('74666.67');
    expect(concept(d, 'tr.kidem').amount).toBe('120109.59'); // 40 000 × (3 + 1/365)
    expect(concept(d, 'tr.salaryPending').amount).toBe('1333.33');
  });
  it('periodo de prueba: aviso si la antigüedad no pasa de 2 meses', () => {
    expect(hasWarning(run({ start: '2026-09-09', end: '2026-11-08' }), 'w.tr.trialPeriod')).toBe(true);
    expect(hasWarning(run({ start: '2026-09-08', end: '2026-11-08' }), 'w.tr.trialPeriod')).toBe(false);
  });
});

describe('Türkiye · contraste con el Ministerio de Trabajo (ÇSGB)', () => {
  // ÇSGB, preguntas frecuentes de la Ley del Trabajo, pregunta 36: con 10 años en la empresa se cobran
  // 30 días de salario por año, «toplam 300 günlük ücreti tutarında kıdem tazminatı».
  // https://www.csgb.gov.tr/sikca-sorulan-sorular/calisma-genel-mudurlugu/%C4%B1s-kanunu/
  it('10 años justos = 300 días de salario', () => {
    const r = run({ start: '2016-11-09', end: '2026-11-08', salary: '40000' });
    expect(r.seniority).toMatchObject({ years: 10, months: 0, days: 0 });
    expect(concept(r, 'tr.kidem').amount).toBe('400000.00'); // 300 × 40 000 / 30
  });
  // Pregunta 42: «Kıdem tazminatından sadece damga vergisi kesilmektedir».
  it('de la kıdem solo se retiene el timbre', () => {
    const r = run({ type: 'isciHakliFesih', start: '2016-11-09', end: '2026-11-08', salary: '40000', advanced: { trUnpaidDays: '0' } });
    expect(concept(r, 'tr.kidem').amount).toBe('400000.00');
    expect(r.deductions.map((d) => [d.id, d.amount])).toEqual([['tr.stamp', '3036.00']]); // 400 000 × 0,759 %
  });
});

describe('Türkiye · dimisión por causa justificada (art. 24)', () => {
  it('tope del primer semestre de 2026 alcanzado, con vacaciones pendientes', () => {
    // 80 000 > 64 948,77. 15-2-2012 → 20-3-2026 = 14 a 1 m 6 d → 64 948,77 × (14 + 1/12 + 6/365) = 915 762,83.
    // Salario: 20 días = 53 333,33. Vacaciones: 10 días = 26 666,67. Sin preaviso.
    const r = run({ type: 'isciHakliFesih', start: '2012-02-15', end: '2026-03-20', salary: '80000', advanced: { trLeaveDays: '10' } });
    expect(r.params.version).toBe('TR-2026.1');
    expect(concept(r, 'tr.kidem').amount).toBe('915762.83');
    expect(concept(r, 'tr.kidem').cap?.vars).toEqual({ cap: '64948.77', from: '2026-01-01' });
    expect(concept(r, 'tr.kidem').cap?.uncapped).toBe('1127981.74');
    expect(concept(r, 'tr.notice').reason?.key).toBe('r.tr.noNoticeEmployee');
    expect(concept(r, 'tr.leavePay').amount).toBe('26666.67');
    expect(r.gross).toBe('995762.83');
    expect(deduction(r, 'tr.sgk')!.amount).toBe('11200.00'); // (53 333,33 + 26 666,67) × 14 %
    expect(deduction(r, 'tr.unemployment')!.amount).toBe('800.00');
    expect(deduction(r, 'tr.stamp')!.amount).toBe('7307.14');
    expect(hasWarning(r, 'w.tr.employeeJust')).toBe(true);
  });
  it('un año justo: 30 días de salario', () => {
    const r = run({ type: 'isciHakliFesih', start: '2025-07-01', end: '2026-06-30', salary: '40000' });
    expect(concept(r, 'tr.kidem').amount).toBe('40000.00');
  });
  it('un día menos del año: sin kıdem', () => {
    const r = run({ type: 'isciHakliFesih', start: '2025-07-01', end: '2026-06-29', salary: '40000' });
    expect(r.seniority).toMatchObject({ years: 0, months: 11, days: 29 });
    expect(concept(r, 'tr.kidem').reason?.key).toBe('r.tr.kidemUnderYear');
    expect(concept(r, 'tr.salaryPending').amount).toBe('38666.67'); // 29 días
  });
  it('año bisiesto: alta el 29-2-2024 y baja el 28-2-2025 es un año justo', () => {
    const r = run({ type: 'isciHakliFesih', start: '2024-02-29', end: '2025-02-28', salary: '30000' });
    expect(r.seniority).toMatchObject({ years: 1, months: 0, days: 0 });
    expect(concept(r, 'tr.kidem').amount).toBe('30000.00');
    expect(concept(r, 'tr.salaryPending').amount).toBe('30000.00'); // febrero completo = 30 días
  });
});

describe('Türkiye · dimisión (istifa) y sus excepciones', () => {
  // 40 000, 1-3-2021 → 8-11-2026 = 5 a 8 m 8 d → kıdem 40 000 × (5 + 8/12 + 8/365) = 227 543,38.
  const resign = (reason: string, over: Partial<CalcInput> = {}) => run({ type: 'istifa', start: '2021-03-01', salary: '40000', advanced: { trResignReason: reason }, ...over });
  it('sin motivo legal: sin kıdem ni preaviso, solo salario', () => {
    const r = resign('none');
    expect(concept(r, 'tr.kidem').reason?.key).toBe('r.tr.noKidemResign');
    expect(concept(r, 'tr.notice').reason?.key).toBe('r.tr.noNoticeResign');
    expect(r.gross).toBe('10666.67'); // 8 días
    expect(hasWarning(r, 'w.tr.resignNotice')).toBe(true);
  });
  it('boda de la trabajadora (en el año siguiente), servicio militar, jubilación y años cotizados: kıdem', () => {
    for (const reason of ['marriage', 'military', 'retirement', 'insurance']) {
      const r = resign(reason);
      expect(concept(r, 'tr.kidem').amount).toBe('227543.38');
      expect(concept(r, 'tr.notice').applies).toBe(false);
      expect(hasWarning(r, 'w.tr.resignSpecial')).toBe(true);
    }
  });
  it('con motivo legal pero menos de un año: sin kıdem', () => {
    const r = resign('retirement', { start: '2026-03-01' });
    expect(concept(r, 'tr.kidem').reason?.key).toBe('r.tr.kidemUnderYear');
  });
});

describe('Türkiye · fin de contrato temporal (art. 11; Yargıtay HGK 2014)', () => {
  // 45 000, 1-9-2024 → 31-8-2026 = 2 años justos.
  const expiry = (who: string) => run({ type: 'belirliSureli', start: '2024-09-01', end: '2026-08-31', salary: '45000', advanced: { trNonRenewal: who } });
  it('termina solo: sin kıdem ni preaviso (criterio por defecto, con aviso)', () => {
    const r = run({ type: 'belirliSureli', start: '2024-09-01', end: '2026-08-31', salary: '45000' });
    expect(concept(r, 'tr.kidem').reason?.key).toBe('r.tr.noKidemExpiry');
    expect(concept(r, 'tr.notice').reason?.key).toBe('r.tr.noNoticeExpiry');
    expect(r.gross).toBe('45000.00');
    expect(hasWarning(r, 'w.tr.expiryNote')).toBe(true);
  });
  it('la empresa anunció que no renovaría: kıdem de 2 años', () => {
    expect(concept(expiry('employer'), 'tr.kidem').amount).toBe('90000.00');
  });
  it('el trabajador no quiso renovar: sin kıdem', () => {
    expect(concept(expiry('employee'), 'tr.kidem').reason?.key).toBe('r.tr.noKidemExpiryEmployee');
  });
});

describe('Türkiye · mutuo acuerdo (ikale) y despido por falta grave', () => {
  it('ikale: sin kıdem ni preaviso legales; el aviso muestra lo que serían', () => {
    const r = run({ type: 'ikale', advanced: { trExtras: '5000' } });
    expect(concept(r, 'tr.kidem').reason?.key).toBe('r.tr.noKidemMutual');
    expect(concept(r, 'tr.notice').reason?.key).toBe('r.tr.noNoticeMutual');
    expect(r.gross).toBe('13333.33');
    expect(warning(r, 'w.tr.mutualNote')?.vars).toEqual({ kidem: '422872.15', notice: '102666.67' });
  });
  it('art. 25/II: sin kıdem ni preaviso, sí el salario y las vacaciones', () => {
    const r = run({ type: 'hakliNedenFesih', advanced: { trLeaveDays: '5' } });
    expect(concept(r, 'tr.kidem').reason?.key).toBe('r.tr.noKidemJust');
    expect(concept(r, 'tr.notice').reason?.key).toBe('r.tr.noNoticeJust');
    expect(concept(r, 'tr.leavePay').amount).toBe('8333.33'); // 5 × 50 000 / 30
    expect(r.gross).toBe('21666.66'); // 13 333,33 + 8333,33
    expect(hasWarning(r, 'w.tr.justNote')).toBe(true);
  });
});

describe('Türkiye · cotizaciones, impuestos y casos límite', () => {
  it('base máxima de cotización 2026 (9 × 1101 = 9909 al día) en un mes completo y en uno parcial', () => {
    const full = run({ start: '2020-01-01', end: '2026-11-30', salary: '400000' });
    const sgk = deduction(full, 'tr.sgk')!;
    expect(sgk.amount).toBe('41617.80'); // 297 270 × 14 %
    expect(sgk.cap?.uncapped).toBe('56000.00');
    expect(sgk.cap?.vars).toEqual({ daily: '9909.00', days: 30 });
    expect(deduction(full, 'tr.unemployment')!.amount).toBe('2972.70');
    const part = run({ start: '2020-01-01', end: '2026-11-08', salary: '400000' });
    expect(deduction(part, 'tr.sgk')!.amount).toBe('11098.08'); // 9909 × 8 días × 14 %
  });
  it('base máxima de 2025: 7,5 veces la mínima (866,85 × 7,5 = 6501,38 al día)', () => {
    const r = run({ start: '2020-01-01', end: '2025-11-30', salary: '400000' });
    expect(deduction(r, 'tr.sgk')!.cap?.vars).toEqual({ daily: '6501.38', days: 30 });
    expect(deduction(r, 'tr.sgk')!.amount).toBe('27305.80'); // 195 041,40 × 14 %
  });
  it('salario mínimo: la exención agota el impuesto y el timbre de los salarios', () => {
    // Dimisión en marzo de 2026 con 33 030: base 28 075,50 × 15 % = 4211,33 − 4211,33 de exención = 0. Timbre: 0.
    const r = run({ type: 'istifa', start: '2025-01-01', end: '2026-03-31', salary: '33030', advanced: { trTaxRate: '15' } });
    expect(deduction(r, 'tr.incomeTax')!.amount).toBe('0.00');
    expect(deduction(r, 'tr.stamp')).toBeUndefined();
    expect(r.net).toBe('28075.50'); // el neto oficial del salario mínimo
  });
  it('salario mínimo despedido a los 3 meses: preaviso de 2 semanas que sí tributa', () => {
    // Preaviso 14 × 1101 = 15 414. Base: 33 030 − 4624,20 − 330,30 + 15 414 = 43 489,50 × 15 % = 6523,43 − 4211,33 = 2312,10.
    const r = run({ start: '2026-01-01', end: '2026-03-31', salary: '33030', advanced: { trTaxRate: '15' } });
    expect(concept(r, 'tr.notice').amount).toBe('15414.00');
    expect(deduction(r, 'tr.incomeTax')!.amount).toBe('2312.10');
    expect(deduction(r, 'tr.stamp')!.amount).toBe('116.99'); // 15 414 × 0,759 %
  });
  it('días ya cobrados: el salario del mes no aplica', () => {
    const r = run({ advanced: { trUnpaidDays: '0' } });
    expect(concept(r, 'tr.salaryPending').applies).toBe(false);
    expect(concept(r, 'tr.salaryPending').reason?.key).toBe('r.tr.salaryPaid');
    expect(concept(run({ advanced: { trUnpaidDays: '3' } }), 'tr.salaryPending').amount).toBe('5000.00');
  });
  it('salario anual (enlaces antiguos): se divide entre 12', () => {
    expect(concept(run({ salary: '600000', salaryUnit: 'year' }), 'tr.kidem').amount).toBe(concept(run(), 'tr.kidem').amount);
  });
  it('salario por debajo del mínimo avisa sin bloquear; vacaciones desconocidas avisan con los días mínimos', () => {
    const r = run({ salary: '30000' });
    expect(warning(r, 'w.tr.belowMinWage')?.vars).toEqual({ min: '33030.00' });
    expect(warning(r, 'w.tr.leaveUnknown')?.vars).toEqual({ days: 20 }); // 7 años completos
    expect(hasWarning(run({ start: '2026-03-01' }), 'w.tr.leaveUnknown')).toBe(false); // menos de un año: aún sin derecho
  });
  it('fecha posterior a la próxima revisión avisa; anterior a 2025 usa los primeros parámetros', () => {
    expect(hasWarning(run({ end: '2027-02-01' }), 'w.paramsReview')).toBe(true);
    expect(hasWarning(run({ end: '2024-12-31' }), 'w.paramsBefore')).toBe(true);
  });
  it('validación: campos fuera de rango y opciones desconocidas', () => {
    expect(validateWith(TR, base({ advanced: { trLeaveDays: '-1' } })).errors.map((e) => e.key)).toContain('e.field');
    expect(validateWith(TR, base({ advanced: { trResignReason: 'other' } })).errors.map((e) => e.key)).toContain('e.field');
    expect(validateWith(TR, base({ advanced: { trTaxRate: '50' } })).errors.map((e) => e.key)).toContain('e.field');
    expect(validateWith(TR, base({ salary: '9000000' })).errors.map((e) => e.key)).toContain('e.salaryImplausible');
    expect(validateWith(TR, base()).ok).toBe(true);
  });
  it('comparador: un total por tipo, con el despido como el que más paga', () => {
    const c = compareWith(TR, base());
    expect(c.map((x) => x.type)).toEqual(['isverenFesih', 'isciHakliFesih', 'belirliSureli', 'istifa', 'ikale', 'hakliNedenFesih']);
    expect(c[0]!.diff).toBe('0.00');
    expect(Number(c.find((x) => x.type === 'istifa')!.diff)).toBeLessThan(0);
  });
});

describe('Türkiye · auditoría de importes brutos (8-11-2026), recalculados a mano', () => {
  // Fuentes: art. 14 L. 1475 y arts. 17, 53, 59 L. 4857 (mevzuat.gov.tr); topes de la tabla ÇSGB 1980-2026.
  const gross = (r: Result) => r.concepts.map((c) => [c.id, c.applies ? c.amount : null]);
  it('despido a los 11 meses: sin kıdem, preaviso de 4 semanas', () => {
    // 9-12-2025 → 8-11-2026 = 11 meses justos (< 1 año: sin kıdem). 45 000 / 30 = 1500 al día.
    // İhbar: 6 meses a 1,5 años → 4 semanas = 28 × 1500 = 42 000. Salario: 1-8 nov = 8 × 1500 = 12 000. Bruto 54 000.
    const r = run({ start: '2025-12-09', end: '2026-11-08', salary: '45000' });
    expect(r.seniority).toMatchObject({ years: 0, months: 11, days: 0 });
    expect(gross(r)).toEqual([['tr.salaryPending', '12000.00'], ['tr.leavePay', null], ['tr.notice', '42000.00'], ['tr.kidem', null]]);
    expect(r.gross).toBe('54000.00');
  });
  it('despido a 1 año y 5 meses con ayudas y vacaciones: preaviso de 4 semanas', () => {
    // 9-6-2025 → 8-11-2026 = 1 a 5 m (17 meses < 18 → 4 semanas). Giydirilmiş 60 000 + 3000 = 63 000 (2100 al día).
    // Kıdem: 63 000 × (1 + 5/12) = 89 250. İhbar: 28 × 2100 = 58 800. Vacaciones (sin ayudas): 5 × 2000 = 10 000.
    // Salario: 8 × 2000 = 16 000. Bruto 174 050.
    const r = run({ start: '2025-06-09', end: '2026-11-08', salary: '60000', advanced: { trExtras: '3000', trLeaveDays: '5' } });
    expect(r.seniority).toMatchObject({ years: 1, months: 5, days: 0 });
    expect(gross(r)).toEqual([['tr.salaryPending', '16000.00'], ['tr.leavePay', '10000.00'], ['tr.notice', '58800.00'], ['tr.kidem', '89250.00']]);
    expect(r.gross).toBe('174050.00');
  });
  it('9 años por encima del tope: cambio de tope entre el 30-6-2026 y el 1-7-2026', () => {
    // 100 000 al mes; preaviso 8 semanas = 56 × 3333,333… = 186 666,67 en los cuatro casos.
    // 1-3-2017 → 28-2-2026 = 9 a: 64 948,77 × 9 = 584 538,93; febrero completo = 30 días = 100 000. Bruto 871 205,60.
    const h1 = run({ start: '2017-03-01', end: '2026-02-28', salary: '100000' });
    expect(h1.params.version).toBe('TR-2026.1');
    expect(gross(h1)).toEqual([['tr.salaryPending', '100000.00'], ['tr.leavePay', null], ['tr.notice', '186666.67'], ['tr.kidem', '584538.93']]);
    expect(h1.gross).toBe('871205.60');
    // 1-9-2017 → 31-8-2026 = 9 a: 73 729,87 × 9 = 663 568,83; agosto completo = 100 000. Bruto 950 235,50.
    const h2 = run({ start: '2017-09-01', end: '2026-08-31', salary: '100000' });
    expect(h2.params.version).toBe('TR-2026.2');
    expect(gross(h2)).toEqual([['tr.salaryPending', '100000.00'], ['tr.leavePay', null], ['tr.notice', '186666.67'], ['tr.kidem', '663568.83']]);
    expect(h2.gross).toBe('950235.50');
    // Mismo inicio 1-7-2017: baja el 30-6-2026 (9 a) → 584 538,93; baja el 1-7-2026 (9 a 1 d) → 73 729,87 × (9 + 1/365) = 663 770,83.
    expect(concept(run({ start: '2017-07-01', end: '2026-06-30', salary: '100000' }), 'tr.kidem').amount).toBe('584538.93');
    const jul = run({ start: '2017-07-01', end: '2026-07-01', salary: '100000' });
    expect(concept(jul, 'tr.kidem').amount).toBe('663770.83');
    expect(concept(jul, 'tr.salaryPending').amount).toBe('3333.33'); // 1 día
  });
  it('dimisión sin causa: solo salario y vacaciones (con el salario sin ayudas)', () => {
    // 1-3-2021 → 8-11-2026; 40 000 / 30 = 1333,333…; las ayudas (2000) no cuentan para las vacaciones (arts. 57 y 59).
    // Salario: 8 días = 10 666,67. Vacaciones: 12 × 1333,333… = 16 000. Sin kıdem (art. 14) ni preaviso a favor del trabajador.
    const r = run({ type: 'istifa', start: '2021-03-01', salary: '40000', advanced: { trResignReason: 'none', trLeaveDays: '12', trExtras: '2000' } });
    expect(gross(r)).toEqual([['tr.salaryPending', '10666.67'], ['tr.leavePay', '16000.00'], ['tr.notice', null], ['tr.kidem', null]]);
    expect(r.gross).toBe('26666.67');
  });
  it('fin de mes: baja el 31, alta el 29 de febrero y alta el 31', () => {
    // 1-1-2020 → 31-12-2026 = 7 a. 50 000: kıdem 350 000; preaviso 56 × 1666,666… = 93 333,33; diciembre completo = 30 días.
    const dec = run({ start: '2020-01-01', end: '2026-12-31', salary: '50000' });
    expect(dec.seniority).toMatchObject({ years: 7, months: 0, days: 0 });
    expect(dec.gross).toBe('493333.33'); // 350 000 + 93 333,33 + 50 000
    // 29-2-2024 → 28-2-2026 = 2 a justos. 36 000 (1200 al día): kıdem 72 000; preaviso 6 semanas = 42 × 1200 = 50 400;
    // febrero completo = 36 000. Bruto 158 400.
    const feb = run({ start: '2024-02-29', end: '2026-02-28', salary: '36000' });
    expect(feb.seniority).toMatchObject({ years: 2, months: 0, days: 0 });
    expect(gross(feb)).toEqual([['tr.salaryPending', '36000.00'], ['tr.leavePay', null], ['tr.notice', '50400.00'], ['tr.kidem', '72000.00']]);
    // 31-1-2023 → 31-3-2026: un día más que 1-2-2023 → 31-3-2026 (3 a 2 m) = 3 a 2 m 1 d.
    // Kıdem: 36 000 × (3 + 2/12 + 1/365) = 114 000 + 98,63 = 114 098,63. Más de 3 años → 8 semanas = 56 × 1200 = 67 200.
    const jan31 = run({ start: '2023-01-31', end: '2026-03-31', salary: '36000' });
    expect(jan31.seniority).toMatchObject({ years: 3, months: 2, days: 1 });
    expect(concept(jan31, 'tr.kidem').amount).toBe('114098.63');
    expect(concept(jan31, 'tr.notice').amount).toBe('67200.00');
  });
});

/* ---------- propiedades ---------- */
const TYPES = TR.terminationTypes.map((t) => t.id);
const arbDate = (from: number, to: number) => fc.integer({ min: from, max: to }).map((n) => new Date(n * 86400000).toISOString().slice(0, 10));
const plusDays = (iso: string, n: number) => new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) + n * 86400000).toISOString().slice(0, 10);
const arbInput = fc.record({
  type: fc.constantFrom(...TYPES),
  start: arbDate(10957, 20800), // 2000 → 2026
  len: fc.integer({ min: 0, max: 26 * 365 }),
  salary: fc.integer({ min: 1, max: 2000000 }),
  extras: fc.constantFrom('0', '2500', '15000'),
  reason: fc.constantFrom('none', 'military', 'retirement', 'insurance', 'marriage'),
  who: fc.constantFrom('auto', 'employer', 'employee'),
  notice: fc.constantFrom('true', 'false'),
  leave: fc.integer({ min: 0, max: 60 }),
  tax: fc.constantFrom('', '15', '27', '40'),
}).map(({ type, start, len, salary, extras, reason, who, notice, leave, tax }) => base({
  type, start, end: plusDays(start, len), salary: String(salary),
  advanced: { trExtras: extras, trResignReason: reason, trNonRenewal: who, trNoticeGiven: notice, trLeaveDays: String(leave), trTaxRate: tax },
}));

describe('Türkiye · propiedades', () => {
  it('importes nunca negativos, bruto = suma de conceptos aplicados y neto = bruto − deducciones', () => {
    fc.assert(fc.property(arbInput, (input) => {
      const r = runWith(TR, input);
      for (const c of [...r.concepts, ...r.deductions]) expect(Number(c.amount)).toBeGreaterThanOrEqual(0);
      expect(Math.round(Number(r.gross) * 100)).toBe(centsOfApplied(r));
      if (r.net !== null) expect(Math.round(Number(r.net) * 100)).toBe(Math.round(Number(r.gross) * 100) - Math.round(Number(r.deducted) * 100));
      expect(r.net === null).toBe(input.advanced.trTaxRate === '');
    }), { numRuns: 400 });
  });
  it('la kıdem y el preaviso no bajan si sube el salario o la antigüedad', () => {
    fc.assert(fc.property(arbInput, fc.integer({ min: 1, max: 100000 }), fc.integer({ min: 1, max: 800 }), (input, more, moreDays) => {
      const r = runWith(TR, input);
      const richer = runWith(TR, { ...input, salary: String(Number(input.salary) + more) });
      const longer = runWith(TR, { ...input, end: plusDays(input.end, moreDays) });
      for (const id of ['tr.kidem', 'tr.notice']) {
        const a = Number(concept(r, id).amount);
        expect(Number(concept(richer, id).amount)).toBeGreaterThanOrEqual(a);
        expect(Number(concept(longer, id).amount)).toBeGreaterThanOrEqual(a);
      }
    }), { numRuns: 300 });
  });
  it('la kıdem nunca pasa del tope por año de servicio', () => {
    fc.assert(fc.property(arbInput, (input) => {
      const r = runWith(TR, input);
      const k = concept(r, 'tr.kidem');
      const years = r.seniority.years + r.seniority.months / 12 + r.seniority.days / 365;
      expect(Number(k.amount)).toBeLessThanOrEqual(Number(r.params.values.kidemCap) * years + 0.01);
      if (k.cap) expect(Number(k.cap.uncapped)).toBeGreaterThan(Number(k.amount));
      if (k.applies) expect(r.seniority.years).toBeGreaterThanOrEqual(1);
    }), { numRuns: 300 });
  });
});

/* ---------- textos ---------- */
describe('Türkiye · textos', () => {
  const inputs: CalcInput[] = [
    ...TYPES.map((type) => base({ type })),
    base({ advanced: { trNoticeGiven: 'true', trTaxRate: '20', trLeaveDays: '4' } }),
    base({ start: '2025-01-01', end: '2026-06-30' }), // año y medio exacto
    base({ start: '2026-09-09', end: '2026-11-08' }), // periodo de prueba y menos de un año
    base({ start: '2016-07-01', end: '2026-11-30', salary: '400000' }), // topes de kıdem y de cotización
    base({ advanced: { trUnpaidDays: '0' } }),
    base({ salary: '30000' }),
    ...['none', 'military', 'retirement', 'insurance', 'marriage'].map((reason) => base({ type: 'istifa', advanced: { trResignReason: reason } })),
    ...['auto', 'employer', 'employee'].map((who) => base({ type: 'belirliSureli', advanced: { trNonRenewal: who } })),
    base({ type: 'isciHakliFesih', start: '2026-03-01' }),
  ];
  it('no falta ninguna clave en es ni en en', () => {
    expect(missingI18n(TR, TR_I18N, inputs)).toEqual([]);
  });
  it('es y en tienen las mismas claves', () => {
    expect(flatKeys(TR_I18N.en).sort()).toEqual(flatKeys(TR_I18N.es).sort());
  });
});
