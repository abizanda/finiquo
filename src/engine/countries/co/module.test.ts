/* Colombia: ejemplos verificados a mano con el CST y pruebas de propiedades.
   Parámetros 2026: SMMLV 1.750.905 (Decreto 1469 de 2025), auxilio de transporte 249.095 (Decreto 1470 de 2025), UVT 52.374
   (Resolución DIAN 000238 de 2025). Umbrales: 2 SMMLV = 3.501.810; 4 SMMLV = 7.003.620; 10 SMMLV = 17.509.050;
   13 SMMLV = 22.761.765; 25 SMMLV = 43.772.625; 204 UVT = 10.684.296; 350 UVT = 18.330.900.
   Días con calendario 30/360 contando ambos extremos (days360). Salario diario = mensual / 30. */
import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { compareWith, runWith, validateWith } from '../../run';
import { centsOfApplied, flatKeys, missingI18n } from '../../testkit';
import type { CalcInput, Result } from '../../types';
import { CO, days360, RULES_L2466, RULES_L789 } from './module';
import { CO_I18N } from '@/i18n/countries/co';

const base = (over: Partial<CalcInput> = {}): CalcInput => ({
  country: 'CO', type: 'sinJustaCausa', start: '2019-03-01', end: '2026-11-08', salary: '5000000', salaryUnit: 'month', advanced: {}, ...over,
});
const run = (over: Partial<CalcInput> = {}) => runWith(CO, base(over));
const concept = (r: Result, id: string) => r.concepts.find((c) => c.id === id)!;
const deduction = (r: Result, id: string) => r.deductions.find((c) => c.id === id);
const hasW = (r: Result, key: string) => r.warnings.some((w) => w.key === key);
const amounts = (r: Result) => Object.fromEntries(r.concepts.map((c) => [c.id.replace('co.', ''), c.amount]));

describe('Colombia · calendario 30/360', () => {
  it('meses de 30 días y años de 360, contando ambos días', () => {
    expect(days360('2026-01-01', '2026-12-31')).toBe(360);
    expect(days360('2026-01-15', '2026-02-14')).toBe(30);
    expect(days360('2026-07-01', '2026-11-08')).toBe(128);
    expect(days360('2019-03-01', '2026-11-08')).toBe(2768);
    expect(days360('2026-03-31', '2026-03-31')).toBe(1); // el 31 cuenta como 30
  });
  it('febrero completo cuenta 30 días, también en año bisiesto', () => {
    expect(days360('2026-02-01', '2026-02-28')).toBe(30);
    expect(days360('2028-02-01', '2028-02-28')).toBe(28); // 2028 es bisiesto: el 28 no es fin de mes
    expect(days360('2028-02-01', '2028-02-29')).toBe(30);
  });
});

describe('Colombia · despido sin justa causa, término indefinido, salario < 10 SMMLV (art. 64.a CST)', () => {
  // 5.000.000 al mes, 1-3-2019 → 8-11-2026 = 2768 días (7,6889 años). Sin auxilio de transporte (> 2 SMMLV).
  const r = run();
  it('antigüedad de calendario', () => expect(r.seniority).toEqual({ years: 7, months: 8, days: 8, totalDays: 2810 }));
  it('indemnización: 30 + 20 × (2768 − 360)/360 = 163,7778 días × 166.666,67 = 27.296.296,30', () => {
    const s = concept(r, 'co.severance');
    expect(s.amount).toBe('27296296.30');
    expect(s.law).toBe('art. 64.a CST');
    expect(s.formula?.vars).toMatchObject({ first: 30, extra: 20, years: '6.6889', days: '163.78' });
    expect(s.taxNote?.key).toBe('tax.co.severanceNoWithholding'); // 5 M ≤ 204 UVT: sin retención (art. 401-3 ET)
  });
  it('prestaciones del año y semestre en curso y vacaciones del año de servicio en curso', () => {
    expect(amounts(r)).toMatchObject({
      salaryPending: '1333333.33', // 5.000.000 × 8 / 30
      transport: '0.00',
      cesantias: '4277777.78', // 5.000.000 × 308 / 360 (1-ene → 8-nov)
      cesantiasInterest: '439185.19', // 4.277.777,78 × 308 × 12 % / 360
      prima: '1777777.78', // 5.000.000 × 128 / 360 (1-jul → 8-nov)
      vacation: '1722222.22', // 2768 − 7 × 360 = 248 días → 5.000.000 × 248 / 720
    });
    expect(concept(r, 'co.transport').reason?.key).toBe('r.co.transportOverCap');
    expect(concept(r, 'co.cesantias').tax).toBe('exempt'); // 95 UVT ≤ 350 UVT (art. 206.4 ET)
    expect(r.gross).toBe('36846592.60');
  });
  it('salud y pensión del 4 % solo sobre el salario de los 8 días; sin FSP por debajo de 4 SMMLV; neto pendiente del %', () => {
    expect(deduction(r, 'co.health')!.amount).toBe('53333.33');
    expect(deduction(r, 'co.pension')!.amount).toBe('53333.33');
    expect(deduction(r, 'co.fsp')).toBeUndefined();
    expect(deduction(r, 'co.withholdingSeverance')).toBeUndefined();
    expect(r.net).toBeNull();
    expect(r.netNote?.key).toBe('net.co.needWithholding');
  });
  it('con retención del 5 %: base = salario + prima + vacaciones (las cesantías están exentas)', () => {
    const r2 = run({ advanced: { coRetencion: '5' } });
    // (1.333.333,33 + 1.777.777,78 + 1.722.222,22) × 5 % = 241.666,67
    expect(deduction(r2, 'co.withholding')!.amount).toBe('241666.67');
    expect(r2.net).toBe('36498259.27'); // 36.846.592,60 − 53.333,33 × 2 − 241.666,67
  });
  it('usa los parámetros CO-2026.1 y las reglas de la Ley 2466 de 2025', () => {
    expect(r.params.version).toBe('CO-2026.1');
    expect(r.rules.id).toBe(RULES_L2466);
    expect(hasW(r, 'w.co.assumptions')).toBe(true);
    expect(hasW(r, 'w.co.ssBase')).toBe(true);
  });
});

describe('Colombia · menos de un año con auxilio de transporte', () => {
  // 2.000.000 al mes (≤ 2 SMMLV) del 16-3-2026 al 8-11-2026 = 233 días. Base de prestaciones: 2.249.095.
  const r = run({ start: '2026-03-16', salary: '2000000' });
  it('30 días de indemnización aunque no llegue al año: 2.000.000', () => {
    expect(concept(r, 'co.severance').amount).toBe('2000000.00');
    expect(concept(r, 'co.severance').formula?.key).toBe('f.co.sevFirstYear');
  });
  it('el auxilio entra en cesantías, intereses y prima, no en vacaciones', () => {
    expect(amounts(r)).toMatchObject({
      salaryPending: '533333.33', // 2.000.000 × 8 / 30
      transport: '66425.33', // 249.095 × 8 / 30
      cesantias: '1455664.26', // 2.249.095 × 233 / 360
      cesantiasInterest: '113056.59', // 1.455.664,26 × 233 × 12 % / 360
      prima: '799678.22', // 2.249.095 × 128 / 360
      vacation: '647222.22', // 2.000.000 × 233 / 720
    });
    expect(concept(r, 'co.cesantias').formula?.key).toBe('f.co.cesantiasT');
    expect(r.gross).toBe('5615379.95');
    expect(deduction(r, 'co.health')!.amount).toBe('21333.33'); // el auxilio no cotiza
  });
  it('exactamente un año terminado el 28 de febrero: 30 días y 15 días de vacaciones', () => {
    // SMMLV, 1-3-2025 → 28-2-2026 = 360 días. Indemnización 30 días = 1.750.905; vacaciones 1.750.905 × 360 / 720.
    const f = run({ start: '2025-03-01', end: '2026-02-28', salary: '1750905' });
    expect(f.seniority).toMatchObject({ years: 1, months: 0, days: 0 });
    expect(amounts(f)).toMatchObject({
      severance: '1750905.00', vacation: '875452.50', salaryPending: '1750905.00', transport: '249095.00',
      cesantias: '333333.33', // 2.000.000 × 60 / 360
      cesantiasInterest: '6666.67',
      prima: '333333.33',
    });
    expect(f.gross).toBe('5299690.83');
  });
});

describe('Colombia · indefinido con salario ≥ 10 SMMLV (art. 64.b CST)', () => {
  // 20.000.000 al mes, 1-2-2022 → 31-7-2026 = 1620 días = 4,5 años.
  const r = run({ start: '2022-02-01', end: '2026-07-31', salary: '20000000' });
  it('indemnización: 20 + 15 × 3,5 = 72,5 días × 666.666,67 = 48.333.333,33', () => {
    const s = concept(r, 'co.severance');
    expect(s.amount).toBe('48333333.33');
    expect(s.law).toBe('art. 64.b CST');
    expect(s.formula?.key).toBe('f.co.sevIndefHigh');
  });
  it('fin de mes: salario completo; cesantías 90 % exentas (381,9 UVT, art. 206.4 ET)', () => {
    expect(amounts(r)).toMatchObject({
      salaryPending: '20000000.00', cesantias: '11666666.67', cesantiasInterest: '816666.67', prima: '1666666.67', vacation: '5000000.00',
    });
    const ces = concept(r, 'co.cesantias');
    expect(ces.tax).toBe('partial');
    expect(ces.taxNote?.vars).toMatchObject({ pct: 90 });
    expect(r.gross).toBe('87483333.34');
  });
  it('FSP del 1 % desde 4 SMMLV y retención del 20 % sobre el 75 % de la indemnización (> 204 UVT)', () => {
    expect(deduction(r, 'co.health')!.amount).toBe('800000.00');
    expect(deduction(r, 'co.pension')!.amount).toBe('800000.00');
    expect(deduction(r, 'co.fsp')!.amount).toBe('200000.00');
    // (48.333.333,33 − 12.083.333,33 exentos) × 20 % = 7.250.000
    expect(deduction(r, 'co.withholdingSeverance')!.amount).toBe('7250000.00');
    expect(concept(r, 'co.severance').taxNote?.key).toBe('tax.co.severanceWithholding');
    expect(hasW(r, 'w.co.withholdingSeverance')).toBe(true);
    const r0 = run({ start: '2022-02-01', end: '2026-07-31', salary: '20000000', advanced: { coRetencion: '0' } });
    expect(r0.net).toBe('78433333.34'); // 87.483.333,34 − 800.000 − 800.000 − 200.000 − 7.250.000
  });
  it('umbral exacto de 10 SMMLV con un año justo de servicio: la tabla cambia (discontinuidad de la ley)', () => {
    // 9-11-2025 → 8-11-2026 = 360 días. 17.509.049 < 10 SMMLV → 30 días; 17.509.050 = 10 SMMLV → 20 días.
    const lo = run({ start: '2025-11-09', salary: '17509049' });
    const hi = run({ start: '2025-11-09', salary: '17509050' });
    expect(concept(lo, 'co.severance').amount).toBe('17509049.00');
    expect(concept(lo, 'co.severance').law).toBe('art. 64.a CST');
    expect(concept(hi, 'co.severance').amount).toBe('11672700.00');
    expect(concept(hi, 'co.severance').formula?.key).toBe('f.co.sevFirstYearHigh');
  });
  it('salario integral: sin cesantías, intereses ni prima; vacaciones e indemnización sobre el total; IBC del 70 %', () => {
    // 30.000.000 integral, 15-1-2024 → 8-11-2026 = 1014 días. Indemnización 20 + 15 × 654/360 = 47,25 días = 47.250.000.
    const ri = run({ start: '2024-01-15', salary: '30000000', advanced: { coIntegral: 'true' } });
    for (const id of ['co.cesantias', 'co.cesantiasInterest', 'co.prima']) {
      expect(concept(ri, id).applies).toBe(false);
      expect(concept(ri, id).reason?.key).toBe('r.co.integral');
    }
    expect(concept(ri, 'co.transport').reason?.key).toBe('r.co.transportIntegral');
    expect(amounts(ri)).toMatchObject({ severance: '47250000.00', vacation: '12250000.00', salaryPending: '8000000.00' }); // vac.: 294 días / 720
    // IBC: 70 % = 21.000.000 × 8 / 30 = 5.600.000 → 4 % = 224.000; FSP 1 % = 56.000
    expect(deduction(ri, 'co.health')!.amount).toBe('224000.00');
    expect(deduction(ri, 'co.health')!.formula?.key).toBe('f.co.ssIntegral');
    expect(deduction(ri, 'co.fsp')!.amount).toBe('56000.00');
    expect(deduction(ri, 'co.withholdingSeverance')!.amount).toBe('7087500.00'); // (47.250.000 − 11.812.500) × 20 %
  });
  it('salario integral por debajo de 13 SMMLV: se calcula como ordinario y avisa', () => {
    const ri = run({ salary: '20000000', advanced: { coIntegral: 'true' } });
    expect(concept(ri, 'co.cesantias').applies).toBe(true);
    expect(hasW(ri, 'w.co.integralBelowMin')).toBe(true);
  });
  it('tope del IBC en 25 SMMLV y FSP del 2 % por encima de 20 SMMLV; cesantías gravadas por encima de 650 UVT', () => {
    // 50.000.000, 1-1-2026 → 30-11-2026: IBC 43.772.625 × 4 % = 1.750.905 (sin tope: 2.000.000). FSP 2 % = 875.452,50.
    const rc = run({ start: '2026-01-01', end: '2026-11-30', salary: '50000000' });
    const h = deduction(rc, 'co.health')!;
    expect(h.amount).toBe('1750905.00');
    expect(h.cap?.uncapped).toBe('2000000.00');
    expect(deduction(rc, 'co.fsp')!.amount).toBe('875452.50');
    expect(concept(rc, 'co.cesantias').tax).toBe('taxedOnly');
    expect(concept(rc, 'co.severance').amount).toBe('33333333.33'); // 330 días ≤ 1 año → 20 días
  });
});

describe('Colombia · contrato a término fijo: salarios del tiempo que faltaba', () => {
  it('3.000.000 con auxilio, contrato 1-2-2026 → 31-1-2027, despido el 15-8-2026: faltaban 165 días', () => {
    // days360(16-8-2026, 31-1-2027) = 165 → 165 × 100.000 = 16.500.000
    expect(days360('2026-08-16', '2027-01-31')).toBe(165);
    const r = run({ start: '2026-02-01', end: '2026-08-15', salary: '3000000', advanced: { coContract: 'fijo', coRemainingDays: '165' } });
    expect(amounts(r)).toMatchObject({
      severance: '16500000.00',
      salaryPending: '1500000.00', transport: '124547.50',
      cesantias: '1759926.46', // 3.249.095 × 195 / 360
      cesantiasInterest: '114395.22',
      prima: '406136.88', // 3.249.095 × 45 / 360
      vacation: '812500.00', // 3.000.000 × 195 / 720
    });
    expect(r.gross).toBe('21217506.06');
    expect(concept(r, 'co.severance').formula?.key).toBe('f.co.sevFixed');
  });
  it('salario mínimo, un mes trabajado y 60 días por cumplir: 3.501.810 (avisa del período de prueba)', () => {
    const r = run({ start: '2026-09-09', end: '2026-10-08', salary: '1750905', advanced: { coContract: 'fijo', coRemainingDays: '60' } });
    expect(concept(r, 'co.severance').amount).toBe('3501810.00');
    expect(hasW(r, 'w.co.probation')).toBe(true);
  });
  it('la tabla de 10 SMMLV no afecta al término fijo: 20.000.000 × 100 días / 30', () => {
    const r = run({ start: '2025-01-01', end: '2026-05-20', salary: '20000000', advanced: { coContract: 'fijo', coRemainingDays: '100' } });
    expect(concept(r, 'co.severance').amount).toBe('66666666.67');
    expect(deduction(r, 'co.withholdingSeverance')!.amount).toBe('10000000.00'); // (66,67 M − 16,67 M) × 20 %
  });
  it('sin los días que faltaban no se puede calcular: no aplica y avisa', () => {
    const r = run({ advanced: { coContract: 'fijo' } });
    const s = concept(r, 'co.severance');
    expect(s.applies).toBe(false);
    expect(s.reason?.key).toBe('r.co.fixedNeedRemaining');
    expect(hasW(r, 'w.co.fixedNeedRemaining')).toBe(true);
    expect(concept(run({ advanced: { coContract: 'fijo', coRemainingDays: '0' } }), 'co.severance').reason?.key).toBe('r.co.fixedNoRemaining');
  });
  it('Ley 2466 de 2025: avisa si el término fijo supera 4 años contados desde el 25-6-2025', () => {
    const r = run({ start: '2025-07-01', end: '2029-07-01', advanced: { coContract: 'fijo', coRemainingDays: '30' } });
    expect(hasW(r, 'w.co.fixedOver4')).toBe(true);
    expect(hasW(r, 'w.paramsReview')).toBe(true);
    expect(hasW(run({ start: '2010-01-01', advanced: { coContract: 'fijo', coRemainingDays: '30' } }), 'w.co.fixedOver4')).toBe(false);
  });
});

describe('Colombia · obra o labor: tiempo que faltaba, mínimo 15 días', () => {
  // 2.400.000 al mes (con auxilio), 1-4-2026 → 30-9-2026.
  const obra = (rem?: string) => run({ start: '2026-04-01', end: '2026-09-30', salary: '2400000', advanced: { coContract: 'obra', ...(rem !== undefined ? { coRemainingDays: rem } : {}) } });
  it('faltaban 5 días: se paga el mínimo de 15 → 1.200.000', () => {
    const r = obra('5');
    expect(concept(r, 'co.severance').amount).toBe('1200000.00');
    expect(concept(r, 'co.severance').formula).toEqual({ key: 'f.co.sevObraMin', vars: { est: 5, days: 15, daily: '80000.00' } });
    expect(r.gross).toBe('6515389.10');
  });
  it('faltaban 40 días: 40 × 80.000 = 3.200.000', () => {
    const r = obra('40');
    expect(concept(r, 'co.severance').amount).toBe('3200000.00');
    expect(concept(r, 'co.severance').formula?.key).toBe('f.co.sevObra');
  });
  it('sin dato: mínimo legal de 15 días con aviso', () => {
    const r = obra();
    expect(concept(r, 'co.severance').amount).toBe('1200000.00');
    expect(hasW(r, 'w.co.obraMinimum')).toBe(true);
  });
});

describe('Colombia · régimen de transición (par. transitorio art. 64 CST)', () => {
  it('10 años o más el 27-12-2002: tabla de la Ley 50 de 1990, 45 + 40 días por año', () => {
    // 6.000.000, 1-5-1990 → 8-11-2026 = 13 148 días. 45 + 40 × 12 788/360 = 1465,8889 días × 200.000 = 293.177.777,78
    const r = run({ start: '1990-05-01', salary: '6000000' });
    expect(concept(r, 'co.severance').amount).toBe('293177777.78');
    expect(hasW(r, 'w.co.transitional')).toBe(true);
    expect(hasW(r, 'w.co.reinstatement')).toBe(false);
  });
  it('10 años el 1-1-1991: además avisa del posible reintegro', () => {
    expect(hasW(run({ start: '1980-06-01' }), 'w.co.reinstatement')).toBe(true);
  });
  it('quien empezó después del 28-12-1992 usa la tabla actual', () => {
    expect(hasW(run({ start: '1993-01-04' }), 'w.co.transitional')).toBe(false);
  });
});

describe('Colombia · umbral de 2 SMMLV del auxilio de transporte', () => {
  // Renuncia, 1-1-2026 → 30-6-2026 = 180 días.
  const at = run({ type: 'renuncia', start: '2026-01-01', end: '2026-06-30', salary: '3501810' });
  const over = run({ type: 'renuncia', start: '2026-01-01', end: '2026-06-30', salary: '3501811' });
  it('justo 2 SMMLV (3.501.810): con auxilio en la base de prestaciones', () => {
    expect(amounts(at)).toMatchObject({ transport: '249095.00', cesantias: '1875452.50', cesantiasInterest: '112527.15', prima: '1875452.50', vacation: '875452.50' });
    expect(at.gross).toBe('8489789.65');
  });
  it('un peso más: sin auxilio, y las vacaciones no cambian (nunca lo incluyen)', () => {
    expect(concept(over, 'co.transport').applies).toBe(false);
    expect(amounts(over)).toMatchObject({ cesantias: '1750905.50', cesantiasInterest: '105054.33', prima: '1750905.50', vacation: '875452.75' });
    expect(over.gross).toBe('7984129.08');
  });
  it('si no recibe auxilio (lo indica el usuario) sale de la base', () => {
    const r = run({ type: 'renuncia', start: '2026-01-01', end: '2026-06-30', salary: '1750905', advanced: { coTransport: 'false' } });
    expect(concept(r, 'co.transport').reason?.key).toBe('r.co.transportOff');
    expect(concept(r, 'co.cesantias').amount).toBe('875452.50'); // 1.750.905 × 180 / 360
  });
});

describe('Colombia · contraste con la guía oficial del Ministerio de Justicia', () => {
  /* Guía "¿Cómo liquidar un contrato de trabajo?" (Minjusticia, LegalApp):
     https://www.minjusticia.gov.co/programas-co/LegalApp/Paginas/Como-liquidar-un-contrato-de-trabajo.aspx
     Salario base de liquidación (SBL) = sueldo + auxilio de transporte. Cesantías = SBL × días / 360; intereses = cesantías × días × 0,12 / 360;
     prima = días del semestre × medio salario / 180; vacaciones = SBL × días / 720.
     Salario mínimo 2026 con auxilio: SBL = 1.750.905 + 249.095 = 2.000.000; primer semestre completo (180 días):
     cesantías 1.000.000; intereses 60.000; prima 180 × 1.000.000 / 180 = 1.000.000 (el millón de la prima de junio de 2026).
     Única diferencia deliberada con la guía: las vacaciones. La guía usa el SBL (con auxilio), pero el art. 192 CST manda el salario
     ordinario y el art. 7 de la Ley 1 de 1963 solo suma el auxilio a las prestaciones sociales (las vacaciones son un descanso, no una
     prestación); así lo dice también el Ministerio de la Protección Social. Vacaciones = 1.750.905 × 180 / 720 = 437.726,25
     (con la fórmula literal de la guía saldrían 2.000.000 × 180 / 720 = 500.000). */
  const r = run({ type: 'renuncia', start: '2026-01-01', end: '2026-06-30', salary: '1750905' });
  it('mismos importes que con las fórmulas de la guía (vacaciones sin auxilio, art. 192 CST)', () => {
    expect(amounts(r)).toMatchObject({
      salaryPending: '1750905.00', transport: '249095.00', cesantias: '1000000.00', cesantiasInterest: '60000.00', prima: '1000000.00', vacation: '437726.25', severance: '0.00',
    });
    expect(r.gross).toBe('4497726.25');
    expect(deduction(r, 'co.health')!.amount).toBe('70036.20'); // 4 % de 1.750.905
  });
});

describe('Colombia · auditoría de noviembre de 2026 (cálculo a mano independiente del módulo)', () => {
  const ret0 = { coRetencion: '0' };
  it('9 años y 7 meses con auxilio de transporte: fracción proporcional del art. 64.a', () => {
    /* 3.200.000 (≤ 2 SMMLV = 3.501.810), 9-4-2017 → 8-11-2026. Días 30/360: 9 × 360 + 7 × 30 + (8 − 9) + 1 = 3450 = 9 años y 7 meses.
       Indemnización: 30 + 20 × (3450 − 360) / 360 = 30 + 171,6667 = 201,6667 días × 3.200.000 / 30 = 21.511.111,11.
       Base de prestaciones: 3.200.000 + 249.095 = 3.449.095. Cesantías: × 308 / 360 = 2.950.892,39 (1-ene → 8-nov = 308 días).
       Intereses: 2.950.892,39 × 308 × 12 % / 360 = 302.958,29. Prima: 3.449.095 × 128 / 360 = 1.226.344,89 (1-jul → 8-nov).
       Vacaciones: año de servicio en curso 3450 − 9 × 360 = 210 días → 3.200.000 × 210 / 720 = 933.333,33 (sin auxilio).
       Salario 8 días: 853.333,33; auxilio 249.095 × 8 / 30 = 66.425,33. Bruto: 27.844.398,67.
       Salud y pensión: 4 % de 853.333,33 = 34.133,33 cada una. Sin FSP (< 4 SMMLV) ni retención (< 204 UVT). Neto con 0 %: 27.776.132,01. */
    const r = run({ start: '2017-04-09', salary: '3200000', advanced: ret0 });
    expect(amounts(r)).toMatchObject({
      severance: '21511111.11', salaryPending: '853333.33', transport: '66425.33', cesantias: '2950892.39',
      cesantiasInterest: '302958.29', prima: '1226344.89', vacation: '933333.33',
    });
    expect(r.gross).toBe('27844398.67');
    expect(deduction(r, 'co.health')!.amount).toBe('34133.33');
    expect(deduction(r, 'co.fsp')).toBeUndefined();
    expect(r.net).toBe('27776132.01');
  });
  it('25.000.000 (≥ 10 SMMLV y > 204 UVT): tabla 20 + 15, FSP 1 %, retención del 20 % y cesantías exentas al 60 %', () => {
    /* 15-6-2021 → 8-11-2026 = 5 × 360 + 5 × 30 + (8 − 15) + 1 = 1944 días = 5,4 años.
       Indemnización: 20 + 15 × 4,4 = 86 días × 833.333,33 = 71.666.666,67. Cesantías 25.000.000 × 308 / 360 = 21.388.888,89;
       intereses × 308 × 12 % / 360 = 2.195.925,93; prima × 128 / 360 = 8.888.888,89; vacaciones 1944 − 1800 = 144 días → 5.000.000.
       Salario 8 días: 6.666.666,67. Bruto: 115.807.037,05.
       IBC 25.000.000 (14,28 SMMLV) × 8 / 30 = 6.666.666,67 → salud 266.666,67, pensión 266.666,67, FSP 1 % 66.666,67.
       Retención (art. 401-3 ET): (71.666.666,67 − 25 % = 17.916.666,67, bajo el tope de 790 UVT) × 20 % = 10.750.000.
       Neto con 0 %: 104.457.037,04. Salario 477,3 UVT → tramo 470-530 UVT: 60 % exento (art. 206.4 ET). */
    const r = run({ start: '2021-06-15', salary: '25000000', advanced: ret0 });
    expect(amounts(r)).toMatchObject({
      severance: '71666666.67', salaryPending: '6666666.67', transport: '0.00', cesantias: '21388888.89',
      cesantiasInterest: '2195925.93', prima: '8888888.89', vacation: '5000000.00',
    });
    expect(r.gross).toBe('115807037.05');
    expect(deduction(r, 'co.fsp')!.amount).toBe('66666.67');
    expect(deduction(r, 'co.withholdingSeverance')!.amount).toBe('10750000.00');
    expect(concept(r, 'co.cesantias').taxNote?.vars).toMatchObject({ pct: 60 });
    expect(r.net).toBe('104457037.04');
  });
  it('término fijo terminado antes de tiempo: 160 días por cumplir, sin mínimo de 15 días (solo aplica a obra o labor)', () => {
    /* 4.000.000, contrato 1-3-2026 → 28-2-2027, despido el 20-9-2026. Faltaban 21-9-2026 → 28-2-2027 = 10 + 4 × 30 + 30 = 160 días.
       Indemnización: 160 × 133.333,33 = 21.333.333,33. Servicio: 200 días. Salario 20 días 2.666.666,67; cesantías 4.000.000 × 200 / 360
       = 2.222.222,22; intereses 148.148,15; prima 4.000.000 × 80 / 360 = 888.888,89; vacaciones 4.000.000 × 200 / 720 = 1.111.111,11.
       Bruto: 28.370.370,37. Salud y pensión: 106.666,67 cada una. Neto con 0 %: 28.157.037,03. */
    expect(days360('2026-09-21', '2027-02-28')).toBe(160);
    const r = run({ start: '2026-03-01', end: '2026-09-20', salary: '4000000', advanced: { ...ret0, coContract: 'fijo', coRemainingDays: '160' } });
    expect(amounts(r)).toMatchObject({
      severance: '21333333.33', salaryPending: '2666666.67', cesantias: '2222222.22', cesantiasInterest: '148148.15', prima: '888888.89', vacation: '1111111.11',
    });
    expect(r.gross).toBe('28370370.37');
    expect(r.net).toBe('28157037.03');
    // Con 5 días por cumplir no se eleva a 15: el mínimo del art. 64 CST es del contrato de obra o labor.
    const short = run({ start: '2026-03-01', end: '2026-09-20', salary: '4000000', advanced: { coContract: 'fijo', coRemainingDays: '5' } });
    expect(concept(short, 'co.severance').amount).toBe('666666.67');
  });
  it('despido con justa causa a fin de marzo tras 11 años: primer trimestre de cesantías y prima, 81 días de vacaciones', () => {
    /* 2.800.000 (con auxilio), 10-1-2015 → 31-3-2026 = 11 × 360 + 2 × 30 + (30 − 10) + 1 = 4041 días; año en curso: 81 días.
       Salario de marzo completo 2.800.000 + auxilio 249.095. Cesantías y prima: 3.049.095 × 90 / 360 = 762.273,75 cada una;
       intereses 762.273,75 × 90 × 12 % / 360 = 22.868,21; vacaciones 2.800.000 × 81 / 720 = 315.000. Bruto: 4.911.510,71. */
    const r = run({ type: 'conJustaCausa', start: '2015-01-10', end: '2026-03-31', salary: '2800000' });
    expect(amounts(r)).toMatchObject({
      salaryPending: '2800000.00', transport: '249095.00', cesantias: '762273.75', cesantiasInterest: '22868.21', prima: '762273.75', vacation: '315000.00', severance: '0.00',
    });
    expect(r.gross).toBe('4911510.71');
  });
});

describe('Colombia · tipos sin indemnización', () => {
  it('despido con justa causa: liquidación completa y aviso del art. 250 CST', () => {
    // 2.500.000 (con auxilio), 17-8-2021 → 8-11-2026 = 1882 días; año de servicio en curso: 82 días.
    const r = run({ type: 'conJustaCausa', start: '2021-08-17', salary: '2500000' });
    expect(amounts(r)).toMatchObject({
      salaryPending: '666666.67', transport: '66425.33', cesantias: '2352003.50', cesantiasInterest: '241472.36', prima: '977456.00', vacation: '284722.22', severance: '0.00',
    });
    expect(concept(r, 'co.severance').reason?.key).toBe('r.co.noSevJustCause');
    expect(r.gross).toBe('4588746.08');
    expect(hasW(r, 'w.co.art250')).toBe(true);
  });
  it('vencimiento del plazo: un año completo, 15 días de vacaciones; avisa del preaviso de 30 días', () => {
    // 2.200.000, contrato fijo 1-12-2025 → 30-11-2026 = 360 días.
    const r = run({ type: 'vencimiento', start: '2025-12-01', end: '2026-11-30', salary: '2200000', advanced: { coContract: 'fijo' } });
    expect(amounts(r)).toMatchObject({ salaryPending: '2200000.00', transport: '249095.00', cesantias: '2245003.75', cesantiasInterest: '246950.41', prima: '1020456.25', vacation: '1100000.00' });
    expect(r.gross).toBe('7061505.41');
    expect(concept(r, 'co.severance').reason?.key).toBe('r.co.noSevExpiry');
    expect(hasW(r, 'w.co.expiryNotice')).toBe(true);
    expect(hasW(run({ type: 'vencimiento' }), 'w.co.expiryIndefinite')).toBe(true);
  });
  it('mutuo acuerdo: sin indemnización legal; FSP desde 4 SMMLV', () => {
    // 9.000.000, 10-4-2023 → 8-11-2026 = 1289 días; año de servicio en curso: 209 días.
    const r = run({ type: 'mutuo', start: '2023-04-10', salary: '9000000' });
    expect(amounts(r)).toMatchObject({ cesantias: '7700000.00', cesantiasInterest: '790533.33', prima: '3200000.00', vacation: '2612500.00', severance: '0.00' });
    expect(r.gross).toBe('16703033.33');
    expect(deduction(r, 'co.fsp')!.amount).toBe('24000.00'); // 1 % de 2.400.000
    expect(hasW(r, 'w.co.mutual')).toBe(true);
  });
  it('renuncia: aviso de preaviso sin sanción solo con la Ley 2466 de 2025', () => {
    const now = run({ type: 'renuncia' });
    expect(concept(now, 'co.severance').reason?.key).toBe('r.co.noSevResignation');
    expect(hasW(now, 'w.co.resignationNotice')).toBe(true);
    // 31-5-2025: antes de la Ley 2466, parámetros 2025 (SMMLV 1.423.500, auxilio 200.000).
    const before = run({ type: 'renuncia', start: '2025-01-01', end: '2025-05-31', salary: '1500000' });
    expect(before.rules.id).toBe(RULES_L789);
    expect(before.params.version).toBe('CO-2025.1');
    expect(hasW(before, 'w.co.resignationNotice')).toBe(false);
    expect(concept(before, 'co.cesantias').amount).toBe('708333.33'); // (1.500.000 + 200.000) × 150 / 360
  });
  it('renuncia por culpa del empleador: misma indemnización que el despido sin justa causa', () => {
    const r = run({ type: 'despidoIndirecto' });
    expect(concept(r, 'co.severance').amount).toBe('27296296.30');
    expect(hasW(r, 'w.co.indirect')).toBe(true);
  });
});

describe('Colombia · vacaciones, fechas y validación', () => {
  it('vacaciones de años anteriores y disfrutadas por adelantado', () => {
    // 15 × 248 / 360 = 10,33 + 15 − 5 = 20,33 días → 5.000.000 × (15 × 248 + 360 × 10) / 10 800 = 3.388.888,89
    expect(concept(run({ advanced: { coVacPrevDays: '15', coVacTaken: '5' } }), 'co.vacation').amount).toBe('3388888.89');
    const none = run({ start: '2026-03-16', advanced: { coVacTaken: '15' } });
    expect(concept(none, 'co.vacation').applies).toBe(false);
    expect(concept(none, 'co.vacation').reason?.key).toBe('r.co.vacationNone');
  });
  it('fin en enero: avisa de las cesantías del año anterior aún no consignadas', () => {
    const r = run({ end: '2026-01-20' });
    expect(hasW(r, 'w.co.cesantiasPrevYear')).toBe(true);
    expect(concept(r, 'co.cesantias').amount).toBe('277777.78'); // 5.000.000 × 20 / 360
  });
  it('salario anual de enlaces antiguos: se divide entre 12', () => {
    const r = run({ salary: '60000000', salaryUnit: 'year' });
    expect(concept(r, 'co.severance').amount).toBe('27296296.30');
    expect(hasW(r, 'w.co.salaryYear')).toBe(true);
  });
  it('salario por debajo del mínimo: avisa y cotiza sobre el SMMLV', () => {
    const r = run({ salary: '1000000', end: '2026-11-30' });
    expect(hasW(r, 'w.co.belowSmmlv')).toBe(true);
    expect(deduction(r, 'co.health')!.amount).toBe('70036.20');
  });
  it('validación: campos fuera de rango y opciones desconocidas', () => {
    expect(validateWith(CO, base({ advanced: { coRemainingDays: '2000' } })).errors.map((e) => e.key)).toContain('e.field');
    expect(validateWith(CO, base({ advanced: { coContract: 'otro' } })).errors.map((e) => e.key)).toContain('e.field');
    expect(validateWith(CO, base({ advanced: { coRetencion: '50' } })).errors.map((e) => e.key)).toContain('e.field');
    expect(validateWith(CO, base({ salary: '600000000' })).errors.map((e) => e.key)).toContain('e.salaryImplausible');
    expect(validateWith(CO, base()).ok).toBe(true);
  });
  it('comparador: los tipos que indemnizan primero', () => {
    const c = compareWith(CO, base());
    expect(c.map((x) => x.type)).toEqual(['sinJustaCausa', 'despidoIndirecto', 'vencimiento', 'conJustaCausa', 'renuncia', 'mutuo']);
    expect(c[0]!.diff).toBe('0.00');
    expect(c.find((x) => x.type === 'renuncia')!.diff).toBe('-27296296.30');
  });
});

describe('Colombia · textos', () => {
  const inputs: CalcInput[] = [
    base(),
    base({ advanced: { coRetencion: '5', coVacPrevDays: '10' } }),
    base({ start: '2026-03-16', salary: '2000000', advanced: { coVacTaken: '15' } }),
    base({ start: '2022-02-01', end: '2026-07-31', salary: '20000000' }),
    base({ start: '2025-11-09', salary: '17509050' }),
    base({ start: '2024-01-15', salary: '30000000', advanced: { coIntegral: 'true' } }),
    base({ salary: '20000000', advanced: { coIntegral: 'true' } }),
    base({ start: '2026-01-01', end: '2026-11-30', salary: '50000000' }),
    base({ advanced: { coContract: 'fijo' } }),
    base({ advanced: { coContract: 'fijo', coRemainingDays: '0' } }),
    base({ start: '2026-09-09', end: '2026-10-08', salary: '1750905', advanced: { coContract: 'fijo', coRemainingDays: '60' } }),
    base({ start: '2025-07-01', end: '2029-07-01', advanced: { coContract: 'fijo', coRemainingDays: '30' } }),
    base({ advanced: { coContract: 'obra' } }),
    base({ advanced: { coContract: 'obra', coRemainingDays: '40' } }),
    base({ start: '1980-06-01' }),
    base({ type: 'despidoIndirecto' }),
    base({ type: 'vencimiento' }),
    base({ type: 'vencimiento', advanced: { coContract: 'obra' } }),
    base({ type: 'conJustaCausa', salary: '2500000' }),
    base({ type: 'renuncia', salary: '1750905', advanced: { coTransport: 'false' } }),
    base({ type: 'renuncia', start: '2025-01-01', end: '2025-05-31', salary: '1500000' }),
    base({ type: 'mutuo', salary: '9000000' }),
    base({ end: '2026-01-20', salary: '1000000', salaryUnit: 'year' }),
    base({ start: '2020-01-01', end: '2024-06-30' }),
  ];
  it('no falta ninguna clave en es ni en en', () => expect(missingI18n(CO, CO_I18N, inputs)).toEqual([]));
  it('es y en tienen las mismas claves', () => expect(flatKeys(CO_I18N.en).sort()).toEqual(flatKeys(CO_I18N.es).sort()));
  it('las reglas de las tarjetas caben en 45 caracteres', () => {
    for (const lang of ['es', 'en'] as const) for (const t of Object.values(CO_I18N[lang].typeChip!)) expect(t.length).toBeLessThanOrEqual(45);
  });
});

/* ---------- propiedades ---------- */
const arbDate = (from: number, to: number) => fc.integer({ min: from, max: to }).map((n) => new Date(n * 86400000).toISOString().slice(0, 10));
const addDays = (iso: string, n: number) => new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) + n * 86400000).toISOString().slice(0, 10);
const arbInput = fc.record({
  type: fc.constantFrom('sinJustaCausa', 'despidoIndirecto', 'vencimiento', 'conJustaCausa', 'renuncia', 'mutuo'),
  start: arbDate(5480, 20600), // 1985 → 2026
  len: fc.integer({ min: 0, max: 30 * 365 }),
  salary: fc.integer({ min: 1, max: 120000000 }),
  contract: fc.constantFrom('indefinido', 'fijo', 'obra'),
  remaining: fc.constantFrom('', '0', '7', '15', '90', '400'),
  integral: fc.constantFrom('false', 'true'),
  transport: fc.constantFrom('true', 'false'),
  retencion: fc.constantFrom('', '0', '8'),
}).map(({ type, start, len, salary, contract, remaining, integral, transport, retencion }) => base({
  type, start, end: addDays(start, len), salary: String(salary),
  advanced: { coContract: contract, coRemainingDays: remaining, coIntegral: integral, coTransport: transport, coRetencion: retencion },
}));

describe('Colombia · propiedades', () => {
  it('importes nunca negativos, bruto = suma de conceptos aplicados y neto = bruto − deducciones', () => {
    fc.assert(fc.property(arbInput, (input) => {
      const r = runWith(CO, input);
      for (const c of [...r.concepts, ...r.deductions]) expect(Number(c.amount)).toBeGreaterThanOrEqual(0);
      expect(Math.round(Number(r.gross) * 100)).toBe(centsOfApplied(r));
      expect(Math.round(Number(r.deducted) * 100)).toBe(r.deductions.reduce((a, d) => a + Math.round(Number(d.amount) * 100), 0));
      if (r.net !== null) expect(Math.round(Number(r.net) * 100)).toBe(Math.round(Number(r.gross) * 100) - Math.round(Number(r.deducted) * 100));
      else expect(input.advanced.coRetencion).toBe('');
    }), { numRuns: 400 });
  });
  it('la indemnización no baja si sube el salario (dentro de la misma tabla del art. 64) o la antigüedad', () => {
    fc.assert(fc.property(arbInput, fc.integer({ min: 1, max: 5000000 }), fc.integer({ min: 1, max: 800 }), (input, more, moreDays) => {
      const r = runWith(CO, input);
      const a = Number(concept(r, 'co.severance').amount);
      const tenSmmlv = 10 * Number(r.params.values.smmlv);
      const richerSalary = Number(input.salary) + more;
      // Al llegar a 10 SMMLV la ley cambia de tabla (30 + 20 → 20 + 15 días): esa discontinuidad se prueba aparte.
      if ((Number(input.salary) < tenSmmlv) === (richerSalary < tenSmmlv)) {
        const richer = runWith(CO, { ...input, salary: String(richerSalary) });
        expect(Number(concept(richer, 'co.severance').amount)).toBeGreaterThanOrEqual(a);
      }
      const longer = runWith(CO, { ...input, end: addDays(input.end, moreDays) });
      expect(Number(concept(longer, 'co.severance').amount)).toBeGreaterThanOrEqual(a);
    }), { numRuns: 300 });
  });
  it('las prestaciones no dependen del tipo de terminación', () => {
    fc.assert(fc.property(arbInput, (input) => {
      const a = runWith(CO, input), b = runWith(CO, { ...input, type: 'renuncia' });
      for (const id of ['co.salaryPending', 'co.transport', 'co.cesantias', 'co.cesantiasInterest', 'co.prima', 'co.vacation']) {
        expect(concept(a, id).amount).toBe(concept(b, id).amount);
      }
    }), { numRuns: 150 });
  });
});
