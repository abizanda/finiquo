/* España: ejemplos verificados a mano con el Estatuto de los Trabajadores y pruebas de propiedades.
   Cada ejemplo indica el cálculo de referencia. Salario diario = anual / 365 (criterio del brief). */
import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { calculate, compareTypes, validate } from '../../calculate';
import { encodeShare, decodeShare } from '../../share';
import { runWith } from '../../run';
import type { CalcInput } from '../../types';
import { ES } from './module';

const base = (over: Partial<CalcInput> = {}): CalcInput => ({
  country: 'ES', type: 'improcedente', start: '2019-03-01', end: '2026-11-08', salary: '2000', salaryUnit: 'month', advanced: {}, ...over,
});
const concept = (r: ReturnType<typeof calculate>, id: string) => r.concepts.find((c) => c.id === id)!;

describe('España · despido improcedente (art. 56 ET)', () => {
  // 2000 €/mes × 14 pagas = 28 000 €/año → 76,7123 €/día. Antigüedad 1-3-2019 → 8-11-2026 = 7 a 8 m 8 d → 93 meses.
  // Indemnización: 33 × 93/12 = 255,75 días × 76,7123 = 19 619,18 €.
  const r = calculate(base());
  it('antigüedad', () => expect(r.seniority).toEqual({ years: 7, months: 8, days: 8, totalDays: 2810 }));
  it('indemnización 33 días/año prorrateada por meses; exenta solo con conciliación o sentencia', () => {
    const s = concept(r, 'severance');
    expect(s.amount).toBe('19619.18');
    expect(s.cap).toBeUndefined();
    expect(s.tax).toBe('conditional');
    expect(s.taxNote?.key).toBe('tax.es.severanceConciliation');
  });
  it('salario de los 8 días de noviembre: 2000 × 8/30', () => expect(concept(r, 'salaryPending').amount).toBe('533.33'));
  it('vacaciones: 30 × 312/365 = 25,64 días × 76,71', () => expect(concept(r, 'vacation').amount).toBe('1967.20'));
  it('paga de Navidad devengada 1-jul → 8-nov: 2000 × 131/184', () => expect(concept(r, 'extraPay').amount).toBe('1423.91'));
  it('bruto = suma de conceptos redondeados', () => expect(r.gross).toBe('23543.62'));
  it('Seguridad Social 2026 (6,50 %): mes de la baja con prorrata de pagas + vacaciones; la paga extra no vuelve a cotizar', () => {
    // Mes: 28 000 / 12 × 8/30 = 622,22 (salario + prorrata). Vacaciones: 1967,20. Base 2589,42 × 6,50 % = 168,31.
    const ss = r.deductions.find((d) => d.id === 'ssWorker')!;
    expect(ss.amount).toBe('168.31');
    expect(ss.cap).toBeUndefined();
    expect(r.deductions.some((d) => d.id === 'ssSolidarity')).toBe(false);
    expect(concept(r, 'extraPay').tax).toBe('taxedOnly');
    expect(r.net).toBeNull(); // sin % de IRPF no hay neto
  });
  it('con IRPF del 20 % el neto descuenta SS e IRPF solo de la parte salarial', () => {
    const r2 = calculate(base({ advanced: { irpf: '20' } }));
    expect(r2.deductions.find((d) => d.id === 'irpf')!.amount).toBe('784.89'); // (533,33 + 1967,20 + 1423,91) × 20 %
    expect(r2.net).toBe('22590.42'); // 23 543,62 − 168,31 − 784,89
  });
  it('usa los parámetros ES-2026.1', () => expect(r.params.version).toBe('ES-2026.1'));
});

describe('España · topes', () => {
  it('objetivo: 20 días/año con tope de 12 mensualidades (360 días)', () => {
    // 3000 €/mes × 12 = 36 000 → 98,63 €/día. 1-1-2000 → 30-6-2026 = 318 meses → 530 días > 360.
    const r = calculate(base({ type: 'objetivo', start: '2000-01-01', end: '2026-06-30', salary: '3000', advanced: { pagas: '12' } }));
    const s = concept(r, 'severance');
    expect(s.amount).toBe('35506.85');
    expect(s.cap?.uncapped).toBe('52273.97');
    expect(s.cap?.vars).toEqual({ days: 360, months: 12 });
  });
  it('improcedente con contrato anterior al 12-2-2012: 45 + 33 días, tope 720', () => {
    // 50 000 €/año → 136,99 €/día. Tramo 1: 1-1-2005 → 11-2-2012 = 86 meses → 322,5 días. Tramo 2: 179 meses → 492,25. Total 814,75 → 720.
    const r = calculate(base({ start: '2005-01-01', end: '2026-12-31', salary: '50000', salaryUnit: 'year' }));
    const s = concept(r, 'severance');
    expect(s.amount).toBe('98630.14');
    expect(s.cap?.uncapped).toBe('111609.59');
    expect(s.formula?.vars).toMatchObject({ m1: 86, m2: 179 });
    expect(r.warnings.some((w) => w.key === 'w.es.transitional')).toBe(true);
  });
  it('tramo antiguo por encima de 720 días: su importe es el tope (máx. 42 mensualidades) y tributa lo que pase de 180 000 €', () => {
    // 100 000 €/año. 1-1-1990 → 11-2-2012 = 266 meses → 997,5 días (> 720) → tope 997,5 días × 273,97 = 273 287,67 €.
    const r = calculate(base({ start: '1990-01-01', end: '2026-12-31', salary: '100000', salaryUnit: 'year' }));
    const s = concept(r, 'severance');
    expect(s.amount).toBe('273287.67');
    expect(s.cap?.vars).toEqual({ days: '998', months: 42 });
    expect(s.tax).toBe('partial');
    const r2 = calculate(base({ start: '1990-01-01', end: '2026-12-31', salary: '100000', salaryUnit: 'year', advanced: { irpf: '30' } }));
    // IRPF sobre salario pendiente + vacaciones + paga + (273 287,67 − 180 000)
    expect(Number(r2.deductions.find((d) => d.id === 'irpf')!.amount)).toBeGreaterThan(0.3 * 93287);
  });
});

describe('España · tope de cotización y cuota de solidaridad (art. 147.1, 19 bis y DT 42.ª LGSS)', () => {
  // 105 000 €/año en 12 pagas, improcedente, 21-3-2022 → 31-12-2026 (caso real revisado a mano).
  const r = calculate(base({ start: '2022-03-21', end: '2026-12-31', salary: '105000', salaryUnit: 'year', advanced: { pagas: '12' } }));
  it('bruto: 8750 + 8630,14 + 45 883,56 = 63 263,70', () => {
    expect(concept(r, 'salaryPending').amount).toBe('8750.00');
    expect(concept(r, 'vacation').amount).toBe('8630.14'); // 30 días × 105 000 / 365
    expect(concept(r, 'severance').amount).toBe('45883.56'); // 33 × 58 / 12 = 159,5 días
    expect(r.gross).toBe('63263.70');
  });
  it('cotización topada: (5101,20 del mes + 30 × 170,04 de vacaciones) × 6,50 % = 663,16', () => {
    const ss = r.deductions.find((d) => d.id === 'ssWorker')!;
    expect(ss.amount).toBe('663.16');
    expect(ss.cap?.uncapped).toBe('1129.71'); // lo que salía antes sin tope
  });
  it('cuota de solidaridad del trabajador sobre lo que pasa del tope: 7,89 + 7,60 = 15,49', () => {
    // Mes: 3648,80 € de exceso → 510,12 × 0,19 % + 2040,48 × 0,21 % + 1098,20 × 0,24 %.
    // Vacaciones: 3528,94 € de exceso → 510,12 × 0,19 % + 2040,48 × 0,21 % + 978,34 × 0,24 %.
    expect(r.deductions.find((d) => d.id === 'ssSolidarity')!.amount).toBe('15.49');
  });
  it('con 14 pagas la paga extra pendiente no amplía la base, pero el mes lleva su prorrata', () => {
    const r14 = calculate(base({ start: '2022-03-21', end: '2026-12-31', salary: '105000', salaryUnit: 'year' }));
    expect(r14.deductions.find((d) => d.id === 'ssWorker')!.amount).toBe('663.16');
  });
  it('mes incompleto: el tope es proporcional a los días (15 de 30 → 2550,60)', () => {
    const half = calculate(base({ start: '2022-03-21', end: '2026-11-15', salary: '105000', salaryUnit: 'year', advanced: { pagas: '12', vacationTaken: '30' } }));
    expect(half.deductions.find((d) => d.id === 'ssWorker')!.amount).toBe('165.79'); // 2550,60 × 6,50 %
  });
});

describe('España · otros tipos', () => {
  it('fin de contrato temporal: 12 días/año aunque no llegue al año, y tributa (DGT V1088-26)', () => {
    // 1500 × 14 = 21 000 → 57,53 €/día. 15-1-2026 → 14-7-2026 = 6 meses → 6 días → 345,21 €.
    const r = calculate(base({ type: 'temporal', start: '2026-01-15', end: '2026-07-14', salary: '1500' }));
    const s = concept(r, 'severance');
    expect(s.amount).toBe('345.21');
    expect(s.tax).toBe('taxable');
    expect(r.warnings.some((w) => w.key === 'w.es.temporalExclusions')).toBe(true);
    // El IRPF incluye la indemnización temporal; la Seguridad Social no.
    const r2 = calculate(base({ type: 'temporal', start: '2026-01-15', end: '2026-07-14', salary: '1500', advanced: { irpf: '10' } }));
    const salaryPart = r2.concepts.filter((c) => c.applies && c.category !== 'severance').reduce((a, c) => a + Number(c.amount), 0);
    expect(Number(r2.deductions.find((d) => d.id === 'irpf')!.amount)).toBeCloseTo((salaryPart + 345.21) * 0.1, 1);
  });
  it('despido objetivo: exento sin necesidad de conciliación', () => {
    expect(concept(calculate(base({ type: 'objetivo' })), 'severance').tax).toBe('exempt');
  });
  it('dimisión, disciplinario y mutuo acuerdo: sin indemnización pero con finiquito', () => {
    for (const type of ['dimision', 'disciplinario', 'mutuo']) {
      const r = calculate(base({ type }));
      const s = concept(r, 'severance');
      expect(s.applies).toBe(false);
      expect(s.amount).toBe('0.00');
      expect(s.reason).toBeDefined();
      expect(Number(r.gross)).toBeGreaterThan(0);
    }
  });
  it('despido objetivo sin preaviso: 15 días de salario', () => {
    const r = calculate(base({ type: 'objetivo', advanced: { noticeGiven: 'false' } }));
    expect(concept(r, 'noticePay').amount).toBe('1150.68'); // 15 × 76,7123
    const r2 = calculate(base({ type: 'objetivo' }));
    expect(concept(r2, 'noticePay').applies).toBe(false);
  });
  it('pagas prorrateadas: no hay concepto de pagas extra', () => {
    const r = calculate(base({ advanced: { prorrata: 'true' } }));
    expect(concept(r, 'extraPay').applies).toBe(false);
  });
  it('vacaciones ya disfrutadas: el concepto no aplica', () => {
    const r = calculate(base({ advanced: { vacationTaken: '30' } }));
    expect(concept(r, 'vacation').applies).toBe(false);
  });
});

describe('España · casos límite de fechas y parámetros', () => {
  it('fin el 29 de febrero y año exacto', () => {
    // 1-3-2023 → 29-2-2024 = 12 meses justos. 2400 × 12 = 28 800 → 33 días × 78,90 = 2603,84.
    const r = calculate(base({ start: '2023-03-01', end: '2024-02-29', salary: '2400', advanced: { pagas: '12' } }));
    expect(r.seniority).toMatchObject({ years: 1, months: 0, days: 0 });
    expect(concept(r, 'severance').amount).toBe('2603.84');
    expect(r.warnings.some((w) => w.key === 'w.paramsBefore')).toBe(true); // 2024 queda antes de la cobertura (2025-)
  });
  it('fin de mes: salario del mes completo', () => {
    const r = calculate(base({ end: '2026-10-31' }));
    expect(concept(r, 'salaryPending').amount).toBe('2000.00');
  });
  it('un solo día de trabajo', () => {
    const r = calculate(base({ start: '2026-11-08', end: '2026-11-08' }));
    expect(r.seniority).toEqual({ years: 0, months: 0, days: 1, totalDays: 1 });
    expect(concept(r, 'severance').amount).toBe('210.96'); // 33 × 1/12 = 2,75 días × 76,71
  });
  it('salario por debajo del SMI avisa sin bloquear', () => {
    const r = calculate(base({ salary: '900' }));
    expect(r.warnings.some((w) => w.key === 'w.es.belowSmi')).toBe(true);
  });
  it('fecha de fin posterior a la próxima revisión de parámetros avisa', () => {
    const r = calculate(base({ end: '2027-03-01' }));
    expect(r.warnings.some((w) => w.key === 'w.paramsReview')).toBe(true);
  });
  it('validación: fin anterior al inicio, salario vacío o cero, campo fuera de rango', () => {
    expect(validate(base({ end: '2019-02-28' })).errors.map((e) => e.key)).toContain('e.endBeforeStart');
    expect(validate(base({ salary: '' })).errors.map((e) => e.key)).toContain('e.salary');
    expect(validate(base({ salary: '0' })).errors.map((e) => e.key)).toContain('e.salary');
    expect(validate(base({ salary: '999999999' })).errors.map((e) => e.key)).toContain('e.salaryImplausible');
    expect(validate(base({ advanced: { vacationDays: '99' } })).errors.map((e) => e.key)).toContain('e.field');
    expect(validate(base()).ok).toBe(true);
  });
  it('comparador: un total por tipo, con la diferencia respecto al elegido', () => {
    const c = compareTypes(base());
    expect(c.map((x) => x.type)).toEqual(['improcedente', 'objetivo', 'temporal', 'disciplinario', 'dimision', 'mutuo']);
    expect(c[0]!.diff).toBe('0.00');
    expect(Number(c.find((x) => x.type === 'dimision')!.diff)).toBeLessThan(0);
  });
});

/* ---------- propiedades ---------- */
const arbDate = (from: number, to: number) => fc.integer({ min: from, max: to }).map((n) => new Date(n * 86400000).toISOString().slice(0, 10));
const arbInput = fc.record({
  type: fc.constantFrom('improcedente', 'objetivo', 'temporal', 'disciplinario', 'dimision', 'mutuo'),
  start: arbDate(7000, 20400), // 1989 → 2025
  len: fc.integer({ min: 0, max: 36 * 365 }),
  salary: fc.integer({ min: 1, max: 50000 }),
  unit: fc.constantFrom('month', 'year'),
  pagas: fc.constantFrom('12', '14'),
  irpf: fc.constantFrom('', '15', '30'),
}).map(({ type, start, len, salary, unit, pagas, irpf }) => {
  const end = new Date(Date.UTC(+start.slice(0, 4), +start.slice(5, 7) - 1, +start.slice(8, 10)) + len * 86400000).toISOString().slice(0, 10);
  return base({ type, start, end, salary: String(salary), salaryUnit: unit as 'month' | 'year', advanced: { pagas, irpf } });
});

describe('España · propiedades', () => {
  it('importes nunca negativos y total = suma de conceptos aplicados', () => {
    fc.assert(fc.property(arbInput, (input) => {
      const r = calculate(input);
      for (const c of [...r.concepts, ...r.deductions]) expect(Number(c.amount)).toBeGreaterThanOrEqual(0);
      const total = r.concepts.filter((c) => c.applies).reduce((a, c) => a + Math.round(Number(c.amount) * 100), 0);
      expect(Math.round(Number(r.gross) * 100)).toBe(total);
      if (r.net !== null) expect(Math.round(Number(r.net) * 100)).toBe(Math.round(Number(r.gross) * 100) - Math.round(Number(r.deducted) * 100));
    }), { numRuns: 300 });
  });
  it('la indemnización no baja si sube el salario o la antigüedad', () => {
    fc.assert(fc.property(arbInput, fc.integer({ min: 1, max: 1000 }), fc.integer({ min: 1, max: 400 }), (input, moreSalary, moreDays) => {
      const a = Number(concept(calculate(input), 'severance').amount);
      const richer = calculate({ ...input, salary: String(Number(input.salary) + moreSalary) });
      expect(Number(concept(richer, 'severance').amount)).toBeGreaterThanOrEqual(a);
      const end = new Date(Date.UTC(+input.end.slice(0, 4), +input.end.slice(5, 7) - 1, +input.end.slice(8, 10)) + moreDays * 86400000).toISOString().slice(0, 10);
      const longer = calculate({ ...input, end });
      expect(Number(concept(longer, 'severance').amount)).toBeGreaterThanOrEqual(a);
    }), { numRuns: 200 });
  });
  it('ningún tope se supera: improcedente ≤ 42 mensualidades (1260 días), objetivo ≤ 360 días', () => {
    fc.assert(fc.property(arbInput, (input) => {
      const r = calculate(input);
      const s = concept(r, 'severance');
      const pagas = input.advanced.pagas === '12' ? 12 : 14;
      const annual = input.salaryUnit === 'year' ? Number(input.salary) : Number(input.salary) * pagas;
      const daily = annual / 365;
      if (input.type === 'improcedente') expect(Number(s.amount)).toBeLessThanOrEqual(1260 * daily + 0.01);
      if (input.type === 'improcedente' && input.start >= '2012-02-12') expect(Number(s.amount)).toBeLessThanOrEqual(720 * daily + 0.01);
      if (input.type === 'objetivo') expect(Number(s.amount)).toBeLessThanOrEqual(360 * daily + 0.01);
      if (s.cap) expect(Number(s.cap.uncapped)).toBeGreaterThan(Number(s.amount));
    }), { numRuns: 300 });
  });
  it('el enlace compartido reconstruye exactamente el mismo estado y resultado', () => {
    fc.assert(fc.property(arbInput, (input) => {
      const back = decodeShare('#' + encodeShare(input));
      expect(back).not.toBeNull();
      expect(calculate(back!)).toEqual(calculate(input));
    }), { numRuns: 100 });
  });
  it('el enlace rechaza basura', () => {
    expect(decodeShare('#')).toBeNull();
    expect(decodeShare('#eyJjIjoiWFgifQ')).toBeNull(); // {"c":"XX"}
    expect(decodeShare('#%%%')).toBeNull();
  });
});

/* ---------- auditoría del 8-11-2026: casos recalculados a mano ----------
   Fuentes: ET (BOE-A-2015-11430) arts. 29, 31, 38, 49.1.c, 53.1, 56.1, DT 8.ª y DT 11.ª; LGSS (BOE-A-2015-11724) arts. 19 bis,
   147, DT 42.ª y DT 43.ª; Orden PJC/178/2025 (BOE-A-2025-3780) y PJC/297/2026 (BOE-A-2026-7296) arts. 2, 4, 16, 17, 30 y 33;
   LIRPF art. 7.e. Salario diario = anual / 365; meses incompletos = mes entero (doctrina del Tribunal Supremo).
   Se usa el módulo directamente (runWith) para no depender del registro de países. */
const run = (over: Partial<CalcInput>) => runWith(ES, base(over));
const amt = (r: ReturnType<typeof run>, id: string) => [...r.concepts, ...r.deductions].find((c) => c.id === id && c.applies)?.amount;

describe('España · auditoría 2026-11 (casos a mano)', () => {
  it('parámetros 2026 confirmados: sin pendientes y MEI del trabajador 0,15 % (DT 43.ª LGSS, art. 16 Orden PJC/297/2026)', () => {
    const r = run({});
    expect(r.params.pending).toBeUndefined();
    expect(r.warnings.some((w) => w.key === 'w.paramsPending')).toBe(false);
    expect(r.deductions.find((d) => d.id === 'ssWorker')!.formula!.vars).toMatchObject({ rate: '6.5', mei: '0.15' });
  });

  it('(iii) contrato de 2008: tramos 45/33 sin llegar al tope', () => {
    // 3000 × 14 = 42 000 €/año → 115,068493 €/día. 15-4-2008 → 11-2-2012 = 3 a 9 m 28 d → 46 meses → 45 × 46/12 = 172,5 días.
    // 12-2-2012 → 8-11-2026 = 14 a 8 m 28 d → 177 meses → 33 × 177/12 = 486,75 días. Total 659,25 < 720 → 75 858,90 €.
    // Finiquito: 3000 × 8/30 = 800 · vacaciones 30 × 312/365 = 25,64 días × 115,07 = 2950,80 · Navidad 3000 × 131/184 = 2135,87.
    // Bruto 81 745,57. SS (933,33 + 2950,80) × 6,50 % = 252,47. IRPF 25 % × 5886,67 = 1471,67. Neto 80 021,43.
    const r = run({ start: '2008-04-15', salary: '3000', advanced: { irpf: '25' } });
    expect(amt(r, 'severance')).toBe('75858.90');
    expect(concept(r, 'severance').formula?.vars).toMatchObject({ m1: 46, m2: 177, total: '659.25' });
    expect(r.gross).toBe('81745.57');
    expect(amt(r, 'ssWorker')).toBe('252.47');
    expect(amt(r, 'irpf')).toBe('1471.67');
    expect(r.net).toBe('80021.43');
  });

  it('(iii-b) contrato de 2000: el tramo antiguo no llega a 720 días, así que el total se topa en 720', () => {
    // 10-1-2000 → 11-2-2012 = 12 a 1 m 2 d → 146 meses → 547,5 días (< 720). Tramo nuevo 486,75. Total 1034,25 → 720 × 115,068493 = 82 849,32.
    const r = run({ start: '2000-01-10', salary: '3000' });
    const s = concept(r, 'severance');
    expect(s.amount).toBe('82849.32');
    expect(s.cap).toEqual({ key: 'cap.es.days', vars: { days: '720', months: 24 }, uncapped: '119009.59' });
  });

  it('(iv) objetivo con tope de 12 mensualidades y sin preaviso', () => {
    // 2500 × 14 = 35 000 → 95,890411 €/día. 1-5-2004 → 8-11-2026 = 22 a 6 m 8 d → 271 meses → 451,67 días → tope 360 → 34 520,55 €.
    // Preaviso 15 × 95,890411 = 1438,36. Finiquito 666,67 + 2459,00 + 1779,89. Bruto 40 864,47.
    // SS: el preaviso se devenga en el cese (TGSS, BNR 08/2026), así que va al mes de la baja: 777,78 + 1438,36 = 2216,14,
    // tope 8 × 170,04 = 1360,32; vacaciones 2459,00 (tope 4360,48). Base 3819,32 × 6,50 % = 248,26.
    // Solidaridad sobre 855,82: 136,03 × 0,19 % + 544,13 × 0,21 % + 175,66 × 0,24 % = 1,82. IRPF 22 % × 6343,92 = 1395,66.
    const r = run({ type: 'objetivo', start: '2004-05-01', salary: '2500', advanced: { noticeGiven: 'false', irpf: '22' } });
    expect(amt(r, 'severance')).toBe('34520.55');
    expect(concept(r, 'severance').cap?.uncapped).toBe('43310.50');
    expect(concept(r, 'severance').tax).toBe('exempt');
    expect(amt(r, 'noticePay')).toBe('1438.36');
    expect(r.gross).toBe('40864.47');
    expect(amt(r, 'ssWorker')).toBe('248.26');
    expect(amt(r, 'ssSolidarity')).toBe('1.82');
    expect(amt(r, 'irpf')).toBe('1395.66');
    expect(r.net).toBe('39218.73');
  });

  it('(v) fin de contrato temporal de 8 meses: 8 días, tributa y cotiza al 6,55 %', () => {
    // 1800 × 14 = 25 200 → 69,041096 €/día. 9-3-2026 → 8-11-2026 = 8 meses justos → 12 × 8/12 = 8 días → 552,33 €.
    // Finiquito: 480,00 + vacaciones 30 × 245/365 = 20,14 días → 1390,28 + Navidad 1800 × 131/184 = 1281,52. Bruto 3704,13.
    // SS (560,00 + 1390,28) × 6,55 % = 127,74. IRPF 15 % sobre todo, indemnización incluida (DGT V1088-26): 555,62. Neto 3020,77.
    const r = run({ type: 'temporal', start: '2026-03-09', salary: '1800', advanced: { irpf: '15' } });
    expect(amt(r, 'severance')).toBe('552.33');
    expect(r.gross).toBe('3704.13');
    expect(amt(r, 'ssWorker')).toBe('127.74');
    expect(amt(r, 'irpf')).toBe('555.62');
    expect(r.net).toBe('3020.77');
  });

  it('(v-b) contrato temporal firmado en 2014: 11 días por año (DT 8.ª ET)', () => {
    // 1-6-2014 → 31-5-2026 = 12 años → 144 meses → 11 × 144/12 = 132 días × 69,041096 = 9113,42 € (con 12 días salían 9941,92).
    const r = run({ type: 'temporal', start: '2014-06-01', end: '2026-05-31', salary: '1800' });
    expect(amt(r, 'severance')).toBe('9113.42');
    expect(concept(r, 'severance').formula?.vars).toMatchObject({ daysPerYear: 11, months: 144 });
    expect(concept(r, 'severance').law).toBe('art. 49.1.c y DT 8.ª ET');
    expect(concept(run({ type: 'temporal', start: '2011-06-01', end: '2026-05-31', salary: '1800' }), 'severance').formula?.vars.daysPerYear).toBe(8);
    expect(concept(run({ type: 'temporal', start: '2015-01-01', end: '2026-05-31', salary: '1800' }), 'severance').formula?.vars.daysPerYear).toBe(12);
  });

  it('(vi) dimisión: solo finiquito; el preaviso no dado no se descuenta (depende del convenio, art. 49.1.d ET)', () => {
    // 2200 × 14 = 30 800 → 84,383562 €/día. 586,67 + 2163,92 + 1566,30 = 4316,89. SS (684,44 + 2163,92) × 6,50 % = 185,14.
    // IRPF 16 % × 4316,89 = 690,70. Neto 3441,05.
    const r = run({ type: 'dimision', start: '2024-09-01', salary: '2200', advanced: { irpf: '16' } });
    expect(concept(r, 'severance').applies).toBe(false);
    expect(r.gross).toBe('4316.89');
    expect(amt(r, 'ssWorker')).toBe('185.14');
    expect(r.net).toBe('3441.05');
  });

  it('fin en 2025: parámetros ES-2025.1 (6,48 %, base máxima 4909,50)', () => {
    // 2500 × 14 = 35 000. 15-6-2020 → 30-9-2025 = 5 a 3 m 16 d → 64 meses → 176 días → 16 876,71 €.
    // Finiquito: 2500 (septiembre entero) + vacaciones 30 × 273/365 = 22,44 días → 2151,62 + Navidad 2500 × 92/184 = 1250. Bruto 22 778,33.
    // SS 2025: (2916,67 + 2151,62) × (4,70 + 1,55 + 0,10 + 0,13) % = 5068,29 × 6,48 % = 328,43. IRPF 18 % × 5901,62 = 1062,29. Neto 21 387,61.
    const r = run({ start: '2020-06-15', end: '2025-09-30', salary: '2500', advanced: { irpf: '18' } });
    expect(r.params.version).toBe('ES-2025.1');
    expect(amt(r, 'severance')).toBe('16876.71');
    expect(r.gross).toBe('22778.33');
    expect(amt(r, 'ssWorker')).toBe('328.43');
    expect(amt(r, 'irpf')).toBe('1062.29');
    expect(r.net).toBe('21387.61');
  });

  it('fin el 28 de febrero de 2026 (mes completo) y el 15 de febrero (mes incompleto)', () => {
    // 2400 × 12 = 28 800 → 78,904110 €/día. 1-3-2021 → 28-2-2026 = 5 años → 60 meses → 165 días → 13 019,18 €.
    // 28-2: salario 2400 × 28/28; vacaciones 30 × 59/365 = 4,85 días → 382,63. SS (2400 + 382,63) × 6,50 % = 180,87 (tope del mes entero).
    const full = run({ start: '2021-03-01', end: '2026-02-28', salary: '2400', advanced: { pagas: '12', irpf: '17' } });
    expect(amt(full, 'severance')).toBe('13019.18');
    expect(amt(full, 'salaryPending')).toBe('2400.00');
    expect(amt(full, 'ssWorker')).toBe('180.87');
    expect(full.net).toBe('15147.89');
    // 15-2: 4 a 11 m 15 d → 60 meses (el mes incompleto cuenta entero). Salario 2400 × 15/28 = 1285,71; vacaciones 3,78 días → 298,32.
    // SS (1285,71 + 298,32) × 6,50 % = 102,96. IRPF 17 % × 1584,03 = 269,29. Neto 14 230,96.
    const half = run({ start: '2021-03-01', end: '2026-02-15', salary: '2400', advanced: { pagas: '12', irpf: '17' } });
    expect(amt(half, 'severance')).toBe('13019.18');
    expect(amt(half, 'salaryPending')).toBe('1285.71');
    expect(amt(half, 'ssWorker')).toBe('102.96');
    expect(half.net).toBe('14230.96');
  });

  it('despido anterior al 12-2-2012: solo el tramo de 45 días, sin tramo de 33 negativo (DT 11.ª ET)', () => {
    // 2000 × 14 = 28 000 → 76,712329 €/día. 1-1-1990 → 31-12-2000 = 11 años → 132 meses → 45 × 132/12 = 495 días → 37 972,60 €.
    // (Antes salían m2 = −133 meses y 48 463,01 €.)
    const r = run({ start: '1990-01-01', end: '2000-12-31' });
    expect(amt(r, 'severance')).toBe('37972.60');
    expect(concept(r, 'severance').formula?.vars).toMatchObject({ m1: 132, m2: 0, days2: '0.00' });
    // 1-1-1970 → 31-12-2011 = 42 años → 504 meses → 1890 días → tope de 42 mensualidades (1260 días) → 96 657,53 €.
    const old = run({ start: '1970-01-01', end: '2011-12-31' });
    expect(amt(old, 'severance')).toBe('96657.53');
    expect(concept(old, 'severance').cap?.vars).toEqual({ days: '1260', months: 42 });
  });
});
