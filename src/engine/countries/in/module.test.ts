/* India: ejemplos verificados a mano con el Code on Social Security 2020, el IR Code 2020, la Payment of Gratuity Act 1972,
   el Industrial Disputes Act 1947 y los Income-tax Act 1961 y 2025, más pruebas de propiedades.
   Convenciones: salario del usuario = básico + DA al mes; "wages" del Código = básico + DA + lo que los demás complementos
   superen del 50 % de la remuneración total; gratuity y retrenchment = salario / 26 × 15 × años (más de seis meses = un
   año más); preaviso = bruto mensual / 30 × días; vacaciones = (básico + DA) / 30 × días; EPF 12 % hasta el tope
   (15 000 ₹; 25 000 ₹ desde el 17-9-2026). Antigüedad en años, meses y días de calendario contando el día de fin. */
import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { compareWith, runWith, validateWith } from '../../run';
import { centsOfApplied, flatKeys, missingI18n } from '../../testkit';
import type { CalcInput, Result } from '../../types';
import { IN, codeWages, countedYears, daysIntoCurrentYear } from './module';
import { IN_I18N } from '@/i18n/countries/in';

const base = (over: Partial<CalcInput> = {}): CalcInput => ({
  country: 'IN', type: 'retrenchment', start: '2016-03-01', end: '2026-11-08', salary: '50000', salaryUnit: 'month', advanced: {}, ...over,
});
const run = (over: Partial<CalcInput> = {}) => runWith(IN, base(over));
const concept = (r: Result, id: string) => r.concepts.find((c) => c.id === id)!;
const deduction = (r: Result, id: string) => r.deductions.find((c) => c.id === id);
const hasWarning = (r: Result, key: string) => r.warnings.some((w) => w.key === key);

describe('India · contraste con el ejemplo oficial del Ministerio de Trabajo (regla del 50 %)', () => {
  // FAQs on Labour Codes, P. 7 (https://www.labour.gov.in/static/uploads/2026/01/9fb60321f0028fc2fe08d3b3d8626dd7.pdf):
  // remuneración total 76 000 ₹; básico + DA 20 000; complementos 40 000; otros componentes 16 000. El 50 % del total es
  // 38 000; los complementos lo superan en 2000, que se suman: "Statutory calculations shall be made on revised wages: ₹22,000".
  it('reproduce los 22 000 ₹ del ejemplo del Ministerio', () => {
    const r = codeWages('20000', '40000', '76000');
    expect(r.excess.toFixed(2)).toBe('2000.00');
    expect(r.wages.toFixed(2)).toBe('22000.00');
  });
  it('sin otros componentes: 20 000 + (40 000 − 50 % de 60 000) = 30 000', () => {
    expect(codeWages('20000', '40000').wages.toFixed(2)).toBe('30000.00');
    expect(codeWages('50000', '30000').wages.toFixed(2)).toBe('50000.00'); // complementos por debajo del 50 %: no se suma nada
  });
  it('años que cuentan: más de seis meses suman un año; seis meses justos no', () => {
    expect(countedYears('2016-03-01', '2026-11-08')).toBe(11); // 10 a 8 m 8 d
    expect(countedYears('2006-01-01', '2026-06-30')).toBe(20); // 20 a 6 m 0 d
    expect(countedYears('2006-01-01', '2026-07-01')).toBe(21); // 20 a 6 m 1 d
    expect(countedYears('2022-04-01', '2026-10-31')).toBe(5); // 4 a 7 m: redondea el importe, no el requisito
  });
});

describe('India · retrenchment con los Códigos (art. 70 y 83 IR Code, art. 53 CoSS)', () => {
  // Básico + DA 50 000, complementos 30 000 (bruto 80 000). 1-3-2016 → 8-11-2026 = 10 a 8 m 8 d → 11 años.
  // Wages del Código: 30 000 < 50 % de 80 000 → 50 000. Preaviso no cumplido (30 días), 20 días de vacaciones.
  const r = run({ advanced: { inAllowances: '30000', inNoticeServed: 'false', inLeaveDays: '20', inTds: '20' } });
  it('antigüedad, reglas y parámetros', () => {
    // 1-3-2016 → 1-3-2026 = 3650 + 2 bisiestos (2020, 2024) = 3652 días; + 252 hasta el 8-11 + el día de fin = 3905.
    expect(r.seniority).toEqual({ years: 10, months: 8, days: 8, totalDays: 3905 });
    expect(r.rules.id).toBe('IN-CODES');
    expect(r.params.version).toBe('IN-2026.2');
  });
  it('salario de 8 días: 80 000 × 8 / 30 = 21 333,33; preaviso 80 000 / 30 × 30 = 80 000', () => {
    expect(concept(r, 'in.salaryPending').amount).toBe('21333.33');
    expect(concept(r, 'in.noticePay').amount).toBe('80000.00');
    expect(concept(r, 'in.noticePay').law).toBe('s. 70(a) IR Code 2020');
  });
  it('vacaciones 50 000 / 30 × 20 = 33 333,33, exentas', () => {
    const l = concept(r, 'in.leave');
    expect(l.amount).toBe('33333.33');
    expect(l.tax).toBe('exempt');
  });
  it('gratuity y retrenchment: 50 000 / 26 × 15 × 11 = 317 307,69 cada una; fondo: 50 000 / 26 × 15 = 28 846,15', () => {
    expect(concept(r, 'in.gratuity').amount).toBe('317307.69');
    expect(concept(r, 'in.gratuity').tax).toBe('exempt');
    expect(concept(r, 'in.retrenchment').amount).toBe('317307.69');
    expect(concept(r, 'in.retrenchment').tax).toBe('exempt'); // < 5 lakh
    expect(concept(r, 'in.reskilling').amount).toBe('28846.15');
    expect(concept(r, 'in.reskilling').tax).toBe('conditional');
  });
  it('bruto 798 128,19; EPF 12 % de 13 333,33; TDS 20 % de 101 333,33; neto 776 261,52', () => {
    expect(r.gross).toBe('798128.19');
    expect(deduction(r, 'in.epf')!.amount).toBe('1600.00');
    expect(deduction(r, 'in.epf')!.cap).toBeUndefined();
    expect(deduction(r, 'in.tds')!.amount).toBe('20266.67');
    expect(r.net).toBe('776261.52');
  });
  it('avisos: permiso para 300+ trabajadores, divisor 26, fondo de recualificación, Códigos aplicados', () => {
    for (const k of ['w.in.retrenchPermission', 'w.in.dayRate', 'w.in.reskillingFund', 'w.in.codesApplied']) expect(hasWarning(r, k), k).toBe(true);
    expect(r.warnings.find((w) => w.key === 'w.in.retrenchPermission')!.vars).toEqual({ threshold: '300' });
  });
});

describe('India · retrenchment: regla del 50 % y topes fiscales', () => {
  // Básico + DA 40 000, complementos 60 000 (bruto 100 000). 1-1-2006 → 30-6-2026 = 20 a 6 m 0 d → 20 años (seis meses justos no suman).
  // Wages: 40 000 + (60 000 − 50 000) = 50 000. Gratuity = retrenchment = 50 000 / 26 × 15 × 20 = 576 923,08.
  const r = run({ start: '2006-01-01', end: '2026-06-30', salary: '40000', advanced: { inAllowances: '60000' } });
  it('wages del Código con aviso del 50 %', () => {
    expect(r.warnings.find((w) => w.key === 'w.in.wages50')!.vars).toEqual({ excess: '10000.00', wages: '50000.00', share: '50' });
    expect(r.params.version).toBe('IN-2026.1');
  });
  it('gratuity 576 923,08: exenta solo la fórmula con básico + DA (40 000 / 26 × 15 × 20 = 461 538,46)', () => {
    const g = concept(r, 'in.gratuity');
    expect(g.amount).toBe('576923.08');
    expect(g.tax).toBe('partial');
    expect(g.taxNote).toEqual({ key: 'tax.in.gratuityPartial', vars: { exempt: '461538.46', taxable: '115384.62', cap: '2000000', sec: 's. 19(1) Table item 5 Income-tax Act 2025' } });
    expect(hasWarning(r, 'w.in.gratuityTaxMismatch')).toBe(true);
  });
  it('retrenchment 576 923,08: exenta hasta 5 lakh, tributan 76 923,08', () => {
    const c = concept(r, 'in.retrenchment');
    expect(c.amount).toBe('576923.08');
    expect(c.tax).toBe('partial');
    expect(c.taxNote?.vars).toMatchObject({ cap: '500000', taxable: '76923.08' });
  });
  it('preaviso cumplido (por defecto); bruto 100 000 + 576 923,08 × 2 + 28 846,15 = 1 282 692,31', () => {
    expect(concept(r, 'in.noticePay').applies).toBe(false);
    expect(concept(r, 'in.noticePay').reason?.key).toBe('r.in.noticeServed');
    expect(concept(r, 'in.salaryPending').amount).toBe('100000.00');
    expect(r.gross).toBe('1282692.31');
  });
  it('EPF con tope de 15 000 ₹ (antes del 17-9-2026): 1800; sin tope serían 6000', () => {
    const epf = deduction(r, 'in.epf')!;
    expect(epf.amount).toBe('1800.00');
    expect(epf.cap?.uncapped).toBe('6000.00');
    expect(r.net).toBeNull();
    expect(r.netNote?.key).toBe('net.in.needTds');
  });
});

describe('India · retrenchment antes de los Códigos (art. 25F ID Act)', () => {
  // Básico + DA 30 000, complementos 20 000. 15-7-2018 → 31-10-2025 = 7 a 3 m 17 d → 7 años.
  // ID Act: el average pay incluye los complementos (art. 2(rr)) → 50 000 / 26 × 15 × 7 = 201 923,08.
  // PGA: gratuity con básico + DA → 30 000 / 26 × 15 × 7 = 121 153,85. Preaviso 50 000.
  const r = run({ start: '2018-07-15', end: '2025-10-31', salary: '30000', advanced: { inAllowances: '20000', inNoticeServed: 'false' } });
  it('reglas y parámetros anteriores', () => {
    expect(r.rules.id).toBe('IN-PRE-CODES');
    expect(r.params.version).toBe('IN-2023.1');
    expect(r.seniority).toMatchObject({ years: 7, months: 3, days: 17 });
  });
  it('importes', () => {
    expect(concept(r, 'in.salaryPending').amount).toBe('50000.00');
    expect(concept(r, 'in.noticePay').amount).toBe('50000.00');
    expect(concept(r, 'in.noticePay').law).toBe('s. 25F(a) ID Act 1947');
    expect(concept(r, 'in.gratuity').amount).toBe('121153.85');
    expect(concept(r, 'in.gratuity').law).toBe('s. 4 Payment of Gratuity Act 1972');
    expect(concept(r, 'in.retrenchment').amount).toBe('201923.08');
    expect(concept(r, 'in.retrenchment').taxNote?.vars).toMatchObject({ sec: 's. 10(10B) Income-tax Act 1961' });
    expect(r.gross).toBe('423076.93');
  });
  it('no hay fondo de recualificación ni aviso del 50 %; EPF sobre básico + DA con tope 15 000', () => {
    expect(concept(r, 'in.reskilling').applies).toBe(false);
    expect(concept(r, 'in.reskilling').reason?.key).toBe('r.in.reskillPreCodes');
    expect(hasWarning(r, 'w.in.wages50')).toBe(false);
    expect(deduction(r, 'in.epf')!.amount).toBe('1800.00');
    expect(r.warnings.find((w) => w.key === 'w.in.retrenchPermission')!.vars).toEqual({ threshold: '100' });
  });
});

describe('India · retrenchment: casos límite', () => {
  it('directivo (no «worker»): sin indemnización legal; preaviso del contrato (90 días)', () => {
    // 200 000 al mes. 1-1-2020 → 8-11-2026 = 6 a 10 m 8 d → 7 años. Gratuity 200 000 / 26 × 15 × 7 = 807 692,31.
    const r = run({ start: '2020-01-01', salary: '200000', advanced: { inWorker: 'false', inNoticeDays: '90', inNoticeServed: 'false' } });
    expect(concept(r, 'in.retrenchment').applies).toBe(false);
    expect(concept(r, 'in.retrenchment').reason).toEqual({ key: 'r.in.notWorker', vars: { wage: '18000' } });
    expect(concept(r, 'in.reskilling').applies).toBe(false);
    expect(concept(r, 'in.noticePay').amount).toBe('600000.00'); // 200 000 / 30 × 90
    expect(concept(r, 'in.noticePay').law).toBe('Contract of employment');
    expect(concept(r, 'in.gratuity').amount).toBe('807692.31');
  });
  it('menos de un año: sin indemnización ni gratuity; aviso de los 240 días; el fondo sí', () => {
    // 10-1-2026 → 8-11-2026 = 0 a 9 m 30 d, 303 días. Fondo: 50 000 / 26 × 15 = 28 846,15.
    const r = run({ start: '2026-01-10' });
    expect(r.seniority).toEqual({ years: 0, months: 9, days: 30, totalDays: 303 });
    expect(concept(r, 'in.retrenchment').reason?.key).toBe('r.in.retrenchMinYear');
    expect(hasWarning(r, 'w.in.retrench240')).toBe(true);
    expect(concept(r, 'in.gratuity').applies).toBe(false);
    expect(concept(r, 'in.reskilling').amount).toBe('28846.15');
  });
  it('worker con preaviso de contrato de 15 días: la ley exige un mes', () => {
    const r = run({ advanced: { inNoticeDays: '15', inNoticeServed: 'false' } });
    expect(concept(r, 'in.noticePay').amount).toBe('50000.00'); // 30 días
    expect(hasWarning(r, 'w.in.noticeStatutory')).toBe(true);
  });
  it('directivo sin días de preaviso pactados', () => {
    const r = run({ advanced: { inWorker: 'false', inNoticeDays: '0', inNoticeServed: 'false' } });
    expect(concept(r, 'in.noticePay').reason?.key).toBe('r.in.noNoticeAgreed');
  });
});

describe('India · gratuity: umbral de 5 años (art. 53(1) CoSS, art. 4(1) PGA)', () => {
  it('4 años y 7 meses: no hay gratuity (el redondeo de seis meses no cuenta para el requisito)', () => {
    // 1-4-2022 → 31-10-2026 = 4 a 7 m 0 d; 214 días en el quinto año (< 240): ni siquiera el criterio de Madras.
    const r = run({ type: 'resignation', start: '2022-04-01', end: '2026-10-31', salary: '60000' });
    const g = concept(r, 'in.gratuity');
    expect(g.applies).toBe(false);
    expect(g.reason).toEqual({ key: 'r.in.gratuityMinYears', vars: { min: 5, years: 4, months: 7, days: 0 } });
    expect(daysIntoCurrentYear('2022-04-01', '2026-10-31')).toBe(214);
    expect(hasWarning(r, 'w.in.fifthYear240')).toBe(false);
  });
  it('5 años justos: 60 000 / 26 × 15 × 5 = 173 076,92', () => {
    const r = run({ type: 'resignation', start: '2021-11-09', end: '2026-11-08', salary: '60000' });
    expect(r.seniority).toMatchObject({ years: 5, months: 0, days: 0 });
    expect(concept(r, 'in.gratuity').amount).toBe('173076.92');
  });
  it('un día menos (4 a 11 m 30 d): sin gratuity, con aviso de los 240 días', () => {
    const r = run({ type: 'resignation', start: '2021-11-09', end: '2026-11-07', salary: '60000' });
    expect(concept(r, 'in.gratuity').applies).toBe(false);
    expect(r.warnings.find((w) => w.key === 'w.in.fifthYear240')!.vars).toEqual({ days: 364 });
  });
  it('criterio del Madras High Court (4 años + 240 días) como opción', () => {
    // 1-1-2022 → 30-9-2026 = 4 a 9 m, 273 días en el quinto año. Con la opción: 30 000 / 26 × 15 × 5 = 86 538,46.
    const off = run({ type: 'retirement', start: '2022-01-01', end: '2026-09-30', salary: '30000' });
    expect(concept(off, 'in.gratuity').applies).toBe(false);
    expect(IN.fields.find((f) => f.id === 'inFifthYear240')!.showIf!(base({ start: '2022-01-01', end: '2026-09-30' }))).toBe(true);
    const on = run({ type: 'retirement', start: '2022-01-01', end: '2026-09-30', salary: '30000', advanced: { inFifthYear240: 'true' } });
    expect(concept(on, 'in.gratuity').amount).toBe('86538.46');
    expect(hasWarning(on, 'w.in.fifthYear240Applied')).toBe(true);
  });
});

describe('India · fin de contrato de duración determinada (art. 53 CoSS, art. 2(o) IR Code, regla 33 SS Rules 2026)', () => {
  it('1 año justo con los Códigos: 40 000 / 26 × 15 = 23 076,92', () => {
    const r = run({ type: 'fixedTerm', start: '2025-11-01', end: '2026-10-31', salary: '40000' });
    expect(r.seniority).toMatchObject({ years: 1, months: 0, days: 0 });
    const g = concept(r, 'in.gratuity');
    expect(g.amount).toBe('23076.92');
    expect(g.law).toBe('s. 53 CoSS 2020, s. 2(o) IR Code 2020, r. 33 SS (Central) Rules 2026');
    expect(concept(r, 'in.retrenchment').reason?.key).toBe('r.in.noRetrenchFixedTerm');
    expect(concept(r, 'in.noticePay').reason?.key).toBe('r.in.noNoticeFixedTerm');
  });
  it('1 año y 7 meses: cuentan 2 años → 46 153,85', () => {
    const r = run({ type: 'fixedTerm', start: '2025-03-01', end: '2026-09-30', salary: '40000' });
    expect(concept(r, 'in.gratuity').amount).toBe('46153.85');
  });
  it('11 meses: sin gratuity', () => {
    const r = run({ type: 'fixedTerm', start: '2025-12-01', end: '2026-10-31', salary: '40000' });
    expect(concept(r, 'in.gratuity').reason).toEqual({ key: 'r.in.gratuityFteMin', vars: { min: 1, years: 0, months: 11, days: 0 } });
  });
  it('antes del 21-11-2025 hacían falta 5 años también para el contrato temporal', () => {
    const r = run({ type: 'fixedTerm', start: '2023-06-01', end: '2025-05-31', salary: '40000' });
    expect(concept(r, 'in.gratuity').applies).toBe(false);
    expect(concept(r, 'in.gratuity').reason?.vars).toMatchObject({ min: 5 });
    expect(hasWarning(r, 'w.in.ftePreCodes')).toBe(true);
  });
});

describe('India · jubilación y tope de 20 lakh', () => {
  it('tope alcanzado: 150 000 / 26 × 15 × 36 = 3 115 384,62 → 20 lakh, exentos (ITA 1961)', () => {
    const r = run({ type: 'retirement', start: '1990-04-01', end: '2026-03-31', salary: '150000' });
    const g = concept(r, 'in.gratuity');
    expect(g.amount).toBe('2000000.00');
    expect(g.cap).toEqual({ key: 'cap.in.gratuity', vars: { cap: '2000000' }, uncapped: '3115384.62' });
    expect(g.tax).toBe('exempt');
    expect(g.taxNote?.vars).toMatchObject({ sec: 's. 10(10)(ii) Income-tax Act 1961' });
    expect(r.params.version).toBe('IN-2025.2');
  });
  it('antes de los Códigos, 30 años, 300 días de vacaciones exentos', () => {
    // 1-6-1995 → 31-5-2025 = 30 años. Básico + DA 80 000, complementos 40 000.
    // Gratuity 80 000 / 26 × 15 × 30 = 1 384 615,38. Vacaciones 300 × 80 000 / 30 = 800 000 = 10 meses → exentas. Mayo: 120 000.
    const r = run({ type: 'retirement', start: '1995-06-01', end: '2025-05-31', salary: '80000', advanced: { inAllowances: '40000', inLeaveDays: '300' } });
    expect(concept(r, 'in.gratuity').amount).toBe('1384615.38');
    expect(concept(r, 'in.leave').amount).toBe('800000.00');
    expect(concept(r, 'in.leave').tax).toBe('exempt');
    expect(concept(r, 'in.salaryPending').amount).toBe('120000.00');
    expect(r.gross).toBe('2304615.38');
    expect(concept(r, 'in.noticePay').reason?.key).toBe('r.in.noNoticeRetirement');
  });
  it('330 días de vacaciones: exentos 10 meses (800 000), tributan 80 000', () => {
    const r = run({ type: 'retirement', start: '1995-06-01', end: '2025-05-31', salary: '80000', advanced: { inLeaveDays: '330' } });
    const l = concept(r, 'in.leave');
    expect(l.amount).toBe('880000.00');
    expect(l.tax).toBe('partial');
    expect(l.taxNote?.vars).toMatchObject({ exempt: '800000.00', taxable: '80000.00', sec: 's. 10(10AA)(ii) Income-tax Act 1961' });
  });
  it('fin el 21-11-2025 frente al 19-11-2025: el Código suma los complementos que pasan del 50 %', () => {
    // 20-11-2000. Básico + DA 40 000, complementos 60 000. Antes: 40 000 / 26 × 15 × 25 = 576 923,08.
    // Después: wages 50 000 → 721 153,85; exentos 576 923,08 (fórmula PGA), tributan 144 230,77.
    const before = run({ type: 'retirement', start: '2000-11-20', end: '2025-11-19', salary: '40000', advanced: { inAllowances: '60000' } });
    const after = run({ type: 'retirement', start: '2000-11-20', end: '2025-11-21', salary: '40000', advanced: { inAllowances: '60000' } });
    expect(before.rules.id).toBe('IN-PRE-CODES');
    expect(after.rules.id).toBe('IN-CODES');
    expect(concept(before, 'in.gratuity').amount).toBe('576923.08');
    expect(concept(before, 'in.gratuity').tax).toBe('exempt');
    expect(concept(after, 'in.gratuity').amount).toBe('721153.85');
    expect(concept(after, 'in.gratuity').taxNote?.vars).toMatchObject({ exempt: '576923.08', taxable: '144230.77' });
  });
  it('inicio un 29 de febrero y fin de febrero: 6 años justos → 26 000 / 26 × 15 × 6 = 90 000', () => {
    const r = run({ type: 'retirement', start: '2020-02-29', end: '2026-02-28', salary: '26000' });
    expect(r.seniority).toMatchObject({ years: 6, months: 0, days: 0 });
    expect(concept(r, 'in.gratuity').amount).toBe('90000.00');
    expect(concept(r, 'in.salaryPending').amount).toBe('26000.00'); // 28 de 28 días
  });
});

describe('India · dimisión (art. 53(1)(b) CoSS)', () => {
  // 1-2-2019 → 8-11-2026 = 7 a 9 m 8 d → 8 años. Básico + DA 45 000, complementos 15 000 (por debajo del 50 %).
  // Gratuity 45 000 / 26 × 15 × 8 = 207 692,31. Salario 60 000 × 8 / 30 = 16 000. Preaviso no cumplido: 60 000 / 30 × 60 = 120 000.
  const r = run({ type: 'resignation', start: '2019-02-01', salary: '45000', advanced: { inAllowances: '15000', inNoticeDays: '60', inNoticeServed: 'false', inTds: '10' } });
  it('gratuity y salario; sin indemnización ni preaviso a favor', () => {
    expect(concept(r, 'in.gratuity').amount).toBe('207692.31');
    expect(concept(r, 'in.salaryPending').amount).toBe('16000.00');
    expect(concept(r, 'in.retrenchment').reason?.key).toBe('r.in.noRetrenchResignation');
    expect(concept(r, 'in.noticePay').reason?.key).toBe('r.in.noticeResignation');
    expect(r.gross).toBe('223692.31');
  });
  it('descuento del preaviso, EPF y TDS: neto 100 652,31', () => {
    expect(deduction(r, 'in.noticeRecovery')!.amount).toBe('120000.00');
    expect(deduction(r, 'in.epf')!.amount).toBe('1440.00'); // 12 % de 45 000 × 8 / 30
    expect(deduction(r, 'in.tds')!.amount).toBe('1600.00'); // 10 % de 16 000
    expect(r.deducted).toBe('123040.00');
    expect(r.net).toBe('100652.31');
    expect(hasWarning(r, 'w.in.mutualSeparation')).toBe(true);
    expect(hasWarning(r, 'w.in.noticeRecovery')).toBe(true);
  });
});

describe('India · despido por falta grave (art. 53(6) CoSS)', () => {
  // 1-1-2015 → 31-8-2026 = 11 a 8 m → 12 años. 35 000 / 26 × 15 × 12 = 242 307,69.
  const over = { type: 'misconduct', start: '2015-01-01', end: '2026-08-31', salary: '35000' };
  it('por defecto la gratuity no se pierde, con aviso', () => {
    const r = run(over);
    expect(concept(r, 'in.gratuity').amount).toBe('242307.69');
    expect(concept(r, 'in.salaryPending').amount).toBe('35000.00');
    expect(concept(r, 'in.noticePay').reason?.key).toBe('r.in.noNoticeMisconduct');
    expect(concept(r, 'in.retrenchment').reason?.key).toBe('r.in.noRetrenchMisconduct');
    expect(hasWarning(r, 'w.in.forfeiture')).toBe(true);
  });
  it('pérdida parcial por daños de 50 000: quedan 192 307,69', () => {
    const r = run({ ...over, advanced: { inForfeiture: 'partial', inForfeitAmount: '50000' } });
    expect(concept(r, 'in.gratuity').amount).toBe('192307.69');
    expect(concept(r, 'in.gratuity').formula?.key).toBe('f.in.gratuityForfeit');
  });
  it('pérdida total: la gratuity no aplica', () => {
    const r = run({ ...over, advanced: { inForfeiture: 'full' } });
    expect(concept(r, 'in.gratuity').applies).toBe(false);
    expect(concept(r, 'in.gratuity').reason).toEqual({ key: 'r.in.gratuityForfeited', vars: { gratuity: '242307.69' } });
    expect(r.gross).toBe('35000.00');
  });
});

describe('India · otros casos', () => {
  it('vacaciones sin un año completo: tributan enteras', () => {
    const r = run({ type: 'resignation', start: '2026-02-01', advanced: { inLeaveDays: '10' } });
    const l = concept(r, 'in.leave');
    expect(l.amount).toBe('16666.67'); // 50 000 / 30 × 10
    expect(l.tax).toBe('taxable');
    expect(l.taxNote?.key).toBe('tax.in.leaveTaxable');
  });
  it('divisor de vacaciones 26: 50 000 / 26 × 13 = 25 000', () => {
    const r = run({ advanced: { inLeaveDays: '13', inLeaveDivisor: '26' } });
    expect(concept(r, 'in.leave').amount).toBe('25000.00');
  });
  it('EPF sobre todo el salario o sin EPF', () => {
    const full = run({ start: '2006-01-01', end: '2026-06-30', salary: '40000', advanced: { inAllowances: '60000', inEpf: 'full' } });
    expect(deduction(full, 'in.epf')!.amount).toBe('6000.00');
    const none = run({ advanced: { inEpf: 'none' } });
    expect(deduction(none, 'in.epf')).toBeUndefined();
  });
  it('salario anual: se divide entre 12', () => {
    const r = run({ salary: '600000', salaryUnit: 'year' });
    expect(concept(r, 'in.gratuity').amount).toBe(concept(run(), 'in.gratuity').amount);
  });
  it('fecha anterior a la cobertura de parámetros: avisa y usa IN-2023.1 con las reglas antiguas', () => {
    const r = run({ start: '2010-01-01', end: '2022-12-31' });
    expect(hasWarning(r, 'w.paramsBefore')).toBe(true);
    expect(r.rules.id).toBe('IN-PRE-CODES');
  });
  it('validación de campos', () => {
    expect(validateWith(IN, base({ advanced: { inTds: '60' } })).errors.map((e) => e.key)).toContain('e.field');
    expect(validateWith(IN, base({ advanced: { inLeaveDivisor: '31' } })).errors.map((e) => e.key)).toContain('e.field');
    expect(validateWith(IN, base({ salary: '20000000' })).errors.map((e) => e.key)).toContain('e.salaryImplausible');
    expect(validateWith(IN, base()).ok).toBe(true);
  });
  it('comparador: un total por tipo; el retrenchment paga más que la dimisión', () => {
    const c = compareWith(IN, base());
    expect(c.map((x) => x.type)).toEqual(['retrenchment', 'retirement', 'fixedTerm', 'resignation', 'misconduct']);
    expect(c[0]!.diff).toBe('0.00');
    expect(Number(c.find((x) => x.type === 'resignation')!.diff)).toBeLessThan(0);
  });
  it('los campos condicionales no fallan con fechas a medio escribir', () => {
    for (const f of IN.fields) if (f.showIf) expect(() => f.showIf!(base({ start: '2026-1', end: '' }))).not.toThrow();
  });
});

describe('India · auditoría de 8-11-2026: casos recalculados a mano', () => {
  // Textos contrastados: art. 53-54 CoSS 2020; art. 2(d), 2(o), 2(zh), 2(zq), 70 y 83 IR Code 2020; art. 2(y) Code on Wages;
  // regla 33(1)(a) SS (Central) Rules 2026; art. 4 PGA 1972; art. 25F ID Act 1947; art. 19(1) tabla ITA 2025.
  it('dimisión a 4 a 7 m (Códigos): sin gratuity; 20 días de vacaciones exentos', () => {
    // 1-4-2022 → 31-10-2026 = 4 a 7 m 0 d. Art. 53(1) CoSS: 5 años de servicio continuo; la fracción de más de seis meses
    // solo cuenta para el importe (art. 53(2)). 214 días en el quinto año (< 240): no hay opción de Madras.
    // Salario de octubre: 60 000 × 31 / 31 = 60 000. Vacaciones: 60 000 / 30 × 20 = 40 000; exentas: mín(40 000; 30 × 4 = 120 días
    // → 40 000; 10 × 60 000; 25 lakh). Bruto 100 000.
    const r = run({ type: 'resignation', start: '2022-04-01', end: '2026-10-31', salary: '60000', advanced: { inLeaveDays: '20' } });
    expect(r.seniority).toMatchObject({ years: 4, months: 7, days: 0 });
    expect(concept(r, 'in.gratuity').applies).toBe(false);
    expect(concept(r, 'in.leave').amount).toBe('40000.00');
    expect(concept(r, 'in.leave').tax).toBe('exempt');
    expect(r.gross).toBe('100000.00');
    expect(IN.fields.find((f) => f.id === 'inFifthYear240')!.showIf!(base({ type: 'resignation', start: '2022-04-01', end: '2026-10-31' }))).toBe(false);
  });
  it('dimisión a 4 a 5 m sin cumplir 30 días de preaviso: sin gratuity; descuento de 80 000', () => {
    // 1-6-2022 → 31-10-2026 = 4 a 5 m 0 d. Bruto mensual 60 000 + 20 000 = 80 000. Salario de octubre 80 000.
    // Descuento del preaviso (contrato): 80 000 / 30 × 30 = 80 000.
    const r = run({ type: 'resignation', start: '2022-06-01', end: '2026-10-31', salary: '60000', advanced: { inAllowances: '20000', inNoticeDays: '30', inNoticeServed: 'false' } });
    expect(r.seniority).toMatchObject({ years: 4, months: 5, days: 0 });
    expect(concept(r, 'in.gratuity').applies).toBe(false);
    expect(hasWarning(r, 'w.in.fifthYear240')).toBe(false);
    expect(r.gross).toBe('80000.00');
    expect(deduction(r, 'in.noticeRecovery')!.amount).toBe('80000.00');
  });
  it('retrenchment a 10 a 8 m con complementos por encima del 50 %', () => {
    // 15-1-2016 → 30-9-2026 = 10 a 8 m 16 d → 11 años (art. 70(b) IR Code y 53(2) CoSS). Básico + DA 40 000, complementos 50 000:
    // 50 % de 90 000 = 45 000; exceso 5000 → wages 45 000. Gratuity = retrenchment = 45 000 / 26 × 15 × 11 = 285 576,92.
    // Exención de la gratuity con básico + DA: 40 000 / 26 × 15 × 11 = 253 846,15; tributan 31 730,77. Retrenchment < 5 lakh: exenta.
    // Preaviso no cumplido 90 000 / 30 × 30 = 90 000; fondo 45 000 / 26 × 15 = 25 961,54; septiembre 90 000;
    // vacaciones 40 000 / 30 × 30 = 40 000. Bruto 90 000 + 90 000 + 40 000 + 285 576,92 × 2 + 25 961,54 = 817 115,38.
    const r = run({ start: '2016-01-15', end: '2026-09-30', salary: '40000', advanced: { inAllowances: '50000', inNoticeServed: 'false', inLeaveDays: '30' } });
    expect(r.seniority).toMatchObject({ years: 10, months: 8, days: 16 });
    expect(concept(r, 'in.gratuity').amount).toBe('285576.92');
    expect(concept(r, 'in.gratuity').taxNote?.vars).toMatchObject({ exempt: '253846.15', taxable: '31730.77' });
    expect(concept(r, 'in.retrenchment').amount).toBe('285576.92');
    expect(concept(r, 'in.retrenchment').tax).toBe('exempt');
    expect(concept(r, 'in.noticePay').amount).toBe('90000.00');
    expect(concept(r, 'in.reskilling').amount).toBe('25961.54');
    expect(r.gross).toBe('817115.38');
  });
  it('tope de 20 lakh con la regla del 50 %: exentos 1 730 769,23', () => {
    // 1-7-1996 → 30-6-2026 = 30 años. Básico + DA 100 000, complementos 150 000: wages 100 000 + (150 000 − 125 000) = 125 000.
    // 125 000 / 26 × 15 × 30 = 2 163 461,54 → 20 lakh. Exención (fórmula PGA con básico + DA): 100 000 / 26 × 15 × 30 = 1 730 769,23.
    const r = run({ type: 'retirement', start: '1996-07-01', end: '2026-06-30', salary: '100000', advanced: { inAllowances: '150000' } });
    const g = concept(r, 'in.gratuity');
    expect(g.amount).toBe('2000000.00');
    expect(g.cap?.uncapped).toBe('2163461.54');
    expect(g.taxNote?.vars).toMatchObject({ exempt: '1730769.23', taxable: '269230.77', sec: 's. 19(1) Table item 5 Income-tax Act 2025' });
    expect(r.gross).toBe('2250000.00');
  });
  it('contrato de duración determinada de 1 a 3 m: un año (los 3 meses no redondean)', () => {
    // 1-8-2025 → 31-10-2026 = 1 a 3 m 0 d. Art. 2(o)(c) IR Code; regla 33(1)(a), 2.º proviso, SS (Central) Rules 2026: un año más
    // solo si la fracción pasa de seis meses. 40 000 / 26 × 15 × 1 = 23 076,92. El servicio anterior al 21-11-2025 cuenta (art. 54(A) CoSS).
    const r = run({ type: 'fixedTerm', start: '2025-08-01', end: '2026-10-31', salary: '40000' });
    expect(r.seniority).toMatchObject({ years: 1, months: 3, days: 0 });
    expect(concept(r, 'in.gratuity').amount).toBe('23076.92');
    expect(r.gross).toBe('63076.92');
    expect(hasWarning(r, 'w.in.codesApplied')).toBe(true);
  });
  it('retrenchment el 20-11-2025 (ID Act y PGA) frente al 21-11-2025 (IR Code y CoSS)', () => {
    // 1-1-2018. Básico + DA 30 000, complementos 40 000 (bruto 70 000). Preaviso cumplido.
    // 20-11-2025: 7 a 10 m 20 d → 8 años. Gratuity PGA 30 000 / 26 × 15 × 8 = 138 461,54. Retrenchment con average pay del ID Act
    // (todos los complementos, art. 2(rr)): 70 000 / 26 × 15 × 8 = 323 076,92. Noviembre 70 000 × 20 / 30 = 46 666,67. Bruto 508 205,13.
    // 21-11-2025: 7 a 10 m 21 d → 8 años. Wages 30 000 + (40 000 − 35 000) = 35 000 → gratuity = retrenchment = 161 538,46;
    // fondo 35 000 / 26 × 15 = 20 192,31; noviembre 70 000 × 21 / 30 = 49 000. Bruto 392 269,23.
    const pre = run({ start: '2018-01-01', end: '2025-11-20', salary: '30000', advanced: { inAllowances: '40000' } });
    const post = run({ start: '2018-01-01', end: '2025-11-21', salary: '30000', advanced: { inAllowances: '40000' } });
    expect([pre.rules.id, post.rules.id]).toEqual(['IN-PRE-CODES', 'IN-CODES']);
    expect([pre.params.version, post.params.version]).toEqual(['IN-2023.1', 'IN-2025.2']);
    expect(concept(pre, 'in.gratuity').amount).toBe('138461.54');
    expect(concept(pre, 'in.retrenchment').amount).toBe('323076.92');
    expect(concept(pre, 'in.reskilling').applies).toBe(false);
    expect(pre.gross).toBe('508205.13');
    expect(concept(post, 'in.gratuity').amount).toBe('161538.46');
    expect(concept(post, 'in.retrenchment').amount).toBe('161538.46');
    expect(concept(post, 'in.reskilling').amount).toBe('20192.31');
    expect(post.gross).toBe('392269.23');
  });
  it('el tope de 5 lakh de la indemnización ya no está pendiente y tiene fuente', () => {
    for (const p of IN.params) {
      expect(p.pending ?? []).not.toContain('in.taxRetrenchCap');
      expect(p.sources['in.taxRetrenchCap']).toMatch(/^https:\/\/itat\.gov\.in\//);
    }
  });
});

/* ---------- propiedades ---------- */
const TYPES = ['retrenchment', 'retirement', 'fixedTerm', 'resignation', 'misconduct'];
const iso = (n: number) => new Date(n * 86400000).toISOString().slice(0, 10);
const arbInput = fc.record({
  type: fc.constantFrom(...TYPES),
  start: fc.integer({ min: 7300, max: 20700 }), // 1989 → 2026
  len: fc.integer({ min: 0, max: 40 * 365 }),
  salary: fc.integer({ min: 1000, max: 500000 }),
  allowances: fc.constantFrom('0', '5000', '40000', '200000'),
  leave: fc.constantFrom('0', '15', '300'),
  served: fc.constantFrom('true', 'false'),
  worker: fc.constantFrom('true', 'false'),
  tds: fc.constantFrom('', '0', '20'),
}).map(({ type, start, len, salary, allowances, leave, served, worker, tds }) => base({
  type, start: iso(start), end: iso(Math.min(start + len, 20800)), salary: String(salary),
  advanced: { inAllowances: allowances, inLeaveDays: leave, inNoticeServed: served, inWorker: worker, inTds: tds },
}));
const severanceOf = (r: Result) => r.concepts.filter((c) => c.applies && c.category === 'severance').reduce((a, c) => a + Number(c.amount), 0);

describe('India · propiedades', () => {
  it('importes ≥ 0, bruto = suma de conceptos aplicados, neto = bruto − deducciones', () => {
    fc.assert(fc.property(arbInput, (input) => {
      const r = runWith(IN, input);
      for (const c of [...r.concepts, ...r.deductions]) expect(Number(c.amount)).toBeGreaterThanOrEqual(0);
      expect(Math.round(Number(r.gross) * 100)).toBe(centsOfApplied(r));
      if (r.net !== null) expect(Math.round(Number(r.net) * 100)).toBe(Math.round(Number(r.gross) * 100) - Math.round(Number(r.deducted) * 100));
      else expect(input.advanced.inTds).toBe('');
    }), { numRuns: 300 });
  });
  it('la gratuity nunca supera 20 lakh y, si hay tope, sin él saldría más', () => {
    fc.assert(fc.property(arbInput, (input) => {
      const g = concept(runWith(IN, input), 'in.gratuity');
      expect(Number(g.amount)).toBeLessThanOrEqual(2000000);
      if (g.cap) expect(Number(g.cap.uncapped)).toBeGreaterThan(2000000);
    }), { numRuns: 300 });
  });
  it('la indemnización (gratuity + retrenchment + fondo) no baja si sube el salario', () => {
    fc.assert(fc.property(arbInput, fc.integer({ min: 1, max: 100000 }), (input, more) => {
      const a = severanceOf(runWith(IN, input));
      const b = severanceOf(runWith(IN, { ...input, salary: String(Number(input.salary) + more) }));
      expect(b).toBeGreaterThanOrEqual(a - 0.005);
    }), { numRuns: 200 });
  });
  it('ni si sube la antigüedad (sin complementos: el cambio de ley no reduce la base)', () => {
    fc.assert(fc.property(arbInput, fc.integer({ min: 1, max: 800 }), (input, moreDays) => {
      const flat = { ...input, advanced: { ...input.advanced, inAllowances: '0' } };
      const a = severanceOf(runWith(IN, flat));
      const end = iso(Math.round(Date.UTC(+flat.end.slice(0, 4), +flat.end.slice(5, 7) - 1, +flat.end.slice(8, 10)) / 86400000) + moreDays);
      const b = severanceOf(runWith(IN, { ...flat, end }));
      expect(b).toBeGreaterThanOrEqual(a - 0.005);
    }), { numRuns: 200 });
  });
});

describe('India · textos', () => {
  it('todas las claves existen en es y en', () => {
    const inputs: CalcInput[] = [];
    for (const type of TYPES) {
      for (const [start, end] of [['2010-01-01', '2026-11-08'], ['2010-01-01', '2025-06-30'], ['2026-03-01', '2026-11-08'], ['2022-01-01', '2026-09-30']]) {
        inputs.push(base({ type, start, end, salary: '40000', advanced: { inAllowances: '60000', inLeaveDays: '40', inNoticeServed: 'false', inTds: '20' } }));
        inputs.push(base({ type, start, end, salary: '150000', advanced: {} }));
      }
    }
    inputs.push(
      base({ advanced: { inWorker: 'false', inNoticeDays: '0', inNoticeServed: 'false' } }),
      base({ advanced: { inNoticeDays: '15', inNoticeServed: 'false', inEpf: 'full' } }),
      base({ start: '2026-01-10', advanced: { inEpf: 'none' } }),
      base({ type: 'fixedTerm', start: '2025-12-01', end: '2026-10-31' }),
      base({ type: 'fixedTerm', start: '2023-06-01', end: '2025-05-31' }),
      base({ type: 'misconduct', advanced: { inForfeiture: 'partial', inForfeitAmount: '1000' } }),
      base({ type: 'misconduct', advanced: { inForfeiture: 'full' } }),
      base({ type: 'retirement', start: '1995-06-01', end: '2025-05-31', salary: '80000', advanced: { inLeaveDays: '330' } }),
      base({ type: 'retirement', start: '2026-02-01', advanced: { inLeaveDays: '10' } }),
      base({ type: 'retirement', start: '2022-01-01', end: '2026-09-30', advanced: { inFifthYear240: 'true' } }),
      base({ type: 'resignation', advanced: { inNoticeServed: 'false', inNoticeDays: '60' } }),
      base({ start: '2006-01-01', end: '2026-06-30', salary: '40000', advanced: { inAllowances: '60000' } }),
      base({ start: '2010-01-01', end: '2022-12-31' }),
      base({ end: '2027-06-30' }),
    );
    expect(missingI18n(IN, IN_I18N, inputs)).toEqual([]);
  });
  it('es y en tienen las mismas claves', () => {
    expect(flatKeys(IN_I18N.en).sort()).toEqual(flatKeys(IN_I18N.es).sort());
  });
  it('las reglas resumidas caben en 45 caracteres', () => {
    for (const l of ['es', 'en'] as const) for (const [k, v] of Object.entries(IN_I18N[l].typeChip!)) expect(v.length, `${l} ${k}`).toBeLessThanOrEqual(45);
  });
});
