/* Emiratos Árabes Unidos: ejemplos verificados a mano con el Federal Decree-Law No. 33 of 2021 y pruebas de propiedades.
   Convenciones (ver module.ts): salario diario = base mensual / 30 (art. 67); gratificación = 21 días por año de los 5 primeros
   y 30 por año siguiente (art. 51.2), fracciones a prorrata con un año completo cumplido (art. 51.3), años = completos por
   aniversario + días desde el último aniversario / 365; tope de 24 × base mensual (art. 51.6). Preaviso con el salario total
   (art. 43); vacaciones con el salario base (art. 29.9). Sin impuestos ni cotizaciones: neto = bruto. */
import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { compareWith, runWith, validateWith } from '../../run';
import { centsOfApplied, flatKeys, missingI18n } from '../../testkit';
import type { CalcInput, Result } from '../../types';
import { AE, serviceYears } from './module';
import { AE_I18N } from '@/i18n/countries/ae';

const base = (over: Partial<CalcInput> = {}): CalcInput => ({
  country: 'AE', type: 'employer', start: '2021-11-09', end: '2026-11-08', salary: '10000', salaryUnit: 'month', advanced: {}, ...over,
});
const run = (over: Partial<CalcInput> = {}) => runWith(AE, base(over));
const concept = (r: Result, id: string) => r.concepts.find((c) => c.id === id)!;
const gratuity = (r: Result) => concept(r, 'ae.gratuity');
const hasWarning = (r: Result, key: string) => r.warnings.some((w) => w.key === key);

describe('EAU · antigüedad de la gratificación', () => {
  it('años completos por aniversario + días / 365; las ausencias sin sueldo retrasan el inicio', () => {
    expect(serviceYears('2025-11-09', '2026-11-08')).toMatchObject({ full: 1, rest: 0 });
    expect(serviceYears('2025-11-10', '2026-11-08')).toMatchObject({ full: 0, rest: 364 });
    expect(serviceYears('2023-05-01', '2026-10-31')).toMatchObject({ full: 3, rest: 184 });
    expect(serviceYears('2025-11-09', '2026-11-08', 30)).toMatchObject({ full: 0, rest: 335 });
    // Inicio un 29 de febrero: el aniversario en años no bisiestos es el 1 de marzo.
    expect(serviceYears('2024-02-29', '2025-02-28')).toMatchObject({ full: 1, rest: 0 });
    expect(serviceYears('2026-11-08', '2026-11-08')).toMatchObject({ full: 0, rest: 1 });
  });
});

describe('EAU · terminación por la empresa con preaviso (arts. 42.3 y 43)', () => {
  it('justo 1 año: 21 días × 10 000 / 30 = 7000; preaviso trabajado, nada más', () => {
    const r = run({ start: '2025-11-09', end: '2026-11-08' });
    expect(r.seniority).toEqual({ years: 1, months: 0, days: 0, totalDays: 365 });
    expect(gratuity(r).amount).toBe('7000.00');
    expect(gratuity(r).formula).toEqual({ key: 'f.ae.gratuity', vars: { years: '1', extra: '0', days: '21', daily: '333.33', monthly: '10000.00' } });
    expect(concept(r, 'ae.noticePay').applies).toBe(false);
    expect(concept(r, 'ae.noticePay').reason?.key).toBe('r.ae.noticeWorked');
    expect(concept(r, 'ae.leave').reason?.key).toBe('r.ae.noLeave');
    expect(r.gross).toBe('7000.00');
    expect(r.net).toBe('7000.00');
    expect(r.deductions).toEqual([]);
    expect(r.params.version).toBe('AE-2022.1');
    for (const k of ['w.ae.scope', 'w.ae.arbitrary', 'w.ae.savings', 'w.ae.partTime', 'w.ae.noTax']) expect(hasWarning(r, k)).toBe(true);
  });
  it('un día menos de un año: sin gratificación; preaviso no trabajado con salario total y 22 días de vacaciones', () => {
    // 10-11-2025 → 8-11-2026 = 364 días. Preaviso: 15 000 × 30 / 30 = 15 000. Vacaciones: 22 × 10 000 / 30 = 7333,33.
    const r = run({ start: '2025-11-10', advanced: { aeNoticeWorked: 'false', aeTotalWage: '15000', aeLeaveDays: '22' } });
    expect(gratuity(r).applies).toBe(false);
    expect(gratuity(r).reason).toEqual({ key: 'r.ae.underOneYear', vars: { days: 364 } });
    expect(concept(r, 'ae.noticePay').amount).toBe('15000.00');
    expect(concept(r, 'ae.noticePay').formula?.vars).toEqual({ days: 30, daily: '500.00', total: '15000.00' });
    expect(concept(r, 'ae.leave').amount).toBe('7333.33');
    expect(r.gross).toBe('22333.33');
    expect(hasWarning(r, 'w.ae.savings')).toBe(false); // solo si hay gratificación
    expect(hasWarning(r, 'w.ae.totalWageMissing')).toBe(false);
  });
  it('justo 5 años: 21 × 5 = 105 días → 35 000', () => {
    const r = run();
    expect(gratuity(r).amount).toBe('35000.00');
    expect(gratuity(r).formula?.key).toBe('f.ae.gratuity');
  });
  it('5 años y 1 día: el día de más va a 30 días/año (+ 10 000 / 365); preaviso de 90 días no trabajado', () => {
    // 105 + 30 × 1/365 = 105,0822 días × 333,33 = 35 027,40. Preaviso: 16 000 × 90 / 30 = 48 000.
    const r = run({ end: '2026-11-09', advanced: { aeNoticeWorked: 'false', aeNoticeDays: '90', aeTotalWage: '16000' } });
    expect(gratuity(r).amount).toBe('35027.40');
    expect(gratuity(r).formula).toEqual({ key: 'f.ae.gratuityOver5', vars: { years: '5.0027', extra: '0.0027', days: '105.0822', daily: '333.33', monthly: '10000.00' } });
    expect(concept(r, 'ae.noticePay').amount).toBe('48000.00');
    expect(r.gross).toBe('83027.40');
  });
  it('preaviso no trabajado sin salario total: se usa el salario base y se avisa', () => {
    const r = run({ advanced: { aeNoticeWorked: 'false' } });
    expect(concept(r, 'ae.noticePay').amount).toBe('10000.00');
    expect(hasWarning(r, 'w.ae.totalWageMissing')).toBe(true);
    const low = run({ advanced: { aeNoticeWorked: 'false', aeTotalWage: '8000' } });
    expect(concept(low, 'ae.noticePay').amount).toBe('10000.00');
    expect(hasWarning(low, 'w.ae.totalBelowBasic')).toBe(true);
  });
});

describe('EAU · fin del contrato de duración determinada (arts. 8 y 42.2)', () => {
  it('3 años y 6 meses: 21 × (3 + 184/365) = 73,5863 días → 24 528,77', () => {
    const r = run({ type: 'expiry', start: '2023-05-01', end: '2026-10-31' });
    expect(gratuity(r).amount).toBe('24528.77');
    expect(concept(r, 'ae.noticePay').reason?.key).toBe('r.ae.noticeExpiry');
    expect(hasWarning(r, 'w.ae.expiryNote')).toBe(true);
  });
  it('10 años con 8000 de base: 105 + 150 = 255 días → 68 000 (fin en 2025, mismos parámetros)', () => {
    const r = run({ type: 'expiry', start: '2016-01-01', end: '2025-12-31', salary: '8000' });
    expect(gratuity(r).amount).toBe('68000.00');
    expect(r.params.version).toBe('AE-2022.1');
  });
  it('tope de 2 años de salario base: 30 años y 6 meses con 12 000 de base', () => {
    // 105 + 30 × 25,4959 = 869,8767 días × 400 = 347 950,68 > 24 × 12 000 = 288 000.
    const r = run({ type: 'expiry', start: '1996-01-01', end: '2026-06-30', salary: '12000' });
    const g = gratuity(r);
    expect(g.amount).toBe('288000.00');
    expect(g.cap).toEqual({ key: 'cap.ae.twoYears', vars: { max: '288000.00', monthly: '12000.00', months: 24 }, uncapped: '347950.68' });
    expect(hasWarning(r, 'w.ae.capBasic')).toBe(true);
  });
  it('10 meses: sin gratificación, con 20 días de vacaciones (2 por mes)', () => {
    const r = run({ type: 'expiry', start: '2026-01-01', end: '2026-10-31', advanced: { aeLeaveDays: '20' } });
    expect(gratuity(r).reason).toEqual({ key: 'r.ae.underOneYear', vars: { days: 304 } });
    expect(r.gross).toBe('6666.67');
  });
});

describe('EAU · acuerdo mutuo por escrito (art. 42.1)', () => {
  it('2 años y 3 meses con 6000 de base: 21 × (2 + 92/365) = 47,2932 días → 9458,63', () => {
    const r = run({ type: 'mutual', start: '2024-08-01', end: '2026-10-31', salary: '6000' });
    expect(gratuity(r).amount).toBe('9458.63');
    expect(concept(r, 'ae.noticePay').reason?.key).toBe('r.ae.noticeMutual');
    expect(hasWarning(r, 'w.ae.mutualNote')).toBe(true);
  });
  it('año bisiesto: inicio el 29-2-2024 y fin el 28-2-2025 = 1 año exacto → 21 × 9000 / 30 = 6300', () => {
    const r = run({ type: 'mutual', start: '2024-02-29', end: '2025-02-28', salary: '9000' });
    expect(gratuity(r).amount).toBe('6300.00');
  });
  it('20 años con 20 000 de base, por debajo del tope, y 15,5 días de vacaciones', () => {
    // 105 + 450 = 555 días → 370 000 (tope 480 000). Vacaciones 15,5 × 666,67 = 10 333,33.
    const r = run({ type: 'mutual', start: '2006-11-09', salary: '20000', advanced: { aeLeaveDays: '15.5' } });
    expect(gratuity(r).amount).toBe('370000.00');
    expect(gratuity(r).cap).toBeUndefined();
    expect(concept(r, 'ae.leave').amount).toBe('10333.33');
    expect(concept(r, 'ae.leave').formula?.vars).toEqual({ days: '15.5', daily: '666.67', monthly: '20000.00' });
    expect(r.gross).toBe('380333.33');
  });
});

describe('EAU · dimisión con preaviso (arts. 42.3 y 43): no reduce la gratificación', () => {
  it('4 años con 7500 de base: 84 días → 21 000, igual que si termina la empresa', () => {
    const r = run({ type: 'resignation', start: '2022-11-09', salary: '7500' });
    expect(gratuity(r).amount).toBe('21000.00');
    expect(gratuity(r).amount).toBe(gratuity(run({ start: '2022-11-09', salary: '7500' })).amount);
    expect(concept(r, 'ae.noticePay').reason?.key).toBe('r.ae.noticeResignation');
    expect(hasWarning(r, 'w.ae.resignationNote')).toBe(true);
  });
  it('11 meses: sin gratificación; 22 días de vacaciones = 5500', () => {
    const r = run({ type: 'resignation', start: '2025-12-01', end: '2026-10-31', salary: '7500', advanced: { aeLeaveDays: '22' } });
    expect(gratuity(r).reason?.vars).toEqual({ days: 335 });
    expect(r.gross).toBe('5500.00');
  });
  it('7 años sin cumplir 60 días de preaviso: gratificación completa y aviso de lo que se debe (no se resta)', () => {
    // 105 + 60 = 165 días × 250 = 41 250. Debe 12 000 × 60 / 30 = 24 000.
    const r = run({ type: 'resignation', start: '2019-11-09', salary: '7500', advanced: { aeNoticeWorked: 'false', aeNoticeDays: '60', aeTotalWage: '12000' } });
    expect(gratuity(r).amount).toBe('41250.00');
    expect(concept(r, 'ae.noticePay').applies).toBe(false);
    expect(r.warnings.find((w) => w.key === 'w.ae.noticeOwed')?.vars).toEqual({ days: 60, amount: '24000.00' });
    expect(r.gross).toBe('41250.00');
    expect(r.net).toBe('41250.00');
  });
});

describe('EAU · salida sin preaviso por falta de la empresa (art. 45)', () => {
  it('6 años con 9000 de base: 105 + 30 = 135 días → 40 500', () => {
    const r = run({ type: 'art45', start: '2020-11-09', salary: '9000' });
    expect(gratuity(r).amount).toBe('40500.00');
    expect(concept(r, 'ae.noticePay').reason?.key).toBe('r.ae.noticeArt45');
    expect(hasWarning(r, 'w.ae.art45Note')).toBe(true);
  });
  it('justo 5 años: 105 días → 31 500', () => {
    expect(gratuity(run({ type: 'art45', salary: '9000' })).amount).toBe('31500.00');
  });
  it('8 meses: sin gratificación', () => {
    const r = run({ type: 'art45', start: '2026-03-01', salary: '9000' });
    expect(gratuity(r).reason?.vars).toEqual({ days: 253 });
    expect(r.gross).toBe('0.00');
  });
});

describe('EAU · despido sin preaviso del art. 44: la gratificación se mantiene (arts. 39.1.g y 51)', () => {
  it('3 años con 5000 de base: 63 días → 10 500', () => {
    const r = run({ type: 'art44', start: '2023-11-09', salary: '5000' });
    expect(gratuity(r).applies).toBe(true);
    expect(gratuity(r).amount).toBe('10500.00');
    expect(concept(r, 'ae.noticePay').reason?.key).toBe('r.ae.noticeArt44');
    expect(hasWarning(r, 'w.ae.art44Note')).toBe(true);
  });
  it('1 año de calendario con 30 días sin sueldo: 335 días computables, sin gratificación', () => {
    const r = run({ type: 'art44', start: '2025-11-09', salary: '5000', advanced: { aeUnpaidDays: '30' } });
    expect(gratuity(r).reason).toEqual({ key: 'r.ae.underOneYear', vars: { days: 335 } });
    expect(r.warnings.find((w) => w.key === 'w.ae.unpaidExcluded')?.vars).toEqual({ days: 30 });
  });
  it('12 años con 10 días sin sueldo: 11 años + 355/365 → 314,1781 días → 104 726,03', () => {
    const r = run({ type: 'art44', start: '2014-11-09', advanced: { aeUnpaidDays: '10' } });
    expect(gratuity(r).amount).toBe('104726.03');
    expect(gratuity(r).formula?.vars).toMatchObject({ years: '11.9726', days: '314.1781' });
  });
});

describe('EAU · contraste con fuentes oficiales', () => {
  /* El MOHRE no respondía desde nuestro entorno (mohre.gov.ae, 8-11-2026), así que no se ha podido usar su calculadora.
     Se contrasta con:
     1. Las cuotas del sistema de ahorro alternativo que publica el Gobierno (u.ae, Cabinet Resolution 96/2023 y Ministerial
        Resolution 668/2023): la empresa aporta al mes el 5,83 % del salario base en los 5 primeros años y el 8,33 % después,
        es decir 21/30 y 30/30 de un mes al año. Con el salario diario = base / 30 la gratificación crece exactamente a ese ritmo;
        con base × 12 / 365 saldría un 5,75 % y un 8,22 %.
        https://u.ae/en/information-and-services/jobs/Sector-of-employment/employment-in-the-private-sector/end-of-service-benefits-for-employees-in-the-private-sector
     2. Sentencia del Tribunal Laboral de Abu Dabi (Gulf News, 25-1-2026, citando a Emarat Al Youm): 31 años y 6 meses con
        3900 AED de base y 7800 de salario total; gratificación sin tope de 116 350 AED, limitada a 2 años de salario BASE =
        93 600 AED. https://gulfnews.com/uae/crime/after-31-years-abu-dhabi-court-awards-worker-dh93600-gratuity-1.500419925
        No se publican las fechas exactas: con 1-1-1994 → 30-6-2025 aquí salen 116 983,97 sin tope (0,5 % más) y el mismo tope. */
  it('ritmo mensual de la gratificación = cuotas oficiales del sistema de ahorro (5,83 % y 8,33 % del salario base)', () => {
    const oneYear = Number(gratuity(run({ start: '2025-11-09' })).amount);
    expect((oneYear / 12 / 10000 * 100).toFixed(2)).toBe('5.83');
    const fiveYears = Number(gratuity(run({ start: '2020-11-09', end: '2025-11-08' })).amount);
    const sixYears = Number(gratuity(run({ start: '2020-11-09' })).amount);
    expect(((sixYears - fiveYears) / 12 / 10000 * 100).toFixed(2)).toBe('8.33');
  });
  it('Tribunal Laboral de Abu Dabi: tope de 93 600 AED con 3900 de base', () => {
    const r = run({ type: 'expiry', start: '1994-01-01', end: '2025-06-30', salary: '3900' });
    const g = gratuity(r);
    expect(g.amount).toBe('93600.00');
    expect(g.cap?.uncapped).toBe('116983.97');
    expect(Math.abs(Number(g.cap!.uncapped) - 116350) / 116350).toBeLessThan(0.01);
  });
});

describe('EAU · auditoría del 8-11-2026: casos recalculados a mano sin usar el módulo', () => {
  /* Reglas aplicadas a mano: salario diario = base / 30 (art. 67); años = aniversarios completos + días restantes / 365;
     días = 21 × min(años, 5) + 30 × max(años − 5, 0) (art. 51.2-3); tope 24 × base (art. 51.6); preaviso = total / 30 × días
     (art. 43.3-4); vacaciones = base / 30 × días (art. 29.9). Texto del Decreto-ley: traducción del MOHRE publicada en u.ae. */
  it('11 meses, la empresa no deja trabajar el preaviso: sin gratificación; preaviso y 22 días de vacaciones', () => {
    // 9-12-2025 → 8-11-2026 = 335 días (< 1 año). Preaviso 14 000 / 30 × 30 = 14 000. Vacaciones 2 días × 11 meses = 22
    // × 10 000 / 30 = 7333,33. Bruto 21 333,33.
    const r = run({ start: '2025-12-09', advanced: { aeNoticeWorked: 'false', aeTotalWage: '14000', aeLeaveDays: '22' } });
    expect(gratuity(r).reason).toEqual({ key: 'r.ae.underOneYear', vars: { days: 335 } });
    expect(concept(r, 'ae.noticePay').amount).toBe('14000.00');
    expect(concept(r, 'ae.leave').amount).toBe('7333.33');
    expect(r.gross).toBe('21333.33');
    expect(r.net).toBe('21333.33');
    expect(hasWarning(r, 'w.ae.probation')).toBe(false); // 11 meses: ya no hay periodo de prueba
  });
  it('dimisión tras 3 años y 4 meses con 8000 de base: 21 × (3 + 123/365) = 70,0767 días → 18 687,12', () => {
    // 9-7-2023 → 8-11-2026: 3 aniversarios (9-7-2026) + 123 días (9-7 → 9-11). 70,0767 × 8000 / 30 = 18 687,12.
    const r = run({ type: 'resignation', start: '2023-07-09', salary: '8000' });
    expect(gratuity(r).amount).toBe('18687.12');
    expect(gratuity(r).formula?.vars).toMatchObject({ years: '3.337', days: '70.0767' });
    expect(r.gross).toBe('18687.12');
  });
  it('fin de plazo tras 7 años y 2 meses con 12 000 de base: 105 + 30 × 2,1671 = 170,0137 días → 68 005,48', () => {
    // 9-9-2019 → 8-11-2026: 7 aniversarios + 61 días (9-9 → 9-11) = 7,1671 años. 5 × 21 = 105 + 30 × 2,1671 = 65,0137.
    // 170,0137 × 400 = 68 005,48. Vacaciones 15 × 400 = 6000. Bruto 74 005,48.
    const r = run({ type: 'expiry', start: '2019-09-09', salary: '12000', advanced: { aeLeaveDays: '15' } });
    expect(gratuity(r).amount).toBe('68005.48');
    expect(gratuity(r).formula).toEqual({ key: 'f.ae.gratuityOver5', vars: { years: '7.1671', extra: '2.1671', days: '170.0137', daily: '400.00', monthly: '12000.00' } });
    expect(concept(r, 'ae.leave').amount).toBe('6000.00');
    expect(r.gross).toBe('74005.48');
  });
  it('dimisión tras 7 años y 2 meses sin cumplir 60 días de preaviso: misma gratificación y aviso de 40 000 adeudados', () => {
    // 20 000 / 30 × 60 = 40 000 que debe el trabajador (art. 43.3). No se resta: bruto = neto = 68 005,48.
    const r = run({ type: 'resignation', start: '2019-09-09', salary: '12000', advanced: { aeNoticeWorked: 'false', aeNoticeDays: '60', aeTotalWage: '20000' } });
    expect(gratuity(r).amount).toBe('68005.48');
    expect(r.warnings.find((w) => w.key === 'w.ae.noticeOwed')?.vars).toEqual({ days: 60, amount: '40000.00' });
    expect(r.net).toBe('68005.48');
  });
  it('despido del art. 44 tras 31 años y 8 meses con 15 000 de base: tope de 24 × 15 000 = 360 000', () => {
    // 1-3-1995 → 31-10-2026: 31 aniversarios + 245 días = 31,6712 años. 105 + 30 × 26,6712 = 905,1370 días × 500
    // = 452 568,49 > 360 000.
    const r = run({ type: 'art44', start: '1995-03-01', end: '2026-10-31', salary: '15000' });
    expect(gratuity(r).amount).toBe('360000.00');
    expect(gratuity(r).cap?.uncapped).toBe('452568.49');
    expect(r.gross).toBe('360000.00');
  });
  it('acuerdo mutuo que termina el 29-2-2024 con 20 días sin sueldo: 2 + 346/365 años → 18 572,05', () => {
    // 1-3-2021 → 29-2-2024 = 1096 días; − 20 = 1076. Inicio retrasado al 21-3-2021: 2 aniversarios (21-3-2023) + 346 días
    // hasta el 1-3-2024 = 2,9479 años (lo mismo que 1076 / 365). 21 × 2,9479 = 61,9068 días × 300 = 18 572,05.
    const r = run({ type: 'mutual', start: '2021-03-01', end: '2024-02-29', salary: '9000', advanced: { aeUnpaidDays: '20' } });
    expect(gratuity(r).amount).toBe('18572.05');
    expect(gratuity(r).formula?.vars).toMatchObject({ years: '2.9479', days: '61.9068' });
  });
  it('fin el día 31 con 90 días de preaviso no trabajados y 10,5 días de vacaciones', () => {
    // 31-1-2024 → 31-10-2026: 2 aniversarios (31-1-2026) + 274 días hasta el 1-11-2026 = 2,7507 años. 21 × 2,7507 = 57,7644
    // días × 333,33 = 19 254,79. Preaviso 18 000 / 30 × 90 = 54 000. Vacaciones 10,5 × 10 000 / 30 = 3500. Bruto 76 754,79.
    const r = run({ start: '2024-01-31', end: '2026-10-31', advanced: { aeNoticeWorked: 'false', aeNoticeDays: '90', aeTotalWage: '18000', aeLeaveDays: '10.5' } });
    expect(gratuity(r).amount).toBe('19254.79');
    expect(concept(r, 'ae.noticePay').amount).toBe('54000.00');
    expect(concept(r, 'ae.leave').amount).toBe('3500.00');
    expect(r.gross).toBe('76754.79');
  });
  it('art. 45 con 5 años y 1 día y 6000 de base: 105 + 30/365 días → 21 016,44', () => {
    // 8-11-2021 → 8-11-2026: 5 aniversarios + 1 día. 105,0822 días × 200 = 21 016,44.
    const r = run({ type: 'art45', start: '2021-11-08', salary: '6000' });
    expect(gratuity(r).amount).toBe('21016.44');
  });
  it('periodo de prueba (art. 9): con menos de 6 meses se avisa del preaviso de 14 días o un mes', () => {
    // 1-6-2026 → 8-11-2026 = 5 meses y 8 días.
    expect(hasWarning(run({ start: '2026-06-01' }), 'w.ae.probation')).toBe(true);
    expect(hasWarning(run({ type: 'resignation', start: '2026-06-01' }), 'w.ae.probation')).toBe(true);
    expect(hasWarning(run({ type: 'expiry', start: '2026-06-01' }), 'w.ae.probation')).toBe(false);
    // 9-5-2026 → 8-11-2026 = 6 meses justos: el periodo de prueba ya no puede durar más.
    expect(hasWarning(run({ start: '2026-05-09' }), 'w.ae.probation')).toBe(false);
  });
});

describe('EAU · casos límite', () => {
  it('fin antes del 2-2-2022: se avisa de que regía la Ley 8/1980', () => {
    const r = run({ start: '2018-01-01', end: '2021-12-31' });
    expect(hasWarning(r, 'w.ae.preLaw')).toBe(true);
    expect(hasWarning(r, 'w.paramsBefore')).toBe(true);
  });
  it('fecha de fin posterior a la próxima revisión avisa', () => {
    expect(hasWarning(run({ end: '2027-07-01' }), 'w.paramsReview')).toBe(true);
  });
  it('un salario anual (enlaces antiguos) se convierte a mensual / 12', () => {
    expect(run({ salary: '120000', salaryUnit: 'year' }).gross).toBe(run().gross);
  });
  it('un solo día trabajado: nada que pagar salvo lo indicado', () => {
    const r = run({ start: '2026-11-08' });
    expect(r.gross).toBe('0.00');
    expect(r.net).toBe('0.00');
  });
  it('validación de campos', () => {
    const errs = (over: Partial<CalcInput>) => validateWith(AE, base(over)).errors.map((e) => e.key);
    expect(errs({ advanced: { aeNoticeDays: '20' } })).toContain('e.field');
    expect(errs({ advanced: { aeNoticeDays: '120' } })).toContain('e.field');
    expect(errs({ advanced: { aeNoticeWorked: 'maybe' } })).toContain('e.field');
    expect(errs({ advanced: { aeLeaveDays: '-1' } })).toContain('e.field');
    expect(errs({ advanced: { aeUnpaidDays: '2.5' } })).toContain('e.field');
    expect(errs({ salary: '600000' })).toContain('e.salaryImplausible');
    expect(validateWith(AE, base()).ok).toBe(true);
  });
  it('los campos de preaviso solo se muestran donde aplican', () => {
    const f = (id: string) => AE.fields.find((x) => x.id === id)!;
    expect(f('aeNoticeDays').showIf!(base({ type: 'art44' }))).toBe(false);
    expect(f('aeNoticeDays').showIf!(base({ type: 'resignation' }))).toBe(true);
    expect(f('aeTotalWage').showIf!(base())).toBe(false);
    expect(f('aeTotalWage').showIf!(base({ advanced: { aeNoticeWorked: 'false' } }))).toBe(true);
  });
  it('comparador: la gratificación es la misma en todos los tipos; solo cambia el preaviso', () => {
    const input = base({ advanced: { aeNoticeWorked: 'false', aeTotalWage: '15000' } });
    const c = compareWith(AE, input);
    expect(c.map((x) => x.type)).toEqual(['employer', 'expiry', 'mutual', 'resignation', 'art45', 'art44']);
    expect(c[0]!.gross).toBe('50000.00'); // 35 000 + 15 000
    for (const x of c.slice(1)) expect(x.diff).toBe('-15000.00');
  });
});

/* ---------- propiedades ---------- */
const arbDate = (from: number, to: number) => fc.integer({ min: from, max: to }).map((n) => new Date(n * 86400000).toISOString().slice(0, 10));
const addDaysIso = (iso: string, n: number) => new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) + n * 86400000).toISOString().slice(0, 10);
const arbInput = fc.record({
  type: fc.constantFrom(...AE.terminationTypes.map((t) => t.id)),
  start: arbDate(7300, 20700), // 1989 → 2026
  len: fc.integer({ min: 0, max: 40 * 365 }),
  salary: fc.integer({ min: 1000, max: 400000 }),
  leave: fc.constantFrom('0', '7.5', '30'),
  unpaid: fc.constantFrom('0', '15', '400'),
  noticeDays: fc.integer({ min: 30, max: 90 }),
  worked: fc.constantFrom('true', 'false'),
  allowances: fc.constantFrom('', '0', '2500'),
}).map(({ type, start, len, salary, leave, unpaid, noticeDays, worked, allowances }) =>
  base({
    type, start, end: addDaysIso(start, len), salary: String(salary),
    advanced: { aeLeaveDays: leave, aeUnpaidDays: unpaid, aeNoticeDays: String(noticeDays), aeNoticeWorked: worked, aeTotalWage: allowances === '' ? '' : String(salary + Number(allowances)) },
  }));

describe('EAU · propiedades', () => {
  it('importes ≥ 0, bruto = suma de conceptos aplicados y neto = bruto (sin deducciones)', () => {
    fc.assert(fc.property(arbInput, (input) => {
      const r = runWith(AE, input);
      for (const c of r.concepts) expect(Number(c.amount)).toBeGreaterThanOrEqual(0);
      expect(Math.round(Number(r.gross) * 100)).toBe(centsOfApplied(r));
      expect(r.deductions).toEqual([]);
      expect(r.net).toBe(r.gross);
    }), { numRuns: 300 });
  });
  it('la gratificación no baja si sube el salario o la antigüedad', () => {
    fc.assert(fc.property(arbInput, fc.integer({ min: 1, max: 20000 }), fc.integer({ min: 1, max: 800 }), (input, more, moreDays) => {
      const a = Number(gratuity(runWith(AE, input)).amount);
      expect(Number(gratuity(runWith(AE, { ...input, salary: String(Number(input.salary) + more) })).amount)).toBeGreaterThanOrEqual(a);
      expect(Number(gratuity(runWith(AE, { ...input, end: addDaysIso(input.end, moreDays) })).amount)).toBeGreaterThanOrEqual(a);
    }), { numRuns: 200 });
  });
  it('la gratificación nunca pasa de 24 salarios base y no depende del tipo de terminación', () => {
    fc.assert(fc.property(arbInput, (input) => {
      const r = runWith(AE, input);
      const g = gratuity(r);
      expect(Number(g.amount)).toBeLessThanOrEqual(24 * Number(input.salary) + 0.005);
      if (g.cap) expect(Number(g.cap.uncapped)).toBeGreaterThan(Number(g.amount));
      expect(gratuity(runWith(AE, { ...input, type: 'art44' })).amount).toBe(g.amount);
      // Solo la terminación por la empresa con preaviso no trabajado genera pago de preaviso.
      expect(concept(r, 'ae.noticePay').applies).toBe(input.type === 'employer' && input.advanced.aeNoticeWorked === 'false');
    }), { numRuns: 300 });
  });
});

describe('EAU · textos', () => {
  it('todas las claves que emite el módulo existen en es y en', () => {
    const variants: Partial<CalcInput>[] = [
      {},
      { start: '2025-11-10', advanced: { aeLeaveDays: '22' } },
      { start: '2026-06-01' },
      { advanced: { aeNoticeWorked: 'false' } },
      { advanced: { aeNoticeWorked: 'false', aeTotalWage: '8000' } },
      { advanced: { aeNoticeWorked: 'false', aeTotalWage: '15000', aeUnpaidDays: '10' } },
      { start: '1990-01-01', end: '2026-06-30', salary: '12000' },
      { start: '2018-01-01', end: '2021-12-31' },
      { end: '2027-07-01' },
    ];
    const inputs = AE.terminationTypes.flatMap((t) => variants.map((v) => base({ ...v, type: t.id })));
    expect(missingI18n(AE, AE_I18N, inputs)).toEqual([]);
  });
  it('es y en tienen las mismas claves', () => {
    expect(flatKeys(AE_I18N.en).sort()).toEqual(flatKeys(AE_I18N.es).sort());
  });
  it('la regla resumida de cada tipo cabe en 45 caracteres', () => {
    for (const lang of ['es', 'en'] as const) for (const s of Object.values(AE_I18N[lang].typeChip!)) expect(s.length).toBeLessThanOrEqual(45);
  });
});
