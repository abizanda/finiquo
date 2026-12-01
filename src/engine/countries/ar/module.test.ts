/* Argentina: ejemplos verificados a mano con la LCT (antes y después de la Ley 27.802) y pruebas de propiedades.
   Convenciones del módulo (ver module.ts):
   · días del mes e integración: sueldo × días / días del mes;  · aguinaldo: 50 % × sueldo × días del semestre trabajados / días del semestre;
   · vacaciones: días por antigüedad al 31-12 × días trabajados / días del año, a sueldo / 25 por día;  · aguinaldo sobre X = X / 12. */
import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { runWith, validateWith } from '../../run';
import { centsOfApplied, flatKeys, missingI18n } from '../../testkit';
import type { CalcInput, Result } from '../../types';
import { AR } from './module';
import { AR_I18N } from '@/i18n/countries/ar';
import { AR_CONTENT } from '@/content/AR';

const base = (over: Partial<CalcInput> = {}): CalcInput => ({
  country: 'AR', type: 'sinCausa', start: '2019-03-01', end: '2026-11-08', salary: '1500000', salaryUnit: 'month', advanced: {}, ...over,
});
const run = (over: Partial<CalcInput> = {}) => runWith(AR, base(over));
const c = (r: Result, id: string) => r.concepts.find((x) => x.id === id)!;
const d = (r: Result, id: string) => r.deductions.find((x) => x.id === id);
const amt = (r: Result, id: string) => c(r, id).amount;
const has = (r: Result, key: string) => r.warnings.some((w) => w.key === key);

describe('Argentina · despido sin justa causa, Ley 27.802 (art. 245 LCT)', () => {
  // 1.500.000 $/mes. 1-3-2019 → 8-11-2026 = 7 a 8 m 8 d → 8 años computables (fracción de 8 meses > 3).
  const r = run();
  it('antigüedad y reglas', () => {
    expect(r.seniority).toEqual({ years: 7, months: 8, days: 8, totalDays: 2810 });
    expect(r.rules.id).toBe('AR-LCT-27802');
    expect(r.params.version).toBe('AR-2026.11');
  });
  it('indemnización: 8 × 1.500.000 = 12.000.000, exenta de Ganancias', () => {
    const s = c(r, 'ar.severance');
    expect(s.amount).toBe('12000000.00');
    expect(s.formula?.vars).toMatchObject({ years: 8, y: 7, m: 8, d: 8 });
    expect(s.tax).toBe('exempt');
    expect(s.cap).toBeUndefined();
    expect(has(r, 'w.ar.noCap')).toBe(true);
  });
  it('preaviso de 2 meses (más de 5 años) y su aguinaldo', () => {
    expect(amt(r, 'ar.notice')).toBe('3000000.00');
    expect(amt(r, 'ar.noticeSac')).toBe('250000.00');
    expect(c(r, 'ar.notice').tax).toBe('taxedOnly');
  });
  it('integración: 22 días que faltaban de noviembre → 1.500.000 × 22/30 = 1.100.000; aguinaldo 91.666,67', () => {
    expect(amt(r, 'ar.integration')).toBe('1100000.00');
    expect(amt(r, 'ar.integrationSac')).toBe('91666.67');
  });
  it('días trabajados 1.500.000 × 8/30 y aguinaldo 750.000 × 131/184', () => {
    expect(amt(r, 'ar.salaryDays')).toBe('400000.00');
    expect(amt(r, 'ar.sac')).toBe('533967.39');
  });
  it('vacaciones: 21 días (7 a 10 m al 31-12) × 312/365 = 17,95 días × 60.000 = 1.077.041,10; aguinaldo 89.753,43', () => {
    expect(amt(r, 'ar.vacation')).toBe('1077041.10');
    expect(c(r, 'ar.vacation').formula?.vars).toMatchObject({ entitled: 21, worked: 312, diy: 365 });
    expect(amt(r, 'ar.vacationSac')).toBe('89753.43');
  });
  it('bruto = suma de conceptos redondeados', () => {
    expect(r.gross).toBe('18542428.59');
    expect(centsOfApplied(r)).toBe(1854242859);
  });
  it('aportes 11 % + 3 % + 3 % solo sobre días trabajados y aguinaldo (933.967,39)', () => {
    expect(d(r, 'ar.jubilacion')!.amount).toBe('102736.41');
    expect(d(r, 'ar.inssjp')!.amount).toBe('28019.02');
    expect(d(r, 'ar.obraSocial')!.amount).toBe('28019.02');
    expect(r.deducted).toBe('158774.45');
    expect(r.net).toBeNull();
    expect(r.netNote?.key).toBe('net.ar.needWithholding');
  });
  it('con 10 % de Ganancias: (6.542.428,59 gravado − 158.774,45 de aportes) × 10 % = 638.365,41; la indemnización no tributa', () => {
    const r2 = run({ advanced: { arWithholding: '10' } });
    expect(d(r2, 'ar.ganancias')!.amount).toBe('638365.41');
    expect(r2.net).toBe('17745288.73'); // 18.542.428,59 − 158.774,45 − 638.365,41
  });
  it('con 0 % de Ganancias hay neto y no hay línea de retención', () => {
    const r0 = run({ advanced: { arWithholding: '0' } });
    expect(d(r0, 'ar.ganancias')).toBeUndefined();
    expect(r0.net).toBe('18383654.14');
  });
  it('si la empresa dio el preaviso, no hay preaviso ni integración', () => {
    const r3 = run({ advanced: { arNoticeGiven: 'true' } });
    expect(c(r3, 'ar.notice').applies).toBe(false);
    expect(c(r3, 'ar.integration').reason?.key).toBe('r.ar.integrationNotice');
    expect(r3.concepts.some((x) => x.id === 'ar.noticeSac')).toBe(false);
    expect(amt(r3, 'ar.severance')).toBe('12000000.00');
  });
});

describe('Argentina · fracción de más de 3 meses (art. 245)', () => {
  // 2.000.000 $/mes desde el 1-8-2022 (Ley 27.802).
  it('4 a 2 m 30 d → 4 sueldos; integración de 1 día de octubre (2.000.000 / 31)', () => {
    const r = run({ start: '2022-08-01', end: '2026-10-30', salary: '2000000' });
    expect(r.seniority).toMatchObject({ years: 4, months: 2, days: 30 });
    expect(amt(r, 'ar.severance')).toBe('8000000.00');
    expect(amt(r, 'ar.integration')).toBe('64516.13');
  });
  it('4 a 3 m justos → 4 sueldos (3 meses no son "más de 3"); fin de mes sin integración', () => {
    const r = run({ start: '2022-08-01', end: '2026-10-31', salary: '2000000' });
    expect(r.seniority).toMatchObject({ years: 4, months: 3, days: 0 });
    expect(amt(r, 'ar.severance')).toBe('8000000.00');
    expect(c(r, 'ar.integration').reason?.key).toBe('r.ar.integrationLastDay');
    expect(amt(r, 'ar.notice')).toBe('2000000.00'); // hasta 5 años: 1 mes
  });
  it('4 a 3 m 1 d → 5 sueldos; integración 29/30', () => {
    const r = run({ start: '2022-08-01', end: '2026-11-01', salary: '2000000' });
    expect(r.seniority).toMatchObject({ years: 4, months: 3, days: 1 });
    expect(amt(r, 'ar.severance')).toBe('10000000.00');
    expect(amt(r, 'ar.integration')).toBe('1933333.33');
  });
});

describe('Argentina · preaviso de 1 o 2 meses (art. 231.b: "no exceda de cinco años")', () => {
  // 1.000.000 $/mes desde el 1-6-2021.
  it('5 años justos → 1 mes; 5 sueldos de indemnización; 31-5 es fin de mes', () => {
    const r = run({ start: '2021-06-01', end: '2026-05-31', salary: '1000000' });
    expect(r.seniority).toMatchObject({ years: 5, months: 0, days: 0 });
    expect(amt(r, 'ar.notice')).toBe('1000000.00');
    expect(amt(r, 'ar.severance')).toBe('5000000.00');
    expect(c(r, 'ar.integration').applies).toBe(false);
  });
  it('5 años y 1 día → 2 meses; la indemnización sigue en 5 sueldos', () => {
    const r = run({ start: '2021-06-01', end: '2026-06-01', salary: '1000000' });
    expect(amt(r, 'ar.notice')).toBe('2000000.00');
    expect(amt(r, 'ar.severance')).toBe('5000000.00');
    expect(amt(r, 'ar.integration')).toBe('966666.67');
  });
});

describe('Argentina · tope del convenio y piso del 67 %', () => {
  // 3.000.000 $/mes, 4-5-2020 → 15-9-2026 = 6 a 4 m 12 d → 7 años computables.
  it('tope 1.500.000 por debajo del 67 % (2.010.000): la base es 2.010.000 → 7 × 2.010.000 = 14.070.000', () => {
    const r = run({ start: '2020-05-04', end: '2026-09-15', salary: '3000000', advanced: { arCctCap: '1500000' } });
    const s = c(r, 'ar.severance');
    expect(s.amount).toBe('14070000.00');
    expect(s.formula?.vars).toMatchObject({ years: 7, base: '2010000.00' });
    expect(s.cap).toEqual({ key: 'cap.ar.cct', vars: { cap: '1500000.00', floor: '2010000.00' }, uncapped: '21000000.00' });
    expect(has(r, 'w.ar.floorPost')).toBe(true);
    expect(has(r, 'w.ar.noCap')).toBe(false);
    expect(amt(r, 'ar.notice')).toBe('6000000.00'); // el tope no afecta al preaviso
  });
  it('tope 2.500.000 por encima del 67 %: la base es el tope → 7 × 2.500.000 = 17.500.000', () => {
    const r = run({ start: '2020-05-04', end: '2026-09-15', salary: '3000000', advanced: { arCctCap: '2500000' } });
    expect(amt(r, 'ar.severance')).toBe('17500000.00');
    expect(has(r, 'w.ar.floorPost')).toBe(false);
  });
  it('tope por encima del sueldo: no se aplica', () => {
    const r = run({ start: '2020-05-04', end: '2026-09-15', salary: '3000000', advanced: { arCctCap: '9000000' } });
    expect(amt(r, 'ar.severance')).toBe('21000000.00');
    expect(c(r, 'ar.severance').cap).toBeUndefined();
  });
  it('mejor remuneración distinta del sueldo actual: solo cambia la indemnización', () => {
    const r = run({ start: '2020-05-04', end: '2026-09-15', salary: '3000000', advanced: { arBestSalary: '3200000' } });
    expect(amt(r, 'ar.severance')).toBe('22400000.00'); // 7 × 3.200.000
    expect(amt(r, 'ar.notice')).toBe('6000000.00');
  });
});

describe('Argentina · cruce con la Corte Suprema: "Vizzoti c/ AMSA" (CSJN, 14-9-2004, Fallos 327:3677)', () => {
  /* Hechos del fallo: mejor remuneración $ 11.000, 26 años de antigüedad, tope del convenio de Sanidad 122/75 $ 1.040,31.
     La empresa pagó 26 × 1.040,31 = $ 27.048,06. La Corte fijó la base en el 67 % del sueldo: 11.000 × 0,67 = 7.370 y la
     indemnización en 7.370 × 26 = $ 191.620. Fuente: Colección "Fallos" de la CSJN, tomo 327
     (https://sjservicios.csjn.gov.ar/sj/tomosFallos.do?method=iniciar). Fechas elegidas para 26 años exactos. */
  const r = run({ start: '1976-01-01', end: '2001-12-31', salary: '11000', advanced: { arCctCap: '1040.31' } });
  it('ley anterior, 26 años, base 7.370 → 191.620', () => {
    expect(r.rules.id).toBe('AR-LCT-25877');
    expect(r.seniority).toMatchObject({ years: 26, months: 0, days: 0 });
    const s = c(r, 'ar.severance');
    expect(s.amount).toBe('191620.00');
    expect(s.formula?.vars).toMatchObject({ years: 26, base: '7370.00' });
    expect(s.cap?.uncapped).toBe('286000.00'); // 26 × 11.000 sin tope
    expect(has(r, 'w.ar.vizzoti')).toBe(true);
    expect(has(r, 'w.paramsBefore')).toBe(true); // 2001 queda fuera de los parámetros de aportes (2025-11 en adelante)
  });
});

describe('Argentina · antes y después de la Ley 27.802', () => {
  // Período de prueba de 6 meses desde el 1-12-2025 (último día: 31-5-2026). 1.200.000 $/mes.
  it('ley anterior, en período de prueba: 15 días de preaviso (1.200.000 × 15/30), sin indemnización ni integración', () => {
    const r = run({ start: '2025-12-01', end: '2026-02-27', salary: '1200000' });
    expect(r.rules.id).toBe('AR-LCT-25877');
    expect(amt(r, 'ar.notice')).toBe('600000.00');
    expect(amt(r, 'ar.noticeSac')).toBe('50000.00');
    expect(c(r, 'ar.integration').reason?.key).toBe('r.ar.integrationTrial');
    expect(c(r, 'ar.severance').reason?.key).toBe('r.ar.noSeveranceTrial');
    expect(amt(r, 'ar.salaryDays')).toBe('1157142.86'); // 27/28 de febrero
    expect(has(r, 'w.ar.trialPre')).toBe(true);
    expect(has(r, 'w.ar.preReform')).toBe(true);
  });
  it('Ley 27.802, en período de prueba: sin preaviso (art. 231.b nuevo)', () => {
    const r = run({ start: '2025-12-01', end: '2026-04-28', salary: '1200000' });
    expect(r.rules.id).toBe('AR-LCT-27802');
    expect(c(r, 'ar.notice').reason?.key).toBe('r.ar.noticeTrial');
    expect(c(r, 'ar.severance').applies).toBe(false);
    expect(has(r, 'w.ar.trialPost')).toBe(true);
    expect(has(r, 'w.ar.reformSuspended')).toBe(false);
  });
  it('al día siguiente del período de prueba: 6 m 1 d → 1 sueldo, 1 mes de preaviso e integración de 29 días', () => {
    const r = run({ start: '2025-12-01', end: '2026-06-01', salary: '1200000' });
    expect(amt(r, 'ar.severance')).toBe('1200000.00');
    expect(amt(r, 'ar.notice')).toBe('1200000.00');
    expect(amt(r, 'ar.integration')).toBe('1160000.00');
  });
  it('mínimo de 1 mes con tope: ley anterior sobre la remuneración sin tope (3.000.000); Ley 27.802 con tope y piso (2.010.000)', () => {
    const pre = run({ start: '2025-01-15', end: '2026-02-10', salary: '3000000', advanced: { arCctCap: '1000000' } });
    expect(pre.seniority).toMatchObject({ years: 1, months: 0, days: 27 });
    expect(amt(pre, 'ar.severance')).toBe('3000000.00');
    expect(c(pre, 'ar.severance').cap).toBeUndefined();
    expect(has(pre, 'w.ar.minUncapped')).toBe(true);
    const post = run({ start: '2025-01-15', end: '2026-03-10', salary: '3000000', advanced: { arCctCap: '1000000' } });
    expect(amt(post, 'ar.severance')).toBe('2010000.00');
    expect(c(post, 'ar.severance').cap?.uncapped).toBe('3000000.00');
  });
  it('despido entre el 30-3 y el 22-4-2026 (cautelar de la CGT): se aplica la ley y se avisa', () => {
    const r = run({ end: '2026-04-10' });
    expect(r.rules.id).toBe('AR-LCT-27802');
    expect(r.warnings.find((w) => w.key === 'w.ar.reformSuspended')?.level).toBe('warn');
    expect(has(run({ end: '2026-04-23' }), 'w.ar.reformSuspended')).toBe(false);
  });
  it('el cambio es el 6-3-2026: el 5-3 rige la ley anterior', () => {
    expect(run({ end: '2026-03-05' }).rules.id).toBe('AR-LCT-25877');
    expect(run({ end: '2026-03-06' }).rules.id).toBe('AR-LCT-27802');
  });
});

describe('Argentina · despido antes de que venza un plazo fijo (art. 95)', () => {
  it('Ley 27.802: contrato de 24 meses desde el 5-1-2026, despido el 20-5-2026 → antigüedad al 4-1-2028 (2 años), sin período de prueba', () => {
    // 1.800.000 $/mes. Indemnización 2 × 1.800.000; preaviso 1 mes; integración 11/31 de mayo; aguinaldo 900.000 × 136/181.
    const r = run({ start: '2026-01-05', end: '2026-05-20', salary: '1800000', advanced: { arFixedTermMonths: '24' } });
    expect(amt(r, 'ar.severance')).toBe('3600000.00');
    expect(c(r, 'ar.severance').formula?.vars).toMatchObject({ years: 2, y: 2, m: 0, d: 0 });
    expect(amt(r, 'ar.notice')).toBe('1800000.00');
    expect(amt(r, 'ar.integration')).toBe('638709.68');
    expect(amt(r, 'ar.integrationSac')).toBe('53225.81');
    expect(amt(r, 'ar.salaryDays')).toBe('1161290.32');
    expect(amt(r, 'ar.sac')).toBe('676243.09');
    expect(r.warnings.find((w) => w.key === 'w.ar.fixedEarlyPost')?.vars).toEqual({ date: '04/01/2028', years: 2, months: 0 });
    expect(has(r, 'w.ar.trialPost')).toBe(false);
  });
  it('ley anterior: antigüedad real (2 m 18 d) → mínimo de 1 mes, y aviso de los daños y perjuicios', () => {
    const r = run({ start: '2025-11-03', end: '2026-01-20', salary: '1000000', advanced: { arFixedTermMonths: '12' } });
    expect(amt(r, 'ar.severance')).toBe('1000000.00');
    expect(c(r, 'ar.severance').formula?.key).toBe('f.ar.severanceMin');
    expect(amt(r, 'ar.notice')).toBe('1000000.00');
    expect(amt(r, 'ar.integration')).toBe('354838.71');
    expect(r.warnings.find((w) => w.key === 'w.ar.fixedEarlyPre')?.level).toBe('warn');
  });
  it('si el plazo pactado ya había vencido, se trata como contrato indefinido', () => {
    // 1-1-2024 → 15-6-2026 = 2 a 5 m 15 d → 3 años computables con la antigüedad real.
    const r = run({ start: '2024-01-01', end: '2026-06-15', advanced: { arFixedTermMonths: '12' } });
    expect(has(r, 'w.ar.fixedTermPast')).toBe(true);
    expect(c(r, 'ar.severance').formula?.vars).toMatchObject({ years: 3, y: 2, m: 5, d: 15 });
  });
});

describe('Argentina · vencimiento del plazo fijo (arts. 250 y 247: la mitad del art. 245)', () => {
  it('1 año justo (ley anterior): 50 % × 1 × 1.200.000 = 600.000; sin preaviso ni integración', () => {
    const r = run({ type: 'plazoFijo', start: '2025-03-01', end: '2026-02-28', salary: '1200000' });
    expect(r.seniority).toMatchObject({ years: 1, months: 0, days: 0 });
    expect(amt(r, 'ar.severance')).toBe('600000.00');
    expect(c(r, 'ar.severance').tax).toBe('conditional');
    expect(c(r, 'ar.severance').law).toBe('arts. 95, 247 y 250 LCT');
    expect(c(r, 'ar.notice').reason?.key).toBe('r.ar.noticeFixed');
    expect(c(r, 'ar.integration').reason?.key).toBe('r.ar.integrationType');
    expect(amt(r, 'ar.salaryDays')).toBe('1200000.00');
    expect(amt(r, 'ar.sac')).toBe('195580.11'); // 600.000 × 59/181
  });
  it('1 a 6 m (Ley 27.802): 2 años computables → 50 % × 2 × 1.500.000 = 1.500.000', () => {
    const r = run({ type: 'plazoFijo', start: '2025-01-01', end: '2026-06-30' });
    expect(amt(r, 'ar.severance')).toBe('1500000.00');
    expect(c(r, 'ar.severance').formula?.vars).toMatchObject({ years: 2, full: '3000000.00' });
    // vacaciones: viene de 2025 → proporción del art. 156 aunque no llegue a la mitad del año: 14 × 181/365 × 60.000
    expect(amt(r, 'ar.vacation')).toBe('416547.95');
    expect(has(r, 'w.ar.vacationProportional')).toBe(true);
  });
  it('3 años con tope (Ley 27.802): base 67 % de 4.000.000 = 2.680.000 → 50 % × 3 × 2.680.000 = 4.020.000', () => {
    const r = run({ type: 'plazoFijo', start: '2023-07-01', end: '2026-06-30', salary: '4000000', advanced: { arCctCap: '2000000' } });
    expect(amt(r, 'ar.severance')).toBe('4020000.00');
    expect(c(r, 'ar.severance').cap?.uncapped).toBe('6000000.00');
  });
  it('menos de un año: sin indemnización', () => {
    const r = run({ type: 'plazoFijo', start: '2025-11-02', end: '2026-10-31' });
    expect(r.seniority).toMatchObject({ years: 0, months: 11, days: 30 });
    expect(c(r, 'ar.severance').reason?.key).toBe('r.ar.noSeveranceFixedShort');
  });
  it('avisos: sin preaviso del vencimiento y más de 5 años', () => {
    const r = run({ type: 'plazoFijo', start: '2020-01-01', end: '2026-06-30', advanced: { arFixedNotice: 'false' } });
    expect(has(r, 'w.ar.fixedNoNotice')).toBe(true);
    expect(has(r, 'w.ar.fixedTooLong')).toBe(true);
  });
});

describe('Argentina · tipos sin indemnización', () => {
  it('renuncia (1-2 → 15-4-2026): entró este año y no llega a la mitad → vacaciones del art. 153', () => {
    // Días hábiles (lu-vi) del 1-2 al 15-4-2026 = 53 → 2,65 días × 60.000 = 159.000. Aguinaldo 750.000 × 74/181.
    const r = run({ type: 'renuncia', start: '2026-02-01', end: '2026-04-15' });
    expect(amt(r, 'ar.salaryDays')).toBe('750000.00');
    expect(amt(r, 'ar.sac')).toBe('306629.83');
    expect(amt(r, 'ar.vacation')).toBe('159000.00');
    expect(c(r, 'ar.vacation').formula).toEqual({ key: 'f.ar.vacation153', vars: { effective: 53, accrued: '2.65', taken: 0, pending: '2.65', daily: '60000.00', monthly: '1500000.00' } });
    expect(amt(r, 'ar.vacationSac')).toBe('13250.00');
    expect(r.gross).toBe('1228879.83');
    expect(d(r, 'ar.jubilacion')!.amount).toBe('116229.28');
    expect(d(r, 'ar.inssjp')!.amount).toBe('31698.89');
    expect(c(r, 'ar.severance').reason?.key).toBe('r.ar.noSeveranceResignation');
    expect(c(r, 'ar.notice').reason?.key).toBe('r.ar.noticeResignation');
    expect(has(r, 'w.ar.resignation')).toBe(true);
    expect(r.params.pending).toBeUndefined(); // abril de 2026: base máxima confirmada en ARCA
    // Con semana de lunes a sábado: 63 días → 3,15 días × 60.000 = 189.000
    expect(amt(run({ type: 'renuncia', start: '2026-02-01', end: '2026-04-15', advanced: { arWeekDays: '6' } }), 'ar.vacation')).toBe('189000.00');
  });
  it('despido con justa causa (1-4-2016 → 15-7-2026): 28 días de vacaciones × 196/365', () => {
    const r = run({ type: 'conCausa', start: '2016-04-01', end: '2026-07-15', salary: '2500000' });
    expect(amt(r, 'ar.salaryDays')).toBe('1209677.42'); // 15/31
    expect(amt(r, 'ar.sac')).toBe('101902.17'); // 1.250.000 × 15/184
    expect(amt(r, 'ar.vacation')).toBe('1503561.64'); // 15,04 días × 100.000
    expect(amt(r, 'ar.vacationSac')).toBe('125296.80');
    expect(r.gross).toBe('2940438.03');
    expect(c(r, 'ar.severance').reason?.key).toBe('r.ar.noSeveranceJustCause');
    expect(c(r, 'ar.notice').applies).toBe(false);
    expect(c(r, 'ar.integration').applies).toBe(false);
    expect(has(r, 'w.ar.justCause')).toBe(true);
  });
  it('mutuo acuerdo al 31-12-2026, con 0 % de Ganancias: neto = bruto − 17 % de aportes', () => {
    // Diciembre completo 900.000 + aguinaldo 450.000 + 14 días × 36.000 = 504.000 + 42.000 = 1.896.000. Aportes 17 % de 1.350.000.
    const r = run({ type: 'mutuoAcuerdo', start: '2023-09-12', end: '2026-12-31', salary: '900000', advanced: { arWithholding: '0' } });
    expect(r.gross).toBe('1896000.00');
    expect(r.deducted).toBe('229500.00');
    expect(r.net).toBe('1666500.00');
    expect(c(r, 'ar.severance').reason?.key).toBe('r.ar.noSeveranceMutual');
    expect(has(r, 'w.ar.mutual')).toBe(true);
    expect(has(r, 'w.paramsReview')).toBe(true); // diciembre: la base máxima aún no está publicada
  });
});

describe('Argentina · casos límite', () => {
  it('año bisiesto: fin el 29-2-2028 (último día del mes, 366 días de año)', () => {
    // 1.000.000 $/mes desde el 29-2-2020: 8 a 0 m 1 d → 8 sueldos; preaviso 2 meses; sin integración (fin de mes).
    // Vacaciones: 21 días × 60/366 × 40.000 = 137.704,92. Aguinaldo: 500.000 × 60/182 = 164.835,16.
    const r = run({ start: '2020-02-29', end: '2028-02-29', salary: '1000000' });
    expect(r.seniority).toMatchObject({ years: 8, months: 0, days: 1 });
    expect(amt(r, 'ar.severance')).toBe('8000000.00');
    expect(amt(r, 'ar.notice')).toBe('2000000.00');
    expect(c(r, 'ar.integration').reason?.key).toBe('r.ar.integrationLastDay');
    expect(amt(r, 'ar.vacation')).toBe('137704.92');
    expect(amt(r, 'ar.vacationSac')).toBe('11475.41');
    expect(amt(r, 'ar.sac')).toBe('164835.16');
    expect(amt(r, 'ar.salaryDays')).toBe('1000000.00');
  });
  it('sueldo alto: aportes con la base máxima de enero de 2026 (3.823.372,95) y el aguinaldo topado por días', () => {
    // Aguinaldo 4.500.000 × 31/181 = 770.718,23; su tope 50 % × 3.823.372,95 × 31/181 = 327.415,92. Base 4.150.788,87.
    const r = run({ start: '2015-01-01', end: '2026-01-31', salary: '9000000' });
    expect(r.params.version).toBe('AR-2026.01');
    const j = d(r, 'ar.jubilacion')!;
    expect(j.formula?.vars).toMatchObject({ salary: '3823372.95', sac: '327415.92', base: '4150788.87' });
    expect(j.amount).toBe('456586.78');
    expect(j.cap?.uncapped).toBe('1074779.01');
    expect(d(r, 'ar.obraSocial')!.amount).toBe('124523.67');
    // Vacaciones: lleva años → proporción 28 × 31/365 aunque sea enero; y aviso de las vacaciones de 2025
    expect(c(r, 'ar.vacation').formula?.vars).toMatchObject({ entitled: 28, worked: 31 });
    expect(has(r, 'w.ar.vacationPrevYear')).toBe(true);
  });
  it('vacaciones ya gozadas: no queda nada', () => {
    const r = run({ advanced: { arVacTaken: '21' } });
    expect(c(r, 'ar.vacation').applies).toBe(false);
    expect(c(r, 'ar.vacation').reason?.key).toBe('r.ar.vacationTaken');
    expect(r.concepts.some((x) => x.id === 'ar.vacationSac')).toBe(false);
  });
  it('un solo día de trabajo, sin período de prueba (0 meses): mínimo de 1 mes', () => {
    const r = run({ start: '2026-11-02', end: '2026-11-02', advanced: { arTrialMonths: '0' } });
    expect(amt(r, 'ar.severance')).toBe('1500000.00');
    expect(c(r, 'ar.severance').formula?.key).toBe('f.ar.severanceMin');
    expect(amt(r, 'ar.salaryDays')).toBe('50000.00');
  });
  it('contrato anterior al 9-7-2024: período de prueba de 3 meses por defecto', () => {
    expect(c(run({ start: '2024-06-01', end: '2024-08-15' }), 'ar.severance').applies).toBe(false);
    expect(c(run({ start: '2024-06-01', end: '2024-09-15' }), 'ar.severance').applies).toBe(true);
  });
  it('salario anual (enlaces antiguos): se divide entre 13', () => {
    const r = run({ salary: '19500000', salaryUnit: 'year' });
    expect(amt(r, 'ar.severance')).toBe('12000000.00');
    expect(has(r, 'w.ar.yearUnit')).toBe(true);
  });
  it('parámetros: abril de 2026 confirmado en ARCA; noviembre pendiente; 2025 antes de la cobertura', () => {
    expect(run({ end: '2026-04-15' }).params).toMatchObject({ version: 'AR-2026.04', values: { sipaMaxBase: '4162912.57' } });
    const nov = run();
    expect(nov.params.pending).toEqual(['ar.sipaMaxBase']);
    expect(has(nov, 'w.paramsPending')).toBe(true);
    expect(has(run({ end: '2025-06-30' }), 'w.paramsBefore')).toBe(true);
  });
  it('validación: campos fuera de rango', () => {
    expect(validateWith(AR, base({ advanced: { arFixedTermMonths: '61' } })).errors.map((e) => e.key)).toContain('e.field');
    expect(validateWith(AR, base({ advanced: { arWithholding: '50' } })).errors.map((e) => e.key)).toContain('e.field');
    expect(validateWith(AR, base({ advanced: { arWeekDays: '7' } })).errors.map((e) => e.key)).toContain('e.field');
    expect(validateWith(AR, base()).ok).toBe(true);
  });
});

describe('Argentina · auditoría del 8-11-2026: casos recalculados a mano sin usar el código del módulo', () => {
  it('despido sin causa, 12 a 3 m 15 d, a mitad de mes (1-7-2014 → 15-10-2026, 2.000.000)', () => {
    /* Antigüedad 12 a 3 m 15 d: fracción de más de 3 meses → 13 años (art. 245) → 13 × 2.000.000 = 26.000.000.
       Preaviso: más de 5 años → 2 meses = 4.000.000; aguinaldo 4.000.000 / 12 = 333.333,33.
       Integración: faltan 16 días de octubre → 2.000.000 × 16/31 = 1.032.258,06; aguinaldo 86.021,51.
       Días trabajados: 2.000.000 × 15/31 = 967.741,94.
       Aguinaldo: 1.000.000 × 107 días (1-7 a 15-10) / 184 = 581.521,74.
       Vacaciones: al 31-12-2026 tendría 12 a 6 m → 28 días; 28 × 288/365 = 22,0932 días × 80.000 = 1.767.452,05; aguinaldo 147.287,67.
       Bruto 34.915.616,30. Aportes sobre 967.741,94 + 581.521,74 = 1.549.263,68 (por debajo del tope de octubre):
       11 % = 170.419,00; 3 % = 46.477,91 (×2). Total 263.374,82. */
    const r = run({ start: '2014-07-01', end: '2026-10-15', salary: '2000000' });
    expect(r.seniority).toMatchObject({ years: 12, months: 3, days: 15 });
    expect(amt(r, 'ar.severance')).toBe('26000000.00');
    expect(amt(r, 'ar.notice')).toBe('4000000.00');
    expect(amt(r, 'ar.noticeSac')).toBe('333333.33');
    expect(amt(r, 'ar.integration')).toBe('1032258.06');
    expect(amt(r, 'ar.integrationSac')).toBe('86021.51');
    expect(amt(r, 'ar.salaryDays')).toBe('967741.94');
    expect(amt(r, 'ar.sac')).toBe('581521.74');
    expect(amt(r, 'ar.vacation')).toBe('1767452.05');
    expect(amt(r, 'ar.vacationSac')).toBe('147287.67');
    expect(r.gross).toBe('34915616.30');
    expect(d(r, 'ar.jubilacion')!.amount).toBe('170419.00');
    expect(d(r, 'ar.inssjp')!.amount).toBe('46477.91');
    expect(d(r, 'ar.obraSocial')!.amount).toBe('46477.91');
    expect(r.deducted).toBe('263374.82');
    // Octubre de 2026: base máxima confirmada en ARCA (Res. ANSES 284/2026), ya no pendiente.
    expect(r.params).toMatchObject({ version: 'AR-2026.10', values: { sipaMaxBase: '4769631.49' } });
    expect(r.params.pending).toBeUndefined();
  });
  it('4 meses justos sin período de prueba (1-6 → 30-9-2026, 1.000.000): la fracción de más de 3 meses cuenta como un año', () => {
    /* 0 a 4 m 0 d → 1 año computable → 1.000.000. Preaviso 1 mes 1.000.000 + 83.333,33. Fin de mes: sin integración.
       Septiembre completo 1.000.000. Aguinaldo 500.000 × 92/184 = 250.000.
       Vacaciones: entró este año y trabajó 122 días naturales (menos de la mitad) → art. 153: 88 días hábiles (lu-vi) / 20
       = 4,4 días × 40.000 = 176.000; aguinaldo 14.666,67. Bruto 3.524.000. Aportes 17 % de 1.250.000 = 212.500. */
    const r = run({ start: '2026-06-01', end: '2026-09-30', salary: '1000000', advanced: { arTrialMonths: '0' } });
    expect(amt(r, 'ar.severance')).toBe('1000000.00');
    expect(c(r, 'ar.severance').formula?.vars).toMatchObject({ years: 1, y: 0, m: 4, d: 0 });
    expect(amt(r, 'ar.notice')).toBe('1000000.00');
    expect(c(r, 'ar.integration').reason?.key).toBe('r.ar.integrationLastDay');
    expect(amt(r, 'ar.vacation')).toBe('176000.00');
    expect(r.gross).toBe('3524000.00');
    expect(r.deducted).toBe('212500.00');
  });
  it('menos de 3 meses (1-7 → 20-9-2026, 1.000.000): en período de prueba nada; sin período de prueba, mínimo de 1 mes', () => {
    // Con el período de prueba de 6 meses: ni indemnización, ni preaviso (Ley 27.802), ni integración.
    const trial = run({ start: '2026-07-01', end: '2026-09-20', salary: '1000000' });
    expect(c(trial, 'ar.severance').applies).toBe(false);
    expect(c(trial, 'ar.notice').reason?.key).toBe('r.ar.noticeTrial');
    expect(c(trial, 'ar.integration').reason?.key).toBe('r.ar.integrationTrial');
    expect(trial.gross).toBe('1015159.43'); // 666.666,67 + 222.826,09 (82/184) + 116.000 (58 días hábiles / 20) + 9.666,67
    // Sin período de prueba: 0 años computables → mínimo 1 mes; integración 10/30 de septiembre = 333.333,33.
    const noTrial = run({ start: '2026-07-01', end: '2026-09-20', salary: '1000000', advanced: { arTrialMonths: '0' } });
    expect(amt(noTrial, 'ar.severance')).toBe('1000000.00');
    expect(c(noTrial, 'ar.severance').formula?.key).toBe('f.ar.severanceMin');
    expect(amt(noTrial, 'ar.integration')).toBe('333333.33');
    expect(amt(noTrial, 'ar.salaryDays')).toBe('666666.67');
  });
  it('sueldo alto con tope de convenio y piso del 67 % (1-9-2018 → 30-9-2026, 12.000.000, tope 5.000.000)', () => {
    /* 8 a 1 m → 8 años. 67 % de 12.000.000 = 8.040.000 > tope → base 8.040.000 → 64.320.000.
       Preaviso 2 meses 24.000.000 (sin tope) + 2.000.000. Aguinaldo 6.000.000 × 92/184 = 3.000.000.
       Vacaciones 21 × 273/365 × 480.000 = 7.539.287,67 + 628.273,97. Bruto 113.487.561,64.
       Aportes con la base máxima de septiembre (4.691.748,47, Res. ANSES 257/2026) y el tope del aguinaldo
       50 % × 4.691.748,47 × 92/184 = 1.172.937,12 → base 5.864.685,59: 11 % = 645.115,41; 3 % = 175.940,57. */
    const r = run({ start: '2018-09-01', end: '2026-09-30', salary: '12000000', advanced: { arCctCap: '5000000' } });
    expect(amt(r, 'ar.severance')).toBe('64320000.00');
    expect(c(r, 'ar.severance').cap?.uncapped).toBe('96000000.00');
    expect(amt(r, 'ar.notice')).toBe('24000000.00');
    expect(amt(r, 'ar.vacation')).toBe('7539287.67');
    expect(r.gross).toBe('113487561.64');
    expect(d(r, 'ar.jubilacion')!.formula?.vars).toMatchObject({ salary: '4691748.47', sac: '1172937.12', base: '5864685.59' });
    expect(d(r, 'ar.jubilacion')!.amount).toBe('645115.41');
    expect(d(r, 'ar.inssjp')!.amount).toBe('175940.57');
    expect(r.deducted).toBe('996996.55');
    expect(r.params.pending).toBeUndefined();
  });
  it('fin de plazo fijo de 2 años justos (1-10-2024 → 30-9-2026, 1.800.000)', () => {
    // 50 % × 2 × 1.800.000 = 1.800.000. Septiembre 1.800.000; aguinaldo 450.000; vacaciones 14 × 273/365 × 72.000 = 753.928,77 + 62.827,40.
    const r = run({ type: 'plazoFijo', start: '2024-10-01', end: '2026-09-30', salary: '1800000' });
    expect(amt(r, 'ar.severance')).toBe('1800000.00');
    expect(r.gross).toBe('4866756.17');
    expect(r.deducted).toBe('382500.00'); // 17 % de 2.250.000
  });
  it('renuncia a mitad de mes (10-3-2023 → 20-8-2026, 1.300.000)', () => {
    /* Días 1.300.000 × 20/31 = 838.709,68; aguinaldo 650.000 × 51/184 = 180.163,04; vacaciones 14 (3 a 9 m al 31-12)
       × 232/365 × 52.000 = 462.728,77 + 38.560,73. Bruto 1.520.162,22. Aportes sobre 1.018.872,72: 112.076,00 + 30.566,18 × 2. */
    const r = run({ type: 'renuncia', start: '2023-03-10', end: '2026-08-20', salary: '1300000' });
    expect(r.gross).toBe('1520162.22');
    expect(r.deducted).toBe('173208.36');
    expect(r.params.pending).toBeUndefined(); // agosto de 2026 (Res. ANSES 232/2026), confirmado en ARCA
  });
  it('despido sin causa con la ley anterior, en febrero (20-5-2019 → 17-2-2026, 2.500.000)', () => {
    /* 6 a 8 m 29 d → 7 años = 17.500.000; preaviso 2 meses 5.000.000; integración 11/28 = 982.142,86;
       días 17/28 = 1.517.857,14; aguinaldo 1.250.000 × 48/181 = 331.491,71; vacaciones 21 × 48/365 × 100.000 = 276.164,38. */
    const r = run({ start: '2019-05-20', end: '2026-02-17', salary: '2500000' });
    expect(r.rules.id).toBe('AR-LCT-25877');
    expect(amt(r, 'ar.severance')).toBe('17500000.00');
    expect(amt(r, 'ar.integration')).toBe('982142.86');
    expect(amt(r, 'ar.salaryDays')).toBe('1517857.14');
    expect(amt(r, 'ar.sac')).toBe('331491.71');
    expect(amt(r, 'ar.vacation')).toBe('276164.38');
  });
  it('bases máximas de mayo a octubre de 2026 confirmadas en ARCA; noviembre sigue pendiente', () => {
    const want: Record<string, string> = {
      '2026-05-15': '4303619.01', '2026-06-15': '4414652.38', '2026-07-15': '4509567.41',
      '2026-08-15': '4594798.23', '2026-09-15': '4691748.47', '2026-10-15': '4769631.49',
    };
    for (const [end, v] of Object.entries(want)) {
      const p = run({ end }).params;
      expect(p.values.sipaMaxBase, end).toBe(v);
      expect(p.pending, end).toBeUndefined();
      expect(p.sources['ar.sipaMaxBase'], end).toMatch(/^https:\/\/www\.afip\.gob\.ar\/declaracionenlinea\//);
    }
    expect(run({ end: '2026-11-08' }).params.pending).toEqual(['ar.sipaMaxBase']);
  });
});

/* ---------- propiedades ---------- */
const TYPES = AR.terminationTypes.map((t) => t.id);
const iso = (n: number) => new Date(n * 86400000).toISOString().slice(0, 10);
const arbInput = fc.record({
  type: fc.constantFrom(...TYPES),
  start: fc.integer({ min: 7300, max: 20750 }).map(iso), // 1989 → 2026
  len: fc.integer({ min: 0, max: 36 * 365 }),
  salary: fc.integer({ min: 100000, max: 30000000 }),
  cap: fc.constantFrom('', '800000', '2500000'),
  notice: fc.constantFrom('true', 'false'),
  withholding: fc.constantFrom('', '0', '15'),
}).map(({ type, start, len, salary, cap, notice, withholding }) => base({
  type, start, end: iso(Date.parse(start) / 86400000 + len), salary: String(salary),
  advanced: { arCctCap: cap, arNoticeGiven: notice, arWithholding: withholding },
}));
const sev = (r: Result) => Number(c(r, 'ar.severance').amount);

describe('Argentina · propiedades', () => {
  it('importes ≥ 0, bruto = suma de conceptos aplicados y neto = bruto − deducciones', () => {
    fc.assert(fc.property(arbInput, (input) => {
      const r = runWith(AR, input);
      for (const x of [...r.concepts, ...r.deductions]) expect(Number(x.amount)).toBeGreaterThanOrEqual(0);
      expect(Math.round(Number(r.gross) * 100)).toBe(centsOfApplied(r));
      if (r.net !== null) expect(Math.round(Number(r.net) * 100)).toBe(Math.round(Number(r.gross) * 100) - Math.round(Number(r.deducted) * 100));
      else expect(input.advanced.arWithholding).toBe('');
    }), { numRuns: 300 });
  });
  it('la indemnización no baja si sube el salario o la antigüedad (dentro del mismo régimen legal)', () => {
    fc.assert(fc.property(arbInput, fc.integer({ min: 1, max: 2000000 }), fc.integer({ min: 1, max: 800 }), (input, more, moreDays) => {
      const a = sev(runWith(AR, input));
      expect(sev(runWith(AR, { ...input, salary: String(Number(input.salary) + more) }))).toBeGreaterThanOrEqual(a);
      const end = iso(Date.parse(input.end) / 86400000 + moreDays);
      // Al cruzar el 6-3-2026 cambia la ley (el mínimo de 1 mes pasa a calcularse con tope): solo se compara dentro de cada versión.
      if ((input.end < '2026-03-06') === (end < '2026-03-06')) expect(sev(runWith(AR, { ...input, end }))).toBeGreaterThanOrEqual(a);
    }), { numRuns: 200 });
  });
  it('con tope, la base nunca baja del 67 % del sueldo ni supera el sueldo', () => {
    fc.assert(fc.property(arbInput, (input) => {
      const s = c(runWith(AR, input), 'ar.severance');
      if (!s.applies || !s.formula) return;
      const b = Number(s.formula.vars.base);
      expect(b).toBeLessThanOrEqual(Number(input.salary) + 0.01);
      expect(b).toBeGreaterThanOrEqual(Number(input.salary) * 0.67 - 0.01);
    }), { numRuns: 200 });
  });
  it('los aportes nunca superan el 17 % de lo remunerativo (días trabajados + aguinaldo)', () => {
    fc.assert(fc.property(arbInput, (input) => {
      const r = runWith(AR, input);
      const rem = Number(amt(r, 'ar.salaryDays')) + Number(amt(r, 'ar.sac'));
      const ap = ['ar.jubilacion', 'ar.inssjp', 'ar.obraSocial'].reduce((s, id) => s + Number(d(r, id)!.amount), 0);
      expect(ap).toBeLessThanOrEqual(rem * 0.17 + 0.03);
    }), { numRuns: 200 });
  });
});

/* ---------- textos ---------- */
describe('Argentina · textos', () => {
  const inputs: CalcInput[] = [
    ...TYPES.flatMap((type) => [
      base({ type }),
      base({ type, start: '2026-01-10', end: '2026-05-20', advanced: { arWithholding: '10' } }),
      base({ type, start: '2025-10-01', end: '2026-02-20', salary: '9000000', salaryUnit: 'year' }),
      base({ type, start: '2005-01-01', end: '2026-04-10', salary: '9000000', advanced: { arCctCap: '1000000', arVacTaken: '35', arWithholding: '0' } }),
    ]),
    base({ start: '2025-01-15', end: '2026-02-10', salary: '3000000', advanced: { arCctCap: '1000000' } }),
    base({ start: '2020-05-04', end: '2026-09-15', salary: '3000000', advanced: { arCctCap: '1500000' } }),
    base({ start: '2026-01-05', end: '2026-05-20', advanced: { arFixedTermMonths: '24' } }),
    base({ start: '2025-11-03', end: '2026-01-20', advanced: { arFixedTermMonths: '12' } }),
    base({ start: '2024-01-01', end: '2026-06-15', advanced: { arFixedTermMonths: '12', arNoticeGiven: 'true' } }),
    base({ start: '2022-08-01', end: '2026-10-31' }),
    base({ start: '2026-11-02', end: '2026-11-02', advanced: { arTrialMonths: '0' } }),
    base({ type: 'plazoFijo', start: '2020-01-01', end: '2026-06-30', advanced: { arFixedNotice: 'false' } }),
    base({ type: 'plazoFijo', start: '2025-11-02', end: '2026-10-31' }),
    base({ start: '1976-01-01', end: '2001-12-31', salary: '11000', advanced: { arCctCap: '1040.31' } }),
    base({ end: '2027-03-01' }),
  ];
  it('no falta ninguna clave en es ni en en', () => {
    expect(missingI18n(AR, AR_I18N, inputs)).toEqual([]);
  });
  it('es y en tienen las mismas claves', () => {
    expect(flatKeys(AR_I18N.en).sort()).toEqual(flatKeys(AR_I18N.es).sort());
  });
  it('las reglas resumidas de las tarjetas caben en 45 caracteres', () => {
    for (const lang of ['es', 'en'] as const) for (const [k, v] of Object.entries(AR_I18N[lang].typeChip ?? {})) expect(v.length, `${lang} ${k}`).toBeLessThanOrEqual(45);
  });
  it('contenido SEO en es y en con la misma estructura', () => {
    const { es, en } = AR_CONTENT;
    expect(es && en).toBeTruthy();
    expect(en!.sections.length).toBe(es!.sections.length);
    expect(en!.faq.length).toBe(es!.faq.length);
    expect(es!.faq.length).toBeGreaterThanOrEqual(5);
  });
});
