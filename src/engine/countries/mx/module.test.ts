/* México: ejemplos verificados a mano con la LFT, la LISR y la LSS, contraste con la calculadora oficial
   de los Centros de Conciliación y pruebas de propiedades.
   Convenciones: salario diario = mensual / 30 (art. 89 LFT); antigüedad en días de calendario contando el día de fin;
   salario integrado (SDI) = diario × (1 + (15 + días de vacaciones del año en curso × 25 %) / 365).
   Tarifa mensual 2026 del art. 96 LISR (Anexo 8 RMF 2026): fila 7 168.52 → 420.95 + 10.88 %; 12 598.03 → 1 011.68 + 16 %;
   14 644.65 → 1 339.14 + 17.92 %; 17 533.65 → 1 856.84 + 21.36 %; 35 362.84 → 5 665.16 + 23.52 %; 106 410.51 → 25 659.23 + 32 %;
   141 880.67 → 37 009.69 + 34 %. UMA desde el 1-2-2026: 117.31. Salario mínimo 2026: 315.04 (general), 440.87 (ZLFN). */
import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { compareWith, runWith, validateWith } from '../../run';
import { centsOfApplied, flatKeys, missingI18n } from '../../testkit';
import type { CalcInput, Result } from '../../types';
import { MX, isrTariff, serviceYear, vacationDays } from './module';
import { MX_PARAMS } from './params';
import { MX_I18N } from '@/i18n/countries/mx';

const base = (over: Partial<CalcInput> = {}): CalcInput => ({
  country: 'MX', type: 'injustificado', start: '2024-03-01', end: '2026-11-08', salary: '45000', salaryUnit: 'month', advanced: {}, ...over,
});
const run = (over: Partial<CalcInput> = {}) => runWith(MX, base(over));
const concept = (r: Result, id: string) => r.concepts.find((c) => c.id === id)!;
const deduction = (r: Result, id: string) => r.deductions.find((c) => c.id === id);
const severanceOf = (r: Result) => r.concepts.filter((c) => c.applies && c.category === 'severance').reduce((a, c) => a + Number(c.amount), 0);
const hasWarning = (r: Result, key: string) => r.warnings.some((w) => w.key === key);

describe('México · tabla de vacaciones (art. 76 LFT, reforma DOF 27-12-2022)', () => {
  it('12, 14, 16, 18, 20 y después 2 días más por cada 5 años', () => {
    expect([1, 2, 3, 4, 5].map(vacationDays)).toEqual([12, 14, 16, 18, 20]);
    expect([6, 10, 11, 15, 16, 20, 21, 25, 26, 30, 31, 35].map(vacationDays)).toEqual([22, 22, 24, 24, 26, 26, 28, 28, 30, 30, 32, 32]);
  });
  it('año de servicio en curso: al cumplir el año exacto cuenta completo', () => {
    expect(serviceYear('2024-03-01', '2026-11-08')).toMatchObject({ done: 2, n: 3, worked: 253, period: 365 });
    expect(serviceYear('2023-03-01', '2026-02-28')).toMatchObject({ done: 2, n: 3, worked: 365, period: 365 });
    // Ingreso un 29 de febrero: el aniversario en años no bisiestos es el 1 de marzo.
    expect(serviceYear('2024-02-29', '2025-02-28')).toMatchObject({ done: 0, n: 1, worked: 366, period: 366 });
  });
  it('tarifa mensual 2026 del art. 96', () => {
    const V = MX_PARAMS.find((p) => p.version === 'MX-2026.2')!.values;
    expect(isrTariff(V, '45000').toFixed(2)).toBe('7931.82'); // 5665.16 + (45 000 − 35 362.84) × 23.52 %
    expect(isrTariff(V, '9223.10').toFixed(2)).toBe('644.49'); // 420.95 + (9223.10 − 7168.52) × 10.88 %
    expect(isrTariff(V, '0').toFixed(2)).toBe('0.00');
  });
});

describe('México · despido injustificado (art. 48 LFT, art. 123 A XXII CPEUM)', () => {
  // 45 000 al mes → 1500 al día. 1-3-2024 → 8-11-2026 = 2 a 8 m 8 d; año de servicio 3 (16 días), 253/365 días.
  // SDI = 1500 × (1 + (15 + 16 × 25 %) / 365) = 1500 × 1.0520548 = 1578.0822.
  const r = run();
  it('antigüedad y parámetros', () => {
    expect(r.seniority).toEqual({ years: 2, months: 8, days: 8, totalDays: 983 });
    expect(r.params.version).toBe('MX-2026.2');
  });
  it('finiquito: 8 días, vacaciones proporcionales, prima vacacional y aguinaldo', () => {
    expect(concept(r, 'mx.salaryPending').amount).toBe('12000.00'); // 1500 × 8
    expect(concept(r, 'mx.vacation').amount).toBe('16635.62'); // 16 × 253/365 = 11.0904 días × 1500
    expect(concept(r, 'mx.vacationPremium').amount).toBe('4158.91'); // 16 635.62 × 25 %
    expect(concept(r, 'mx.aguinaldo').amount).toBe('19232.88'); // 15 × 312/365 = 12.8219 días × 1500
  });
  it('3 meses = 90 días de salario integrado; la prima de antigüedad topa en 2 × 315.04', () => {
    expect(concept(r, 'mx.indemnizacion').amount).toBe('142027.40'); // 90 × 1578.0822
    const p = concept(r, 'mx.seniorityPremium');
    expect(p.amount).toBe('20362.80'); // 12 × 2.693151 años × 630.08
    expect(p.cap?.vars).toEqual({ max: '630.08', sm: '315.04' });
    expect(p.cap?.uncapped).toBe('48476.71'); // 12 × 2.693151 × 1500
    expect(concept(r, 'mx.twentyDays').applies).toBe(false); // solo con negativa a reinstalar
    expect(r.gross).toBe('214417.61');
  });
  it('exenciones de ISR: aguinaldo 30 UMA, prima vacacional 15 UMA, separación 90 UMA × 3 años', () => {
    expect(concept(r, 'mx.aguinaldo').taxNote?.vars).toMatchObject({ cap: '3519.30', taxable: '15713.58' });
    expect(concept(r, 'mx.vacationPremium').taxNote?.vars).toMatchObject({ cap: '1759.65', taxable: '2399.26' });
    // 2 a 8 m: la fracción de más de 6 meses cuenta como año → 3 × 90 × 117.31 = 31 673.70
    expect(concept(r, 'mx.indemnizacion').taxNote?.vars).toMatchObject({ cap: '31673.70', years: 3 });
    expect(concept(r, 'mx.indemnizacion').tax).toBe('partial');
  });
  it('retenciones: IMSS de 8 días, ISR del finiquito por tarifa e ISR de la separación a la tasa del sueldo', () => {
    // IMSS: 1578.08 × 8 × 2.375 % + (1578.08 − 3 × 117.31) × 8 × 0.40 % = 299.84 + 39.24
    expect(deduction(r, 'mx.imss')!.amount).toBe('339.07');
    // Base gravada: 12 000 + 16 635.62 + 2399.26 + 15 713.58 = 46 748.46 → 5665.16 + 11 385.62 × 23.52 %
    expect(deduction(r, 'mx.isrSalary')!.amount).toBe('8343.06');
    // Separación: 162 390.20 − 31 673.70 = 130 716.50 × (7931.82 / 45 000 = 17.6263 %)
    const s = deduction(r, 'mx.isrSeparation')!;
    expect(s.amount).toBe('23040.44');
    expect(s.formula?.vars).toMatchObject({ rate: '17.6263', usmoTax: '7931.82' });
    expect(r.net).toBe('182695.04'); // 214 417.61 − 339.07 − 8343.06 − 23 040.44
  });
  it('avisos: salarios vencidos y reinstalación, salario integrado, ISR estimado', () => {
    for (const k of ['w.mx.injustificadoNote', 'w.mx.sdiNote', 'w.mx.isrEstimate']) expect(hasWarning(r, k)).toBe(true);
  });

  it('sin tope: 15 000 al mes, 7 años y 8 meses (año de servicio 8 → 22 días)', () => {
    // SDI = 500 × (1 + (15 + 22 × 25 %) / 365) = 528.0822 → 90 días = 47 527.40.
    // Prima: 500 < 630.08 → 12 × 7.693151 × 500 = 46 158.90. Exento: 90 × 117.31 × 8 = 84 463.20.
    // Gravado 93 686.30 − 84 463.20 = 9223.10 < 15 000 de sueldo → se aplica la tarifa: 644.49.
    const r2 = run({ start: '2019-03-01', salary: '15000' });
    expect(concept(r2, 'mx.indemnizacion').amount).toBe('47527.40');
    expect(concept(r2, 'mx.seniorityPremium').amount).toBe('46158.90');
    expect(concept(r2, 'mx.seniorityPremium').cap).toBeUndefined();
    expect(deduction(r2, 'mx.isrSeparation')!.amount).toBe('644.49');
    expect(deduction(r2, 'mx.isrSeparation')!.formula?.key).toBe('f.mx.isrSeparationTariff');
    expect(r2.gross).toBe('113628.09');
    expect(r2.net).toBe('111535.23');
  });

  it('menos de un año: 12 000 al mes del 1-2-2026 al 31-8-2026', () => {
    // 400 al día. 212 días del primer año (12 días de vacaciones). SDI = 400 × (1 + 18/365) = 419.7260.
    // 90 × 419.7260 = 37 775.34. Prima de antigüedad proporcional (jurisprudencia reg. 243040): 12 × 212/365 × 400 = 2787.95.
    // 7 meses > 6 → 1 año exento: 10 557.90. Gravado 30 005.39 ≥ 12 000 → tasa 946.62 / 12 000 = 7.8885 % → 2366.96.
    const r3 = run({ start: '2026-02-01', end: '2026-08-31', salary: '12000' });
    expect(r3.seniority).toMatchObject({ years: 0, months: 7, days: 0 });
    expect(concept(r3, 'mx.salaryPending').amount).toBe('12000.00'); // fin de mes: 30 días
    expect(concept(r3, 'mx.indemnizacion').amount).toBe('37775.34');
    expect(concept(r3, 'mx.seniorityPremium').amount).toBe('2787.95');
    expect(concept(r3, 'mx.aguinaldo').amount).toBe('3484.93'); // 15 × 212/365 × 400
    expect(deduction(r3, 'mx.isrSeparation')!.amount).toBe('2366.96');
    expect(r3.gross).toBe('59533.16');
    expect(r3.net).toBe('55494.19');
  });

  it('con negativa a reinstalar (art. 49): suma 20 días por año; 16 años de antigüedad', () => {
    // 30 000 al mes → 1000 al día. 15-6-2010 → 30-9-2026 = 16 a 3 m 16 d; año 17 → 26 días; 108/365 del año en curso.
    // SDI = 1000 × (1 + 21.5/365) = 1058.9041. 90 días = 95 301.37. 20 × 16.295890 × 1058.9041 = 345 115.71.
    // Prima: 12 × 16.295890 × 630.08 = 123 212.58 (tope).
    const r4 = run({ start: '2010-06-15', end: '2026-09-30', salary: '30000', advanced: { mx20Days: 'true' } });
    expect(concept(r4, 'mx.indemnizacion').amount).toBe('95301.37');
    expect(concept(r4, 'mx.twentyDays').amount).toBe('345115.71');
    expect(concept(r4, 'mx.seniorityPremium').amount).toBe('123212.58');
    expect(hasWarning(r4, 'w.mx.twentyDays')).toBe(true);
    // Exento 90 × 117.31 × 16 = 168 926.40; gravado 394 703.26 × (4519.65 / 30 000 = 15.0655 %) = 59 464.05
    expect(deduction(r4, 'mx.isrSeparation')!.amount).toBe('59464.05');
    expect(r4.gross).toBe('614465.28');
    // Cumplió 16 años el 15-6-2026: aviso para sumar las vacaciones de ese año si no las disfrutó.
    expect(r4.warnings.find((w) => w.key === 'w.mx.vacationCheckPending')?.vars).toEqual({ years: 16, days: 26 });
  });

  it('Zona Libre de la Frontera Norte: tope de la prima en 2 × 440.87', () => {
    const r5 = run({ salary: '30000', advanced: { mxZone: 'zlfn' } });
    const p = concept(r5, 'mx.seniorityPremium');
    expect(p.amount).toBe('28495.90'); // 12 × 2.693151 × 881.74
    expect(p.cap?.vars).toEqual({ max: '881.74', sm: '440.87' });
    expect(concept(r5, 'mx.indemnizacion').amount).toBe('94684.93'); // 90 × 1000 × 1.0520548
  });
});

describe('México · contraste con la calculadora oficial de los Centros de Conciliación', () => {
  /* Calculadora de prestaciones por liquidación de la CONACENTROS y el Centro Federal de Conciliación y Registro Laboral:
     https://conciliacionlaboral.org.mx/herramientas/calculadora (presentada en el boletín 26/2024 del CFCRL,
     https://www.gob.mx/cfcrl/prensa/se-presenta-nueva-pagina-web-de-conciliacion-individual-laboral-para-todo-el-pais).
     Consultada el 8-11-2026 con salario mensual, zona general y sin oficio. Calcula indemnización de 3 meses, aguinaldo,
     vacaciones, prima vacacional y prima de antigüedad (no los días pendientes ni los 20 días).
     Diferencias de método que se comprueban aquí:
     · cuenta la antigüedad como (fecha de salida − fecha de ingreso) / 365, sin el último día, y redondea la fracción a
       4 decimales. Por eso se le da como «fecha en que dejó de laborar» el día siguiente al último día trabajado;
     · la indemnización de 3 meses no depende de la fracción y debe coincidir al centavo. */
  const cases = [
    // [salario, ingreso, último día, zona, oficial: indemnización, vacaciones, prima vacacional, prima de antigüedad]
    { salary: '45000', start: '2024-03-01', end: '2026-11-08', zone: 'general', off: { indemnizacion: 142027.40, vacaciones: 16636.80, primaVac: 4159.20, primaAnt: 20363.18 } },
    { salary: '30000', start: '2024-03-01', end: '2026-11-08', zone: 'zlfn', off: { indemnizacion: 94684.93, vacaciones: 11091.20, primaVac: 2772.80, primaAnt: 28496.43 } },
    { salary: '12000', start: '2026-02-01', end: '2026-08-31', zone: 'general', off: { indemnizacion: 37775.34, vacaciones: 2787.84, primaVac: 696.96, primaAnt: 2787.84 } },
  ];
  for (const k of cases) {
    it(`${k.salary} al mes, ${k.start} → ${k.end} (${k.zone})`, () => {
      const r = run({ salary: k.salary, start: k.start, end: k.end, advanced: { mxZone: k.zone } });
      const daily = Number(k.salary) / 30;
      const sm = k.zone === 'zlfn' ? 440.87 : 315.04;
      const entitled = Number(concept(r, 'mx.vacation').formula!.vars.entitled);
      expect(Number(concept(r, 'mx.indemnizacion').amount)).toBe(k.off.indemnizacion);
      // Fracción del año redondeada a 4 decimales en la oficial: diferencia máxima de 0.0001 de año.
      expect(Math.abs(Number(concept(r, 'mx.vacation').amount) - k.off.vacaciones)).toBeLessThanOrEqual(entitled * daily * 0.0001 + 0.01);
      expect(Math.abs(Number(concept(r, 'mx.vacationPremium').amount) - k.off.primaVac)).toBeLessThanOrEqual(entitled * daily * 0.0001 * 0.25 + 0.01);
      expect(Math.abs(Number(concept(r, 'mx.seniorityPremium').amount) - k.off.primaAnt)).toBeLessThanOrEqual(12 * Math.min(daily, 2 * sm) * 0.0001 + 0.01);
    });
  }
  it('el aguinaldo (días del año con el último día incluido) coincide salvo el redondeo de la fracción a 4 decimales', () => {
    // Oficial con salida 8-11-2026: 15 × 1500 × 0.8548 = 19 233.00; aquí 15 × 1500 × 312/365 = 19 232.88.
    expect(Math.abs(Number(concept(run(), 'mx.aguinaldo').amount) - 19233.00)).toBeLessThanOrEqual(15 * 1500 * 0.00005 + 0.01);
  });
});

describe('México · rescisión por causa imputable al patrón (arts. 51 y 52 LFT)', () => {
  it('3 meses + 20 días por año + prima de antigüedad: 20 000 al mes, 5 años y 2 meses', () => {
    // 666.67 al día. 10-5-2021 → 15-7-2026 = 5 a 2 m 6 d; año 6 → 22 días; 67/365.
    // SDI = 666.67 × (1 + 20.5/365) = 704.1096. 90 días = 63 369.86. 20 × 5.183562 × 704.1096 = 72 995.91.
    // Prima: 666.67 > 630.08 → 12 × 5.183562 × 630.08 = 39 192.70. Exento 90 × 117.31 × 5 = 52 789.50.
    const r = run({ type: 'rescision', start: '2021-05-10', end: '2026-07-15', salary: '20000' });
    expect(concept(r, 'mx.salaryPending').amount).toBe('10000.00'); // 15 días de julio
    expect(concept(r, 'mx.indemnizacion').amount).toBe('63369.86');
    expect(concept(r, 'mx.indemnizacion').law).toBe('arts. 50 fr. III y 52 LFT');
    expect(concept(r, 'mx.twentyDays').amount).toBe('72995.91');
    expect(concept(r, 'mx.seniorityPremium').amount).toBe('39192.70');
    // 175 558.47 − 52 789.50 = 122 768.97 × (2383.65 / 20 000 = 11.9183 %) = 14 631.93
    expect(deduction(r, 'mx.isrSeparation')!.amount).toBe('14631.93');
    expect(r.gross).toBe('194293.63');
    expect(r.net).toBe('178066.89');
    expect(hasWarning(r, 'w.mx.rescisionNote')).toBe(true);
  });
  it('menos de seis meses: sin años exentos y con subsidio para el empleo en el finiquito', () => {
    // 10 000 al mes, 1-3-2026 → 30-6-2026 (4 meses): 0 años para la exención (art. 93 fr. XIII), todo tributa.
    // Finiquito gravado: 10 000 + 1336.99 = 11 336.99 ≤ 11 492.66 (aguinaldo y prima, exentos)
    // → 420.95 + (11 336.99 − 7168.52) × 10.88 % = 874.48, menos subsidio 3566.22 × 15.02 % = 535.65 → 338.83.
    const r = run({ type: 'rescision', start: '2026-03-01', end: '2026-06-30', salary: '10000' });
    expect(concept(r, 'mx.indemnizacion').amount).toBe('31479.45'); // 90 × 333.33 × 1.0493151
    expect(concept(r, 'mx.twentyDays').amount).toBe('2338.20'); // 20 × 122/365 × 349.7717
    expect(concept(r, 'mx.seniorityPremium').amount).toBe('1336.99'); // 12 × 122/365 × 333.33
    expect(concept(r, 'mx.indemnizacion').taxNote?.vars).toMatchObject({ cap: '0.00', years: 0 });
    const isr = deduction(r, 'mx.isrSalary')!;
    expect(isr.amount).toBe('338.83');
    expect(isr.formula?.vars).toMatchObject({ tax: '874.48', subsidy: '535.65' });
    expect(deduction(r, 'mx.isrSeparation')!.amount).toBe('2562.83'); // 35 154.64 × 729.02 / 10 000
  });
  it('sueldo alto: tope de cotización al IMSS en 25 UMA', () => {
    // 120 000 al mes → 4000 al día; SDI 4246.58 > 25 × 117.31 = 2932.75.
    // IMSS: 2932.75 × 30 × 2.375 % + (2932.75 − 351.93) × 30 × 0.40 % = 2089.58 + 309.70 = 2399.28
    const r = run({ type: 'rescision', start: '2001-01-15', end: '2026-03-31', salary: '120000' });
    const imss = deduction(r, 'mx.imss')!;
    expect(imss.amount).toBe('2399.28');
    expect(imss.cap?.vars).toEqual({ max: '2932.75' });
    expect(concept(r, 'mx.twentyDays').amount).toBe('2140972.04'); // 20 × 25.208219 × 4246.5753
    expect(deduction(r, 'mx.isrSeparation')!.formula?.vars).toMatchObject({ rate: '25.0066' });
  });
});

describe('México · tipos sin indemnización', () => {
  it('despido justificado: finiquito y prima de antigüedad con cualquier antigüedad (art. 162 fr. III)', () => {
    // 18 000 → 600 al día (< 630.08). 1-8-2022 → 20-5-2026: 12 × 3.802740 × 600 = 27 379.73, exenta (42 231.60).
    const r = run({ type: 'justificado', start: '2022-08-01', end: '2026-05-20', salary: '18000' });
    const i = concept(r, 'mx.indemnizacion');
    expect(i.applies).toBe(false);
    expect(i.reason?.key).toBe('r.mx.noIndemnizacionJustificado');
    expect(concept(r, 'mx.seniorityPremium').amount).toBe('27379.73');
    expect(concept(r, 'mx.seniorityPremium').tax).toBe('exempt');
    expect(deduction(r, 'mx.isrSeparation')).toBeUndefined();
    expect(r.gross).toBe('53668.77');
    expect(r.net).toBe('50732.36');
  });
  it('renuncia con menos de 15 años: solo finiquito', () => {
    const r = run({ type: 'renuncia', start: '2019-03-01', salary: '15000' });
    const p = concept(r, 'mx.seniorityPremium');
    expect(p.applies).toBe(false);
    expect(p.reason).toEqual({ key: 'r.mx.seniorityUnder15', vars: { years: 7 } });
    expect(r.gross).toBe('19941.79'); // 4000 + 7624.66 + 1906.17 + 6410.96
  });
  it('renuncia justo a los 15 años: prima de antigüedad; un día antes, no', () => {
    // 9-11-2011 → 8-11-2026 = 15 años exactos: 12 × 15 × 630.08 = 113 414.40; vacaciones del año 15 completas (24 días).
    const r = run({ type: 'renuncia', start: '2011-11-09', end: '2026-11-08', salary: '25000' });
    expect(r.seniority).toMatchObject({ years: 15, months: 0, days: 0 });
    expect(concept(r, 'mx.seniorityPremium').amount).toBe('113414.40');
    expect(concept(r, 'mx.vacation').amount).toBe('20000.00'); // 24 × 833.33
    const before = run({ type: 'renuncia', start: '2011-11-09', end: '2026-11-07', salary: '25000' });
    expect(before.seniority).toMatchObject({ years: 14, months: 11, days: 30 });
    expect(concept(before, 'mx.seniorityPremium').applies).toBe(false);
  });
  it('mutuo consentimiento: se asimila a la separación voluntaria (15 años)', () => {
    // 40 000 → 1333.33 al día. 7-1-2008 → 30-4-2026 = 18 a 3 m 24 d → 12 × 18.312329 × 630.08 = 138 458.79.
    const r = run({ type: 'mutuo', start: '2008-01-07', end: '2026-04-30', salary: '40000' });
    expect(concept(r, 'mx.seniorityPremium').amount).toBe('138458.79');
    expect(concept(r, 'mx.indemnizacion').reason?.key).toBe('r.mx.noIndemnizacionMutuo');
    expect(hasWarning(r, 'w.mx.mutualNote')).toBe(true);
    expect(r.gross).toBe('198568.38');
    const short = run({ type: 'mutuo', start: '2020-01-07', end: '2026-04-30', salary: '40000' });
    expect(concept(short, 'mx.seniorityPremium').applies).toBe(false);
  });
  it('fin de obra o tiempo determinado: sin indemnización ni prima de antigüedad (no es de planta)', () => {
    // 12 000, 1-2-2026 → 31-8-2026: 12 000 + 2787.95 + 696.99 + 3484.93 = 18 969.87.
    // ISR: 14 787.95 gravados (aguinaldo y prima exentos) → 1011.68 + 2189.92 × 16 % = 1364.82.
    const r = run({ type: 'temporal', start: '2026-02-01', end: '2026-08-31', salary: '12000' });
    expect(concept(r, 'mx.indemnizacion').reason?.key).toBe('r.mx.noIndemnizacionTemporal');
    expect(concept(r, 'mx.seniorityPremium').reason?.key).toBe('r.mx.seniorityTemporal');
    expect(r.gross).toBe('18969.87');
    expect(deduction(r, 'mx.isrSalary')!.amount).toBe('1364.82');
    expect(deduction(r, 'mx.imss')!.amount).toBe('307.19'); // 419.73 × 30 × 2.375 % + 67.80 × 30 × 0.40 %
    expect(r.net).toBe('17297.86');
    expect(hasWarning(r, 'w.mx.temporalNote')).toBe(true);
  });
});

describe('México · casos límite', () => {
  it('salario mínimo: sin retención de ISR del finiquito ni cuotas obreras (arts. 96 LISR y 36 LSS)', () => {
    // 9451.20 al mes = 315.04 × 30. La separación sí tributa: 32 734.81 − 10 557.90 = 22 176.91 × (669.31 / 9451.20).
    const r = run({ start: '2025-06-01', end: '2026-03-15', salary: '9451.20' });
    expect(deduction(r, 'mx.isrSalary')).toBeUndefined();
    expect(deduction(r, 'mx.imss')).toBeUndefined();
    expect(deduction(r, 'mx.isrSeparation')!.amount).toBe('1570.50');
    expect(hasWarning(r, 'w.mx.belowMinWage')).toBe(false);
    expect(r.net).toBe('40576.67');
  });
  it('por debajo del mínimo: aviso y prima de antigüedad sobre el salario mínimo (art. 485)', () => {
    const r = run({ salary: '8000' });
    expect(hasWarning(r, 'w.mx.belowMinWage')).toBe(true);
    const p = concept(r, 'mx.seniorityPremium');
    expect(p.amount).toBe('10181.40'); // 12 × 2.693151 × 315.04
    expect(p.formula?.key).toBe('f.mx.seniorityPremiumMin');
  });
  it('subsidio para el empleo proporcional a 10 días (decreto DOF 31-12-2025)', () => {
    // 10 000, renuncia 1-9-2025 → 10-3-2026. Gravado 3333.33 + 2093.15 = 5426.48 → 16.22 + (5426.48 − 844.60) × 6.40 % = 309.46.
    // Subsidio 535.65 / 30.4 × 10 = 176.20 → 133.26.
    const r = run({ type: 'renuncia', start: '2025-09-01', end: '2026-03-10', salary: '10000' });
    expect(deduction(r, 'mx.isrSalary')!.formula?.vars).toMatchObject({ base: '5426.48', tax: '309.46', subsidy: '176.20' });
    expect(deduction(r, 'mx.isrSalary')!.amount).toBe('133.26');
  });
  it('enero de 2026: salario mínimo nuevo pero UMA de 2025 (113.14)', () => {
    const r = run({ start: '2023-07-01', end: '2026-01-20', salary: '25000' });
    expect(r.params.version).toBe('MX-2026.1');
    expect(concept(r, 'mx.aguinaldo').taxNote?.vars).toMatchObject({ cap: '3394.20' }); // 30 × 113.14
    // 2 a 6 m 20 d: más de 6 meses → 3 años × 90 × 113.14
    expect(concept(r, 'mx.indemnizacion').taxNote?.vars).toMatchObject({ cap: '30547.80', years: 3 });
    expect(deduction(r, 'mx.isrSeparation')!.amount).toBe('9347.64');
  });
  it('año bisiesto: ingreso el 29-2-2024 y salida el 28-2-2025 = 1 año exacto', () => {
    // 366 días del primer año: 12 días de vacaciones completos; prima de antigüedad de 1 año. Parámetros 2025.
    const r = run({ start: '2024-02-29', end: '2025-02-28', salary: '20000' });
    expect(r.params.version).toBe('MX-2025.2');
    expect(r.seniority).toMatchObject({ years: 1, months: 0, days: 0 });
    expect(concept(r, 'mx.vacation').amount).toBe('8000.00');
    expect(concept(r, 'mx.seniorityPremium').amount).toBe('6691.20'); // 12 × 1 × 2 × 278.80
    expect(concept(r, 'mx.indemnizacion').taxNote?.vars).toMatchObject({ cap: '10182.60' }); // 90 × 113.14
    expect(r.net).toBe('88604.72');
  });
  it('fin de mes y año de servicio recién cumplido: 30 días de salario y las vacaciones de ese año completas', () => {
    const r = run({ type: 'renuncia', start: '2023-03-01', end: '2026-02-28', salary: '15000' });
    expect(concept(r, 'mx.salaryPending').formula?.vars.days).toBe(30);
    expect(concept(r, 'mx.vacation').amount).toBe('8000.00'); // 16 días × 500
    expect(hasWarning(r, 'w.mx.vacationCheckPending')).toBe(false);
  });
  it('aguinaldo ya cobrado en diciembre', () => {
    const r = run({ type: 'renuncia', start: '2020-01-01', end: '2026-12-28', salary: '15000', advanced: { mxAguinaldoPaid: 'true' } });
    const a = concept(r, 'mx.aguinaldo');
    expect(a.applies).toBe(false);
    expect(a.reason?.key).toBe('r.mx.aguinaldoPaid');
    expect(r.gross).toBe('27636.99');
    expect(MX.fields.find((f) => f.id === 'mxAguinaldoPaid')!.showIf!(base({ end: '2026-11-30' }))).toBe(false);
  });
  it('días pendientes indicados por el usuario y vacaciones de años anteriores', () => {
    const r = run({ advanced: { mxDaysPending: '0', mxVacationPending: '16' } });
    expect(concept(r, 'mx.salaryPending').applies).toBe(false);
    expect(deduction(r, 'mx.imss')).toBeUndefined();
    expect(concept(r, 'mx.vacation').amount).toBe('40635.62'); // (11.0904 + 16) × 1500
  });
  it('más días de aguinaldo y de prima elevan el salario integrado', () => {
    // SDI = 1500 × (1 + (30 + 16 × 50 %) / 365) = 1656.1644 → 90 días = 149 054.79
    const r = run({ advanced: { mxAguinaldoDays: '30', mxVacationPremium: '50' } });
    expect(concept(r, 'mx.indemnizacion').amount).toBe('149054.79');
    expect(concept(r, 'mx.aguinaldo').amount).toBe('38465.75'); // 30 × 312/365 × 1500
  });
  it('fechas fuera de la cobertura de parámetros avisan', () => {
    expect(hasWarning(run({ end: '2027-03-01' }), 'w.paramsReview')).toBe(true);
    const old = run({ start: '2015-01-01', end: '2022-06-30' });
    expect(hasWarning(old, 'w.paramsBefore')).toBe(true);
    expect(hasWarning(old, 'w.mx.preReform')).toBe(true);
  });
  it('un salario anual (enlaces antiguos) se convierte a mensual / 12', () => {
    expect(run({ salary: '540000', salaryUnit: 'year' }).gross).toBe(run().gross);
  });
  it('validación de campos', () => {
    const errs = (over: Partial<CalcInput>) => validateWith(MX, base(over)).errors.map((e) => e.key);
    expect(errs({ advanced: { mxZone: 'norte' } })).toContain('e.field');
    expect(errs({ advanced: { mxAguinaldoDays: '10' } })).toContain('e.field');
    expect(errs({ advanced: { mxVacationPremium: '20' } })).toContain('e.field');
    expect(errs({ salary: '3000000' })).toContain('e.salaryImplausible');
    expect(validateWith(MX, base()).ok).toBe(true);
  });
  it('comparador: un total por tipo y el injustificado paga más que la renuncia', () => {
    const c = compareWith(MX, base());
    expect(c.map((x) => x.type)).toEqual(['injustificado', 'rescision', 'justificado', 'renuncia', 'mutuo', 'temporal']);
    expect(Number(c.find((x) => x.type === 'renuncia')!.diff)).toBeLessThan(0);
    expect(Number(c.find((x) => x.type === 'rescision')!.diff)).toBeGreaterThan(0);
  });
});

describe('México · auditoría 8-11-2026: casos recalculados a mano sin el código del módulo', () => {
  /* Recalculados con una hoja propia (Python, decimal exacto) a partir de la LFT, la LISR, la LSS y los parámetros de 2026,
     y contrastados con la calculadora oficial de los Centros de Conciliación (conciliacionlaboral.org.mx, consulta del
     8-11-2026, dando como fecha de salida el día siguiente al último día trabajado). La oficial calcula la fracción de año
     como días / 365 sin descontar los 29 de febrero; por eso, con antigüedades largas, sus vacaciones y su prima de
     antigüedad salen algo mayores (p. ej. 18.4630 años frente a 18.452055 desde el último aniversario). */
  it('A · injustificado con menos de un año y fin el día 31: 18 000 al mes, 12-1-2026 → 31-8-2026', () => {
    // 600 al día. 0 a 7 m 20 d = 232 días del primer año (12 días de vacaciones). Agosto completo = 30 días de salario.
    // Vacaciones 12 × 232/365 × 600 = 4576.44; prima 25 % = 1144.11; aguinaldo 15 × 232/365 × 600 = 5720.55.
    // SDI = 600 × (1 + (15 + 12 × 25 %)/365) = 629.589 → 90 días = 56 663.01 (oficial: 56 663.01).
    // Prima de antigüedad 12 × 0.635616 × 600 = 4576.44 (oficial con fracción a 4 decimales: 4576.32).
    // Exento: 7 meses > 6 → 1 año × 90 × 117.31 = 10 557.90; gravado 61 239.45 − 10 557.90 = 50 681.55 ≥ 18 000
    // → tasa 1956.45 / 18 000 = 10.8692 % → 5508.67.
    // Finiquito gravado 18 000 + 4576.44 + 0 + (5720.55 − 3519.30) = 24 777.69 → 1856.84 + 7244.04 × 21.36 % = 3404.17.
    // IMSS: 629.589 × 30 × 2.375 % + (629.589 − 351.93) × 30 × 0.40 % = 448.58 + 33.32 = 481.90.
    const r = run({ start: '2026-01-12', end: '2026-08-31', salary: '18000' });
    expect([concept(r, 'mx.salaryPending').amount, concept(r, 'mx.vacation').amount, concept(r, 'mx.vacationPremium').amount, concept(r, 'mx.aguinaldo').amount])
      .toEqual(['18000.00', '4576.44', '1144.11', '5720.55']);
    expect(concept(r, 'mx.indemnizacion').amount).toBe('56663.01');
    expect(concept(r, 'mx.seniorityPremium').amount).toBe('4576.44');
    expect(r.gross).toBe('90680.55');
    expect([deduction(r, 'mx.imss')!.amount, deduction(r, 'mx.isrSalary')!.amount, deduction(r, 'mx.isrSeparation')!.amount]).toEqual(['481.90', '3404.17', '5508.67']);
    expect(r.net).toBe('81285.81');
  });
  it('B · rescisión con 18 años y sueldo alto (tope de la prima): 80 000 al mes, 20-5-2008 → 31-10-2026', () => {
    // 2666.67 al día. 18 a 5 m 12 d; año de servicio 19 (26 días); 165/365 desde el aniversario → 18.452055 años.
    // Vacaciones 26 × 165/365 × 2666.67 = 31 342.47; prima 7835.62; aguinaldo 15 × 304/365 × 2666.67 = 33 315.07.
    // SDI = 2666.67 × (1 + 21.5/365) = 2823.74 → 90 días = 254 136.99 (oficial: 254 136.99); 20 × 18.452055 × 2823.74 = 1 042 077.69.
    // Prima: 2666.67 > 630.08 → 12 × 18.452055 × 630.08 = 139 515.25 (oficial, con 18.4630 años: 139 598.00).
    // Exento 18 × 10 557.90 = 190 042.20 (5 meses no cuentan); gravado 1 245 687.73 × (17 736.08 / 80 000 = 22.1701 %) = 276 170.26.
    // Finiquito gravado 80 000 + 31 342.47 + 6075.97 + 29 795.77 = 147 214.21 → 37 009.69 + 5333.54 × 34 % = 38 823.09.
    // IMSS: SDI 2823.74 < 25 UMA → 2823.74 × 30 × 2.375 % + 2471.81 × 30 × 0.40 % = 2308.54.
    const r = run({ type: 'rescision', start: '2008-05-20', end: '2026-10-31', salary: '80000' });
    expect(concept(r, 'mx.vacation').amount).toBe('31342.47');
    expect(concept(r, 'mx.aguinaldo').amount).toBe('33315.07');
    expect(concept(r, 'mx.indemnizacion').amount).toBe('254136.99');
    expect(concept(r, 'mx.twentyDays').amount).toBe('1042077.69');
    expect(concept(r, 'mx.seniorityPremium').amount).toBe('139515.25');
    expect(concept(r, 'mx.seniorityPremium').cap?.vars).toEqual({ max: '630.08', sm: '315.04' });
    expect(r.gross).toBe('1588223.09');
    expect([deduction(r, 'mx.imss')!.amount, deduction(r, 'mx.isrSalary')!.amount, deduction(r, 'mx.isrSeparation')!.amount]).toEqual(['2308.54', '38823.09', '276170.26']);
    expect(r.net).toBe('1270921.20');
  });
  it('C · renuncia con 18 años y fin el 28 de febrero: 25 000 al mes, 3-9-2007 → 28-2-2026', () => {
    // 833.33 al día. 18 a 5 m 26 d (≥ 15 años: hay prima). Febrero completo = 30 días de salario. Año 19: 26 días × 179/365.
    // Vacaciones 10 625.57; prima 2656.39; aguinaldo 15 × 59/365 × 833.33 = 2020.55 (exento: < 30 UMA).
    // Prima de antigüedad 12 × 18.490411 × 630.08 = 139 805.26, exenta (18 × 10 557.90 = 190 042.20). Sin indemnización.
    // Finiquito gravado 25 000 + 10 625.57 + (2656.39 − 1759.65) = 36 522.31 → 5665.16 + 1159.47 × 23.52 % = 5937.87.
    // IMSS: SDI 833.33 × 1.0589041 = 882.42 → 628.72 + 63.66 = 692.38.
    const r = run({ type: 'renuncia', start: '2007-09-03', end: '2026-02-28', salary: '25000' });
    expect(concept(r, 'mx.salaryPending').amount).toBe('25000.00');
    expect(concept(r, 'mx.vacation').amount).toBe('10625.57');
    expect(concept(r, 'mx.aguinaldo').amount).toBe('2020.55');
    expect(concept(r, 'mx.seniorityPremium').amount).toBe('139805.26');
    expect(concept(r, 'mx.seniorityPremium').tax).toBe('exempt');
    expect(concept(r, 'mx.indemnizacion').applies).toBe(false);
    expect(r.gross).toBe('180107.77');
    expect(deduction(r, 'mx.isrSeparation')).toBeUndefined();
    expect([deduction(r, 'mx.imss')!.amount, deduction(r, 'mx.isrSalary')!.amount]).toEqual(['692.38', '5937.87']);
    expect(r.net).toBe('173477.52');
  });
  it('D · despido justificado con 4 años exactos y fin el día 31: 12 500 al mes, 1-4-2022 → 31-3-2026', () => {
    // 416.67 al día. 4 años exactos: el año 4 está completo y sus 18 días de vacaciones se deben enteros.
    // Vacaciones 18 × 416.67 = 7500.00; prima 1875.00; aguinaldo 15 × 90/365 × 416.67 = 1541.10.
    // Prima de antigüedad 12 × 4 × 416.67 = 20 000.00 (exenta). ISR: 12 500 + 7500 + 115.35 = 20 115.35 → 2408.29.
    // IMSS: SDI 416.67 × (1 + 19.5/365) = 438.93 → 312.74 + 10.44 = 323.18.
    const r = run({ type: 'justificado', start: '2022-04-01', end: '2026-03-31', salary: '12500' });
    expect(r.seniority).toMatchObject({ years: 4, months: 0, days: 0 });
    expect(concept(r, 'mx.vacation').amount).toBe('7500.00');
    expect(concept(r, 'mx.seniorityPremium').amount).toBe('20000.00');
    expect(r.gross).toBe('43416.10');
    expect([deduction(r, 'mx.imss')!.amount, deduction(r, 'mx.isrSalary')!.amount]).toEqual(['323.18', '2408.29']);
    expect(r.net).toBe('40684.63');
  });
});

/* ---------- propiedades ---------- */
const arbDate = (from: number, to: number) => fc.integer({ min: from, max: to }).map((n) => new Date(n * 86400000).toISOString().slice(0, 10));
const addDaysIso = (iso: string, n: number) => new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) + n * 86400000).toISOString().slice(0, 10);
const arbInput = fc.record({
  type: fc.constantFrom(...MX.terminationTypes.map((t) => t.id)),
  start: arbDate(7300, 20700), // 1989 → 2026
  len: fc.integer({ min: 0, max: 36 * 365 }),
  salary: fc.integer({ min: 1000, max: 400000 }),
  zone: fc.constantFrom('general', 'zlfn'),
  twenty: fc.constantFrom('true', 'false'),
  pending: fc.constantFrom('', '0', '15'),
}).map(({ type, start, len, salary, zone, twenty, pending }) =>
  base({ type, start, end: addDaysIso(start, len), salary: String(salary), advanced: { mxZone: zone, mx20Days: twenty, mxDaysPending: pending } }));

describe('México · propiedades', () => {
  it('importes ≥ 0, bruto = suma de conceptos aplicados y neto = bruto − deducciones', () => {
    fc.assert(fc.property(arbInput, (input) => {
      const r = runWith(MX, input);
      for (const c of [...r.concepts, ...r.deductions]) expect(Number(c.amount)).toBeGreaterThanOrEqual(0);
      expect(Math.round(Number(r.gross) * 100)).toBe(centsOfApplied(r));
      expect(r.net).not.toBeNull();
      expect(Math.round(Number(r.net) * 100)).toBe(Math.round(Number(r.gross) * 100) - Math.round(Number(r.deducted) * 100));
    }), { numRuns: 300 });
  });
  it('los pagos por separación no bajan si sube el salario o la antigüedad', () => {
    fc.assert(fc.property(arbInput, fc.integer({ min: 1, max: 20000 }), fc.integer({ min: 1, max: 800 }), (input, more, moreDays) => {
      const a = severanceOf(runWith(MX, input));
      expect(severanceOf(runWith(MX, { ...input, salary: String(Number(input.salary) + more) }))).toBeGreaterThanOrEqual(a - 0.005);
      expect(severanceOf(runWith(MX, { ...input, end: addDaysIso(input.end, moreDays) }))).toBeGreaterThanOrEqual(a - 0.005);
    }), { numRuns: 200 });
  });
  it('la prima de antigüedad nunca pasa de 12 días × años × 2 salarios mínimos', () => {
    fc.assert(fc.property(arbInput, (input) => {
      const r = runWith(MX, input);
      const p = concept(r, 'mx.seniorityPremium');
      if (!p.applies) return;
      const sm = Number(r.params.values[input.advanced.mxZone === 'zlfn' ? 'smZlfn' : 'smGeneral']);
      const years = Number(p.formula!.vars.years);
      expect(Number(p.amount)).toBeLessThanOrEqual(12 * (years + 0.00005) * 2 * sm + 0.01);
      if (p.cap) expect(Number(p.cap.uncapped)).toBeGreaterThan(Number(p.amount));
    }), { numRuns: 300 });
  });
});

describe('México · textos', () => {
  it('todas las claves que emite el módulo existen en es y en', () => {
    const variants: Partial<CalcInput>[] = [
      {},
      { salary: '8000', advanced: { mxZone: 'zlfn' } },
      { salary: '9451.20', start: '2025-06-01', end: '2026-03-15' },
      { salary: '120000', start: '2001-01-15', end: '2026-03-31', advanced: { mx20Days: 'true' } },
      { salary: '10000', start: '2026-03-01', end: '2026-06-30' },
      { salary: '15000', start: '2019-03-01' },
      { start: '2020-01-01', end: '2026-12-28', advanced: { mxAguinaldoPaid: 'true', mxDaysPending: '0' } },
      { start: '2010-06-15', end: '2026-09-30' },
      { start: '2015-01-01', end: '2022-06-30' },
      { end: '2027-03-01' },
    ];
    const inputs = MX.terminationTypes.flatMap((t) => variants.map((v) => base({ ...v, type: t.id })));
    expect(missingI18n(MX, MX_I18N, inputs)).toEqual([]);
  });
  it('es y en tienen las mismas claves', () => {
    expect(flatKeys(MX_I18N.en).sort()).toEqual(flatKeys(MX_I18N.es).sort());
  });
});
