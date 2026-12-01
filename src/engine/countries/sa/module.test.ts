/* Arabia Saudí: ejemplos verificados a mano con el Labor Law vigente (texto consolidado del HRSD tras el Real Decreto M/44,
   en vigor desde el 19-2-2025) y pruebas de propiedades.
   Convenciones: salario diario = mensual / 30 (art. 2, "mes" = 30 días); años de servicio = años + meses / 12 + días / 365
   de calendario contando el día de fin. Award (art. 84): ½ mes por año de los 5 primeros + 1 mes por año siguiente.
   Dimisión (art. 85): 0 con < 2 años; 1/3 de 2 a 5 años (5 incluidos); 2/3 de más de 5 a menos de 10; entero con 10 o más.
   Art. 77: 15 días por año (indefinido) o salarios del tiempo restante (temporal), mínimo 2 meses.
   GOSI del trabajador saudí: régimen antiguo 9 % + 0,75 %; nuevo 9 % (hasta jun. 2025), 9,5 % (jul. 2025-jun. 2026),
   10 % (desde jul. 2026) + 0,75 %; tope de 45 000 SAR.

   Contraste externo: la calculadora oficial (qiwa.sa/en/end-service, enlazada desde la guía del HRSD) rechaza las peticiones
   automáticas ("Request Rejected") y no se ha podido usar. No hay un ejemplo numérico oficial publicado; el bloque
   "reglas publicadas por el HRSD" reproduce los casos de la infografía oficial
   https://www.hrsd.gov.sa/media-center/media/leendofservice (imagen /sites/default/files/2023-07/نهاية-الخدمة-01.png)
   y del artículo https://www.hrsd.gov.sa/en/knowledge-centre/articles/317. */
import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { compareWith, runWith, validateWith } from '../../run';
import { centsOfApplied, flatKeys, missingI18n } from '../../testkit';
import type { CalcInput, Result } from '../../types';
import { SA, autoSalaryDays, resignationShare, serviceYears } from './module';
import { SA_I18N } from '@/i18n/countries/sa';
import { big } from '../../money';

const base = (over: Partial<CalcInput> = {}): CalcInput => ({
  country: 'SA', type: 'unfair', start: '2019-03-01', end: '2026-11-08', salary: '10000', salaryUnit: 'month', advanced: {}, ...over,
});
const run = (over: Partial<CalcInput> = {}) => runWith(SA, base(over));
const concept = (r: Result, id: string) => r.concepts.find((c) => c.id === id)!;
const gosi = (r: Result) => r.deductions.find((d) => d.id === 'sa.gosi');
const hasWarning = (r: Result, key: string) => r.warnings.some((w) => w.key === key);
const severanceOf = (r: Result) => r.concepts.filter((c) => c.applies && c.category === 'severance').reduce((a, c) => a + Number(c.amount), 0);

describe('Arabia Saudí · utilidades', () => {
  it('años de servicio: años + meses / 12 + días / 365', () => {
    expect(serviceYears('2019-03-01', '2026-11-08').toFixed(6)).toBe('7.688584'); // 7 a 8 m 8 d
    expect(serviceYears('2021-11-09', '2026-11-08').toFixed(6)).toBe('5.000000'); // 5 años justos
    expect(serviceYears('2024-02-29', '2026-02-28').toFixed(6)).toBe('2.000000'); // ingreso un 29 de febrero
  });
  it('reparto de la dimisión (art. 85)', () => {
    const s = (y: string) => resignationShare(big(y));
    expect(s('1.999')).toEqual({ num: 0, den: 1 });
    expect(s('2')).toEqual({ num: 1, den: 3 });
    expect(s('5')).toEqual({ num: 1, den: 3 });
    expect(s('5.0001')).toEqual({ num: 2, den: 3 });
    expect(s('9.9999')).toEqual({ num: 2, den: 3 });
    expect(s('10')).toEqual({ num: 1, den: 1 });
  });
  it('días de salario del último mes: mes completo = 30', () => {
    expect(autoSalaryDays('2019-03-01', '2026-11-08')).toBe(8);
    expect(autoSalaryDays('2019-03-01', '2026-10-31')).toBe(30);
    expect(autoSalaryDays('2019-03-01', '2026-02-28')).toBe(30);
    expect(autoSalaryDays('2026-10-20', '2026-10-31')).toBe(12);
  });
});

describe('Arabia Saudí · despido sin causa legítima (arts. 77 y 84)', () => {
  it('indefinido, 7 a 8 m 8 d, 10 000 SAR: award + 15 días por año', () => {
    // Y = 7 + 8/12 + 8/365 = 7,688584. Award = 10 000 × (0,5 × 5 + 2,688584) = 51 885,84.
    // Art. 77 = 10 000 / 30 × 15 × 7,688584 = 38 442,92 (> 2 meses = 20 000). Salario: 8 días × 333,33 = 2666,67.
    const r = run();
    expect(r.seniority).toMatchObject({ years: 7, months: 8, days: 8 });
    expect(concept(r, 'sa.award').amount).toBe('51885.84');
    expect(concept(r, 'sa.award').formula?.key).toBe('f.sa.awardOver5');
    expect(concept(r, 'sa.art77').amount).toBe('38442.92');
    expect(concept(r, 'sa.art77').formula?.key).toBe('f.sa.art77Indefinite');
    expect(concept(r, 'sa.salaryDays').amount).toBe('2666.67');
    expect(concept(r, 'sa.notice').applies).toBe(false); // por defecto la empresa preavisó
    expect(concept(r, 'sa.leave').applies).toBe(false);
    expect(r.gross).toBe('92995.43');
    expect(r.net).toBe('92995.43'); // sin impuesto sobre la renta y sin GOSI (no saudí)
    expect(r.deductions).toEqual([]);
    expect(r.params.version).toBe('SA-2026.2');
    expect(r.rules.id).toBe('SA-LL-2025');
    expect(hasWarning(r, 'w.sa.art77Fraction')).toBe(true);
    expect(hasWarning(r, 'w.sa.fractions')).toBe(true);
  });
  it('1 año y medio sin preaviso: se aplica el mínimo de 2 meses y se suman 60 días de preaviso', () => {
    // Y = 1,5. Award = 8000 × 0,5 × 1,5 = 6000. Art. 77: 8000 / 30 × 15 × 1,5 = 6000 < 16 000 → 16 000.
    // Preaviso: 60 × 266,67 = 16 000. Salario de octubre completo: 8000. Total 46 000.
    const r = run({ start: '2025-05-01', end: '2026-10-31', salary: '8000', advanced: { saNoticeGiven: 'false' } });
    expect(concept(r, 'sa.award').amount).toBe('6000.00');
    expect(concept(r, 'sa.award').formula?.key).toBe('f.sa.awardUpTo5');
    expect(concept(r, 'sa.art77').amount).toBe('16000.00');
    expect(concept(r, 'sa.art77').formula?.key).toBe('f.sa.art77IndefiniteMin');
    expect(concept(r, 'sa.notice').amount).toBe('16000.00');
    expect(concept(r, 'sa.salaryDays').amount).toBe('8000.00');
    expect(r.gross).toBe('46000.00');
  });
  it('contrato temporal: salarios del tiempo restante (7,5 meses) y no hay preaviso', () => {
    // Y = 2,5 → award 12 000 × 0,5 × 2,5 = 15 000. Art. 77: 7,5 × 12 000 = 90 000. Salario de junio: 12 000.
    const r = run({ start: '2024-01-01', end: '2026-06-30', salary: '12000', advanced: { saContract: 'fixed', saRemainingMonths: '7.5' } });
    expect(concept(r, 'sa.award').amount).toBe('15000.00');
    expect(concept(r, 'sa.art77').amount).toBe('90000.00');
    expect(concept(r, 'sa.notice').reason?.key).toBe('r.sa.noticeFixed');
    expect(r.gross).toBe('117000.00');
    expect(r.params.version).toBe('SA-2025.2');
  });
  it('contrato temporal con 1 mes restante: mínimo de 2 meses (24 000)', () => {
    const r = run({ start: '2024-01-01', end: '2026-06-30', salary: '12000', advanced: { saContract: 'fixed', saRemainingMonths: '1' } });
    expect(concept(r, 'sa.art77').amount).toBe('24000.00');
    expect(concept(r, 'sa.art77').formula?.key).toBe('f.sa.art77FixedMin');
  });
  it('menos de un año (6 meses): award proporcional y mínimo de 2 meses', () => {
    // Y = 0,5 → 6000 × 0,5 × 0,5 = 1500. Art. 77: mínimo 12 000. Salario de agosto: 6000.
    const r = run({ start: '2026-03-01', end: '2026-08-31', salary: '6000' });
    expect(concept(r, 'sa.award').amount).toBe('1500.00');
    expect(concept(r, 'sa.art77').amount).toBe('12000.00');
    expect(r.gross).toBe('19500.00');
    expect(hasWarning(r, 'w.sa.probation')).toBe(false); // 184 días > 180
  });
  it('dentro de los 180 días avisa del periodo de prueba (art. 54)', () => {
    const r = run({ start: '2026-06-01', end: '2026-09-15' });
    expect(hasWarning(r, 'w.sa.probation')).toBe(true);
  });
});

describe('Arabia Saudí · terminación por la empresa con causa legítima (arts. 74, 75 y 84)', () => {
  it('10 años justos: award entero, preaviso cumplido', () => {
    // Y = 10 → 15 000 × (2,5 + 5) = 112 500. Salario de diciembre: 15 000.
    const r = run({ type: 'employer', start: '2016-01-01', end: '2025-12-31', salary: '15000' });
    expect(concept(r, 'sa.award').amount).toBe('112500.00');
    expect(concept(r, 'sa.art77').reason?.key).toBe('r.sa.art77Legit');
    expect(concept(r, 'sa.notice').reason?.key).toBe('r.sa.noticeGiven');
    expect(r.gross).toBe('127500.00');
  });
  it('sin preaviso: 60 días de salario (art. 76)', () => {
    // 2022-07-15 → 2026-11-08 = 4 a 3 m 25 d → Y = 4,318493. Award = 4500 × 4,318493 = 19 433,22.
    // Preaviso: 60 × 300 = 18 000. Salario: 8 × 300 = 2400.
    const r = run({ type: 'employer', start: '2022-07-15', end: '2026-11-08', salary: '9000', advanced: { saNoticeGiven: 'false' } });
    expect(r.seniority).toMatchObject({ years: 4, months: 3, days: 25 });
    expect(concept(r, 'sa.award').amount).toBe('19433.22');
    expect(concept(r, 'sa.notice').amount).toBe('18000.00');
    expect(r.gross).toBe('39833.22');
  });
  it('5 años justos y 12 días de vacaciones pendientes', () => {
    // Award = 20 000 × 0,5 × 5 = 50 000. Vacaciones: 12 × 666,67 = 8000. Salario de junio: 20 000.
    const r = run({ type: 'employer', start: '2021-07-01', end: '2026-06-30', salary: '20000', advanced: { saLeaveDays: '12' } });
    expect(concept(r, 'sa.award').amount).toBe('50000.00');
    expect(concept(r, 'sa.award').formula?.key).toBe('f.sa.awardUpTo5');
    expect(concept(r, 'sa.leave').amount).toBe('8000.00');
    expect(r.gross).toBe('78000.00');
    expect(hasWarning(r, 'w.sa.fractions')).toBe(false);
  });
  it('contrato temporal: sin preaviso y con aviso de que debería ser art. 77', () => {
    const r = run({ type: 'employer', advanced: { saContract: 'fixed' } });
    expect(concept(r, 'sa.notice').reason?.key).toBe('r.sa.noticeFixed');
    expect(hasWarning(r, 'w.sa.employerFixed')).toBe(true);
  });
});

describe('Arabia Saudí · salida del art. 81 (award entero)', () => {
  it('8 a 8 m 30 d con 7000 SAR', () => {
    // Y = 8 + 8/12 + 30/365 = 8,748858 → 7000 × (2,5 + 3,748858) = 43 742,01. Salario: 8 × 233,33 = 1866,67.
    const r = run({ type: 'article81', start: '2018-02-10', salary: '7000' });
    expect(r.seniority).toMatchObject({ years: 8, months: 8, days: 30 });
    expect(concept(r, 'sa.award').amount).toBe('43742.01');
    expect(concept(r, 'sa.art77').reason?.key).toBe('r.sa.art77Art81');
    expect(r.concepts.some((c) => c.id === 'sa.notice')).toBe(false);
    expect(r.gross).toBe('45608.68');
  });
  it('1 año: award entero aunque no llegue a 2 años (en la dimisión sería 0)', () => {
    const r = run({ type: 'article81', start: '2025-06-01', end: '2026-05-31', salary: '5000' });
    expect(concept(r, 'sa.award').amount).toBe('2500.00');
    expect(concept(run({ type: 'resignation', start: '2025-06-01', end: '2026-05-31', salary: '5000' }), 'sa.award').applies).toBe(false);
  });
  it('12 años: 10 000 × (2,5 + 7) = 95 000', () => {
    expect(concept(run({ type: 'article81', start: '2014-11-09' }), 'sa.award').amount).toBe('95000.00');
  });
});

describe('Arabia Saudí · fin de contrato temporal (art. 74.2)', () => {
  it('3 años con 11 000 SAR: 16 500', () => {
    const r = run({ type: 'expiry', start: '2023-09-01', end: '2026-08-31', salary: '11000' });
    expect(concept(r, 'sa.award').amount).toBe('16500.00');
    expect(concept(r, 'sa.art77').reason?.key).toBe('r.sa.art77Expiry');
    expect(r.gross).toBe('27500.00');
    expect(hasWarning(r, 'w.sa.expiryNote')).toBe(true);
  });
  it('9 meses (menos de un año): 4000 × 0,5 × 0,75 = 1500', () => {
    expect(concept(run({ type: 'expiry', start: '2026-01-01', end: '2026-09-30', salary: '4000' }), 'sa.award').amount).toBe('1500.00');
  });
  it('7 años y 2 meses: 9000 × (2,5 + 2,1667) = 42 000', () => {
    expect(concept(run({ type: 'expiry', start: '2019-07-01', end: '2026-08-31', salary: '9000' }), 'sa.award').amount).toBe('42000.00');
  });
});

describe('Arabia Saudí · mutuo acuerdo (art. 74.1: award entero)', () => {
  it('6 a 10 m 8 d con 10 000 SAR', () => {
    // Y = 6 + 10/12 + 8/365 = 6,855251 → 25 000 + 18 552,51 = 43 552,51.
    const r = run({ type: 'mutual', start: '2020-01-01' });
    expect(concept(r, 'sa.award').amount).toBe('43552.51');
    expect(concept(r, 'sa.art77').reason?.key).toBe('r.sa.art77Mutual');
    expect(r.gross).toBe('46219.18');
    expect(hasWarning(r, 'w.sa.mutualNote')).toBe(true);
  });
  it('1 año y 9 meses: entero aunque no llegue a 2 años', () => {
    expect(concept(run({ type: 'mutual', start: '2025-02-01', end: '2026-10-31', salary: '6000' }), 'sa.award').amount).toBe('5250.00');
  });
  it('20 años con 25 000 SAR: 25 000 × 17,5 = 437 500', () => {
    expect(concept(run({ type: 'mutual', start: '2006-07-01', end: '2026-06-30', salary: '25000' }), 'sa.award').amount).toBe('437500.00');
  });
});

describe('Arabia Saudí · dimisión (arts. 85 y 87)', () => {
  const resign = (start: string, over: Partial<CalcInput> = {}) => run({ type: 'resignation', start, ...over });
  it('menos de 2 años (1 a 11 m 8 d): sin award', () => {
    const r = resign('2024-12-01');
    const a = concept(r, 'sa.award');
    expect(a.applies).toBe(false);
    expect(a.amount).toBe('0.00');
    expect(a.reason).toEqual({ key: 'r.sa.resignUnder2', vars: { years: '1.9386' } });
    expect(hasWarning(r, 'w.sa.fractions')).toBe(false);
    expect(hasWarning(r, 'w.sa.resignNotice')).toBe(true);
  });
  it('2 años justos: 1/3 de 10 000 = 3333,33', () => {
    const a = concept(resign('2024-11-09'), 'sa.award');
    expect(a.amount).toBe('3333.33');
    expect(a.formula).toMatchObject({ key: 'f.sa.awardShareUpTo5', vars: { full: '10000.00', share: '1/3' } });
  });
  it('5 años justos: todavía 1/3 de 25 000 = 8333,33', () => {
    expect(concept(resign('2021-11-09'), 'sa.award').amount).toBe('8333.33');
  });
  it('5 años y 1 día: 2/3 de 25 027,40 = 16 684,93', () => {
    const a = concept(resign('2021-11-08'), 'sa.award');
    expect(a.amount).toBe('16684.93');
    expect(a.formula).toMatchObject({ key: 'f.sa.awardShareOver5', vars: { share: '2/3' } });
  });
  it('9 a 11 m 30 d: 2/3 de 74 988,58 = 49 992,39', () => {
    expect(concept(resign('2016-11-10'), 'sa.award').amount).toBe('49992.39');
  });
  it('10 años justos: award entero (75 000)', () => {
    const a = concept(resign('2016-11-09'), 'sa.award');
    expect(a.amount).toBe('75000.00');
    expect(a.formula?.key).toBe('f.sa.awardOver5');
  });
  it('art. 87: trabajadora dentro de los 6 meses del matrimonio, award entero con 1 año', () => {
    const r = resign('2025-11-09', { advanced: { saResignReason: 'marriage' } });
    expect(concept(r, 'sa.award').amount).toBe('5000.00');
    expect(hasWarning(r, 'w.sa.art87Marriage')).toBe(true);
  });
  it('art. 87: fuerza mayor y parto, award entero', () => {
    expect(concept(resign('2024-12-01', { advanced: { saResignReason: 'forceMajeure' } }), 'sa.award').applies).toBe(true);
    expect(concept(resign('2021-11-09', { advanced: { saResignReason: 'childbirth' } }), 'sa.award').amount).toBe('25000.00');
  });
  it('año bisiesto: ingreso el 29-2-2024, el 28-2-2026 cumple 2 años y el 27-2-2026 no', () => {
    const a = resign('2024-02-29', { end: '2026-02-28' });
    expect(a.seniority).toMatchObject({ years: 2, months: 0, days: 0 });
    expect(concept(a, 'sa.award').amount).toBe('3333.33');
    expect(concept(a, 'sa.salaryDays').amount).toBe('10000.00'); // fin de mes: 30 días
    const b = resign('2024-02-29', { end: '2026-02-27' });
    expect(b.seniority).toMatchObject({ years: 1, months: 11, days: 30 });
    expect(concept(b, 'sa.award').applies).toBe(false);
    expect(concept(b, 'sa.salaryDays').amount).toBe('9000.00'); // 27 días
  });
  it('contrato temporal: aviso del procedimiento del art. 79 bis', () => {
    expect(hasWarning(resign('2020-01-01', { advanced: { saContract: 'fixed' } }), 'w.sa.resignFixed')).toBe(true);
  });
});

describe('Arabia Saudí · despido del art. 80 (sin award)', () => {
  it('cobra solo salario y vacaciones', () => {
    // Vacaciones: 10 × 333,33 = 3333,33. Salario: 2666,67. Total 6000.
    const r = run({ type: 'article80', start: '2020-01-01', advanced: { saLeaveDays: '10' } });
    expect(concept(r, 'sa.award')).toMatchObject({ applies: false, amount: '0.00', reason: { key: 'r.sa.awardArt80' } });
    expect(concept(r, 'sa.art77').reason?.key).toBe('r.sa.art77Art80');
    expect(concept(r, 'sa.notice').reason?.key).toBe('r.sa.noticeArt80');
    expect(r.gross).toBe('6000.00');
    expect(hasWarning(r, 'w.sa.fractions')).toBe(false);
  });
});

describe('Arabia Saudí · reglas publicadas por el HRSD (infografía y artículo 317)', () => {
  // La infografía oficial dice que el award es entero en toda terminación conforme a la ley distinta de la dimisión,
  // que en la dimisión es 1/3 "con no menos de 2 años y no más de 5", 2/3 "con más de 5 y menos de 10" y entero con 10,
  // y que es entero en la fuerza mayor y para la trabajadora dentro de los 6 meses del matrimonio o 3 del parto.
  // Caso: 6 años de servicio con 10 000 SAR → award entero 10 000 × (2,5 + 1) = 35 000.
  const six = { start: '2020-11-09', end: '2026-11-08' };
  it('entero en todo tipo distinto de la dimisión y del art. 80', () => {
    for (const type of ['unfair', 'employer', 'article81', 'expiry', 'mutual']) expect(concept(run({ ...six, type }), 'sa.award').amount).toBe('35000.00');
  });
  it('dimisión: 2/3 con 6 años (23 333,33); entero con art. 87', () => {
    expect(concept(run({ ...six, type: 'resignation' }), 'sa.award').amount).toBe('23333.33');
    expect(concept(run({ ...six, type: 'resignation', advanced: { saResignReason: 'forceMajeure' } }), 'sa.award').amount).toBe('35000.00');
  });
});

describe('Arabia Saudí · GOSI del trabajador saudí (solo sobre el salario del último mes)', () => {
  it('régimen antiguo: 9 % + 0,75 % sobre 8 días del salario indicado', () => {
    // Base: 10 000 × 8 / 30 = 2666,67 × 9,75 % = 260,00. Neto = 92 995,43 − 260 = 92 735,43.
    const r = run({ advanced: { saSaudi: 'true' } });
    expect(gosi(r)!.amount).toBe('260.00');
    expect(gosi(r)!.formula?.vars).toMatchObject({ rate: '9.75', annuity: '9', saned: '0.75' });
    expect(r.net).toBe('92735.43');
    expect(hasWarning(r, 'w.sa.gosiWageAssumed')).toBe(true);
    expect(hasWarning(r, 'w.sa.gosiNote')).toBe(true);
  });
  it('régimen nuevo desde julio de 2026: 10 % + 0,75 % sobre base + vivienda (7000)', () => {
    const r = run({ type: 'employer', start: '2025-01-01', end: '2026-10-31', salary: '9000', advanced: { saSaudi: 'true', saGosiScheme: 'new', saGosiWage: '7000' } });
    expect(gosi(r)!.amount).toBe('752.50');
    expect(hasWarning(r, 'w.sa.gosiNew')).toBe(true);
    expect(hasWarning(r, 'w.sa.gosiWageAssumed')).toBe(false);
  });
  it('régimen nuevo de julio de 2025 a junio de 2026: 9,5 % + 0,75 %', () => {
    const r = run({ type: 'employer', start: '2025-01-01', end: '2026-03-31', salary: '9000', advanced: { saSaudi: 'true', saGosiScheme: 'new', saGosiWage: '7000' } });
    expect(r.params.version).toBe('SA-2025.2');
    expect(gosi(r)!.amount).toBe('717.50');
  });
  it('régimen nuevo hasta junio de 2025: 9 % + 0,75 %', () => {
    const r = run({ type: 'employer', start: '2024-08-01', end: '2025-05-31', salary: '9000', advanced: { saSaudi: 'true', saGosiScheme: 'new', saGosiWage: '7000' } });
    expect(r.params.version).toBe('SA-2025.1');
    expect(gosi(r)!.amount).toBe('682.50');
  });
  it('tope de 45 000 SAR: 45 000 × 9,75 % = 4387,50 (sin tope 5850)', () => {
    const r = run({ end: '2026-10-31', salary: '80000', advanced: { saSaudi: 'true', saGosiWage: '60000' } });
    expect(gosi(r)!.amount).toBe('4387.50');
    expect(gosi(r)!.cap?.uncapped).toBe('5850.00');
  });
  it('si el último mes ya está pagado no hay descuento', () => {
    const r = run({ advanced: { saSaudi: 'true', saSalaryDays: '0' } });
    expect(gosi(r)).toBeUndefined();
    expect(concept(r, 'sa.salaryDays').reason?.key).toBe('r.sa.salaryPaid');
    expect(r.net).toBe(r.gross);
  });
});

describe('Arabia Saudí · fechas, reglas y validación', () => {
  it('antes del 19-2-2025 se usa la versión anterior de las reglas y se avisa', () => {
    const r = run({ end: '2024-12-31' });
    expect(r.rules.id).toBe('SA-LL-1436');
    expect(hasWarning(r, 'w.sa.preReform')).toBe(true);
    expect(hasWarning(r, 'w.paramsBefore')).toBe(true);
    // El preaviso de 30 días del trabajador es de la reforma: no se cita en dimisiones anteriores.
    const old = run({ type: 'resignation', end: '2025-02-18' });
    expect(hasWarning(old, 'w.sa.resignNotice')).toBe(false);
    expect(hasWarning(run({ type: 'resignation', end: '2025-02-19' }), 'w.sa.resignNotice')).toBe(true);
    expect(run({ end: '2025-02-19' }).rules.id).toBe('SA-LL-2025');
  });
  it('después de la próxima revisión (junio de 2027) avisa', () => {
    expect(hasWarning(run({ end: '2027-07-15' }), 'w.paramsReview')).toBe(true);
  });
  it('los parámetros pendientes se muestran', () => {
    expect(hasWarning(run(), 'w.paramsPending')).toBe(true);
  });
  it('un solo día de trabajo', () => {
    const r = run({ start: '2026-11-08', end: '2026-11-08' });
    expect(r.seniority).toEqual({ years: 0, months: 0, days: 1, totalDays: 1 });
    expect(concept(r, 'sa.award').amount).toBe('13.70'); // 5000 × 1/365
  });
  it('salario anual de enlaces antiguos: se divide entre 12', () => {
    expect(run({ salary: '120000', salaryUnit: 'year' }).gross).toBe(run().gross);
  });
  it('validación: tipo, campos y salario', () => {
    expect(validateWith(SA, base({ type: 'xx' })).errors.map((e) => e.key)).toContain('e.type');
    expect(validateWith(SA, base({ salary: '0' })).errors.map((e) => e.key)).toContain('e.salary');
    expect(validateWith(SA, base({ salary: '600000' })).errors.map((e) => e.key)).toContain('e.salaryImplausible');
    expect(validateWith(SA, base({ advanced: { saSalaryDays: '31' } })).errors.map((e) => e.key)).toContain('e.field');
    expect(validateWith(SA, base({ advanced: { saResignReason: 'other' } })).errors.map((e) => e.key)).toContain('e.field');
    expect(validateWith(SA, base()).ok).toBe(true);
  });
  it('comparador: un total por tipo', () => {
    const c = compareWith(SA, base());
    expect(c.map((x) => x.type)).toEqual(['unfair', 'employer', 'article81', 'expiry', 'mutual', 'resignation', 'article80']);
    expect(c[0]!.diff).toBe('0.00');
    expect(Number(c.find((x) => x.type === 'article80')!.diff)).toBeLessThan(0);
  });
  it('las reglas resumidas de las tarjetas caben en 45 caracteres', () => {
    for (const lang of ['es', 'en', 'ar'] as const) for (const v of Object.values(SA_I18N[lang]!.typeChip!)) expect(v.length).toBeLessThanOrEqual(45);
  });
});

describe('Arabia Saudí · auditoría de nov. 2026 (cálculo a mano, 10 000 SAR salvo indicación)', () => {
  // Texto contrastado: Labor Law consolidado del HRSD (nov. 2025) y traducción inglesa del HRSD de los arts. 50-88 y 89-118.
  // Arts. 77 (sin cambios desde M/46 de 1436H), 84, 85 y 87 sin cambios en 2025; art. 75 reformado (60/30 días, salario mensual).
  // Diario = 10 000 / 30 = 333,333…
  it('dimisión con 1 a 11 m: sin award; solo octubre entero', () => {
    // 2024-12-01 → 2026-10-31 = 1 a 11 m 0 d → Y = 1,9167 < 2 → 0 (art. 85). Salario: 30 días = 10 000.
    const r = run({ type: 'resignation', start: '2024-12-01', end: '2026-10-31' });
    expect(concept(r, 'sa.award').applies).toBe(false);
    expect(r.gross).toBe('10000.00');
  });
  it('dimisión con 4 años y 10 días de vacaciones: 1/3 del award', () => {
    // Y = 4 → entero 10 000 × 0,5 × 4 = 20 000 → 1/3 = 6666,67. Salario: 8 días × 333,33 = 2666,67.
    // Vacaciones: 10 × 333,33 = 3333,33. Total 12 666,67.
    const r = run({ type: 'resignation', start: '2022-11-09', end: '2026-11-08', advanced: { saLeaveDays: '10' } });
    expect(concept(r, 'sa.award').amount).toBe('6666.67');
    expect(concept(r, 'sa.leave').amount).toBe('3333.33');
    expect(r.gross).toBe('12666.67');
  });
  it('dimisión con 7 a 6 m: 2/3 del award', () => {
    // Y = 7,5 → entero 10 000 × (2,5 + 2,5) = 50 000 → 2/3 = 33 333,33. Salario de octubre 10 000. Total 43 333,33.
    const r = run({ type: 'resignation', start: '2019-05-01', end: '2026-10-31' });
    expect(concept(r, 'sa.award').amount).toBe('33333.33');
    expect(r.gross).toBe('43333.33');
  });
  it('dimisión con 12 años y 30 días de vacaciones: award entero', () => {
    // Y = 12 → 10 000 × (2,5 + 7) = 95 000. Vacaciones 30 × 333,33 = 10 000. Salario 10 000. Total 115 000.
    const r = run({ type: 'resignation', start: '2014-11-01', end: '2026-10-31', advanced: { saLeaveDays: '30' } });
    expect(concept(r, 'sa.award').amount).toBe('95000.00');
    expect(r.gross).toBe('115000.00');
  });
  it('sin causa legítima con 1 año y sin preaviso: mínimo de 2 meses + 60 días', () => {
    // Award 10 000 × 0,5 × 1 = 5000. Art. 77: 15 × 333,33 × 1 = 5000 < 20 000 → 20 000.
    // Preaviso: 60 × 333,33 = 20 000 (art. 76). Salario 10 000. Total 55 000.
    const r = run({ start: '2025-11-01', end: '2026-10-31', advanced: { saNoticeGiven: 'false' } });
    expect(concept(r, 'sa.award').amount).toBe('5000.00');
    expect(concept(r, 'sa.art77').amount).toBe('20000.00');
    expect(concept(r, 'sa.notice').amount).toBe('20000.00');
    expect(r.gross).toBe('55000.00');
  });
  it('sin causa legítima con 9 años: 15 días por año', () => {
    // Award 10 000 × (2,5 + 4) = 65 000. Art. 77: 15 × 333,33 × 9 = 45 000 > 20 000. Salario 10 000. Total 120 000.
    const r = run({ start: '2017-11-01', end: '2026-10-31' });
    expect(concept(r, 'sa.award').amount).toBe('65000.00');
    expect(concept(r, 'sa.art77').amount).toBe('45000.00');
    expect(r.gross).toBe('120000.00');
  });
  it('temporal terminado antes de tiempo, 12 000 SAR y 9 meses restantes', () => {
    // Y = 2,25 → 12 000 × 0,5 × 2,25 = 13 500. Art. 77.2: 9 × 12 000 = 108 000. Salario de marzo 12 000. Total 133 500.
    const r = run({ start: '2024-01-01', end: '2026-03-31', salary: '12000', advanced: { saContract: 'fixed', saRemainingMonths: '9' } });
    expect(concept(r, 'sa.art77').amount).toBe('108000.00');
    expect(r.gross).toBe('133500.00');
  });
  it('fin el 29-2-2028 con 9000 SAR y el 31-12-2026 con inicio un 15', () => {
    // 2021-03-01 → 2028-02-29 = 7 a justos → 9000 × (2,5 + 2) = 40 500. Febrero entero = 30 días = 9000. Total 49 500.
    const a = run({ type: 'employer', start: '2021-03-01', end: '2028-02-29', salary: '9000' });
    expect(a.seniority).toMatchObject({ years: 7, months: 0, days: 0 });
    expect(a.gross).toBe('49500.00');
    // 2019-03-15 → 2026-12-31 = 7 a 9 m 17 d → Y = 7,796575 → 10 000 × (2,5 + 2,796575) = 52 965,75. Diciembre 10 000.
    const b = run({ type: 'mutual', start: '2019-03-15', end: '2026-12-31' });
    expect(b.seniority).toMatchObject({ years: 7, months: 9, days: 17 });
    expect(concept(b, 'sa.award').amount).toBe('52965.75');
    expect(b.gross).toBe('62965.75');
  });
  it('avisa de que los plazos se cuentan en años gregorianos (art. 10: hégira salvo pacto)', () => {
    expect(hasWarning(run({ type: 'resignation' }), 'w.sa.hijri')).toBe(true);
    expect(hasWarning(run({ type: 'article80' }), 'w.sa.hijri')).toBe(false);
  });
});

/* ---------- propiedades ---------- */
const addDaysIso = (iso: string, n: number) => new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) + n * 86400000).toISOString().slice(0, 10);
const arbDate = (from: number, to: number) => fc.integer({ min: from, max: to }).map((n) => new Date(n * 86400000).toISOString().slice(0, 10));
const arbInput = fc.record({
  type: fc.constantFrom(...SA.terminationTypes.map((t) => t.id)),
  start: arbDate(10957, 20800), // 2000 → 2026
  len: fc.integer({ min: 0, max: 30 * 365 }),
  salary: fc.integer({ min: 1, max: 200000 }),
  contract: fc.constantFrom('indefinite', 'fixed'),
  remaining: fc.constantFrom('0', '1', '3.5', '24'),
  notice: fc.constantFrom('true', 'false'),
  reason: fc.constantFrom('ordinary', 'ordinary', 'forceMajeure', 'marriage', 'childbirth'),
  leave: fc.constantFrom('0', '5', '21.5'),
  saudi: fc.constantFrom('false', 'true'),
  scheme: fc.constantFrom('legacy', 'new'),
  gosiWage: fc.constantFrom('', '4000', '50000'),
}).map((x) => base({
  type: x.type, start: x.start, end: addDaysIso(x.start, x.len), salary: String(x.salary),
  advanced: { saContract: x.contract, saRemainingMonths: x.remaining, saNoticeGiven: x.notice, saResignReason: x.reason, saLeaveDays: x.leave, saSaudi: x.saudi, saGosiScheme: x.scheme, saGosiWage: x.gosiWage },
}));

describe('Arabia Saudí · propiedades', () => {
  it('importes ≥ 0, bruto = suma de conceptos aplicados y neto = bruto − deducciones', () => {
    fc.assert(fc.property(arbInput, (input) => {
      const r = runWith(SA, input);
      for (const c of [...r.concepts, ...r.deductions]) expect(Number(c.amount)).toBeGreaterThanOrEqual(0);
      expect(Math.round(Number(r.gross) * 100)).toBe(centsOfApplied(r));
      expect(r.net).not.toBeNull();
      expect(Math.round(Number(r.net) * 100)).toBe(Math.round(Number(r.gross) * 100) - Math.round(Number(r.deducted) * 100));
    }), { numRuns: 400 });
  });
  it('la indemnización no baja si sube el salario o la antigüedad', () => {
    fc.assert(fc.property(arbInput, fc.integer({ min: 1, max: 20000 }), fc.integer({ min: 1, max: 900 }), (input, more, moreDays) => {
      const a = severanceOf(runWith(SA, input));
      expect(severanceOf(runWith(SA, { ...input, salary: String(Number(input.salary) + more) }))).toBeGreaterThanOrEqual(a - 0.005);
      expect(severanceOf(runWith(SA, { ...input, end: addDaysIso(input.end, moreDays) }))).toBeGreaterThanOrEqual(a - 0.005);
    }), { numRuns: 300 });
  });
  it('el award nunca supera el entero del art. 84 ni el art. 77 baja de 2 meses', () => {
    fc.assert(fc.property(arbInput, (input) => {
      const r = runWith(SA, input);
      const y = Number(serviceYears(input.start, input.end).toFixed(10));
      const m = Number(input.salary);
      const full = m * (0.5 * Math.min(y, 5) + Math.max(0, y - 5));
      expect(Number(concept(r, 'sa.award').amount)).toBeLessThanOrEqual(full + 0.01);
      const c77 = concept(r, 'sa.art77');
      if (c77.applies) expect(Number(c77.amount)).toBeGreaterThanOrEqual(2 * m - 0.01);
      else expect(input.type).not.toBe('unfair');
    }), { numRuns: 300 });
  });
});

describe('Arabia Saudí · textos', () => {
  it('todas las claves que emite el módulo existen en es y en', () => {
    const variants: Partial<CalcInput>[] = [
      {},
      { advanced: { saNoticeGiven: 'false', saLeaveDays: '7' } },
      { advanced: { saContract: 'fixed', saRemainingMonths: '1' } },
      { advanced: { saContract: 'fixed', saRemainingMonths: '12' } },
      { start: '2025-05-01', end: '2026-10-31' },
      { start: '2026-06-01', end: '2026-09-15' },
      { start: '2024-12-01' },
      { start: '2016-11-09' },
      { advanced: { saResignReason: 'forceMajeure' } },
      { advanced: { saResignReason: 'marriage' } },
      { advanced: { saResignReason: 'childbirth' } },
      { advanced: { saSaudi: 'true' } },
      { end: '2026-10-31', salary: '80000', advanced: { saSaudi: 'true', saGosiScheme: 'new', saGosiWage: '60000' } },
      { advanced: { saSaudi: 'true', saSalaryDays: '0' } },
      { end: '2024-12-31' },
      { end: '2027-07-15' },
    ];
    const inputs = SA.terminationTypes.flatMap((t) => variants.map((v) => base({ ...v, type: t.id })));
    expect(missingI18n(SA, SA_I18N, inputs)).toEqual([]);
  });
  it('es y en tienen las mismas claves', () => {
    expect(flatKeys(SA_I18N.en).sort()).toEqual(flatKeys(SA_I18N.es).sort());
  });
});
