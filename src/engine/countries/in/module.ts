/* India: gratuity y liquidación final ("full and final settlement").

   Cambio de ley (ruleVersions, se elige por la fecha de fin):
   · IN-PRE-CODES (hasta el 20-11-2025): Payment of Gratuity Act 1972 (PGA) e Industrial Disputes Act 1947 (ID Act).
   · IN-CODES (desde el 21-11-2025): Code on Social Security 2020 (CoSS), Industrial Relations Code 2020 (IR Code) y
     Code on Wages 2019. El Ministerio de Trabajo aclara que la gratuity del Código se aplica desde el 21-11-2025
     (FAQ on Labour Codes, P. 8 y 9), así que una salida desde esa fecha se calcula entera con el Código.
   El impuesto cambia por la fecha de fin: Income-tax Act 1961 hasta el 31-3-2026 e Income-tax Act 2025 desde el 1-4-2026.

   Criterios aplicados (ver también los avisos que ve el usuario):
   · Salario que pone el usuario: básico + dearness allowance (DA) al mes. Un salario anual se divide entre 12.
     El campo `inAllowances` recoge el resto de complementos fijos mensuales (HRA, special allowance, transporte…).
   · "Wages" del Código (art. 2(88) CoSS, 2(zq) IR Code, 2(y) CoW): básico + DA + lo que los complementos excluidos
     superen del 50 % de la remuneración total. El Ministerio (FAQ, P. 2-4) trata todos los complementos distintos de
     básico, DA y retaining allowance como sujetos a esa regla; ejemplo oficial en la P. 7 (ver tests).
   · Gratuity: 15 días × salario mensual / 26 × años, contando como un año más la fracción de más de seis meses
     (art. 4(2) PGA; art. 53(2) y Explanation 3 CoSS). Tope de 20 lakh (S.O. 1420(E) de 2018; FAQ del Ministerio).
     Requisito: 5 años de servicio continuo (art. 4(1) PGA; art. 53(1) CoSS). Con los Códigos, el contrato de duración
     determinada (FTE) da derecho con 1 año (art. 2(o)(c) IR Code; regla 33(1)(a) SS (Central) Rules 2026).
     Salario de cálculo: antes, básico + DA (art. 2(s) PGA); con los Códigos, los "wages" con la regla del 50 %.
   · 4 años y 240 días: la doctrina no es unánime. El Madras High Court (Mettur Beardsell Ltd. v. Regional Labour
     Commissioner, W.P. 2135/1987, 12-6-1996) da derecho si en el quinto año se trabajaron 240 días (art. 2A(2) PGA,
     hoy art. 54(B) CoSS); el Karnataka High Court (Alvas Institute of Engineering v. State of Karnataka,
     W.P. 48825/2016, 28-6-2022) lo niega a quien tiene servicio ininterrumpido. Se aplica el texto literal (5 años
     completos) y una opción avanzada permite aplicar el criterio de Madras; en ambos casos se avisa.
   · Retrenchment (despido por el empleador que no es sanción disciplinaria, art. 2(zh) IR Code / 2(oo) ID Act):
     solo para "workers" con al menos 1 año de servicio continuo: un mes de preaviso o su salario y 15 días de
     "average pay" por año (art. 70 IR Code / 25F ID Act). "Average pay" se toma como el salario mensual actual
     (ID Act: todos los complementos, art. 2(rr); Código: los "wages"). El salario diario es mensual / 26, como en la
     gratuity y en los ejemplos fiscales habituales: la ley no fija el divisor (aviso).
     Con el IR Code, además, el empleador aporta 15 días de salario al Worker Re-skilling Fund, que los abona al
     trabajador en 45 días (art. 83 IR Code). Se muestra como concepto aparte.
   · Preaviso pagado: sueldo bruto mensual (básico + DA + complementos) / 30 × días. En el retrenchment de un worker
     con 1 año o más, al menos 30 días (un mes, art. 70(a)). En la dimisión sin preaviso se muestra lo que el
     empleador puede descontar si el contrato lo prevé.
   · Vacaciones no disfrutadas (earned leave): días × (básico + DA) / 30 o / 26 (opción avanzada; política de cada
     empresa o reglas de la ley de establecimientos del Estado).
   · Impuestos (estimación): exenciones del art. 10(10)(ii), 10(10AA)(ii) y 10(10B) del ITA 1961 o del art. 19(1),
     tabla n.º 5, 14 y 10 del ITA 2025. Lo demás es salario y tributa según tramos que no conocemos: el usuario puede
     poner su % de retención (TDS). Sin él, `net = null`.
   · EPF: 12 % del trabajador sobre el salario del último mes (básico + DA antes; "wages" con los Códigos), por defecto
     hasta el tope salarial (15 000 ₹; 25 000 ₹ desde el 17-9-2026). */
import type { CalcInput, Concept, CountryModule, ISODate, ParamSet, Result, RuleVersion, Warning } from '../../types';
import * as D from '../../dates';
import { big, div, mul, add, sub, max, min, round, sum, pct, gt, gte, ZERO, type Num } from '../../money';
import { IN_PARAMS } from './params';

type B = ReturnType<typeof big>;

/** Entrada en vigor de los cuatro Códigos Laborales. */
export const CODES_DATE: ISODate = '2025-11-21';
/** Entrada en vigor del Income-tax Act 2025 (art. 1(3)). */
export const ITA25_DATE: ISODate = '2026-04-01';

export const IN: CountryModule = {
  code: 'IN',
  currency: 'INR',
  officialLanguage: 'en',
  paymentName: 'Gratuity and full and final settlement',
  salaryUnits: ['month'],
  terminationTypes: [
    { id: 'retrenchment', initiator: 'employer', legalName: 'Retrenchment', law: 's. 70 IR Code 2020 (s. 25F ID Act 1947 until 20-11-2025)', severance: true, art: 'chart' },
    { id: 'retirement', initiator: 'expiry', legalName: 'Retirement on superannuation', law: 's. 53(1)(a) Code on Social Security 2020 (s. 4(1)(a) PGA 1972)', severance: false, art: 'hourglass' },
    { id: 'fixedTerm', initiator: 'expiry', legalName: 'Expiry of fixed term employment', law: 's. 53(1)(d) Code on Social Security 2020 and s. 2(o) IR Code 2020', severance: false, art: 'hourglass' },
    { id: 'resignation', initiator: 'employee', legalName: 'Resignation', law: 's. 53(1)(b) Code on Social Security 2020 (s. 4(1)(b) PGA 1972)', severance: false, art: 'door' },
    { id: 'misconduct', initiator: 'employer', legalName: 'Dismissal for misconduct', law: 's. 53(6) Code on Social Security 2020 (s. 4(6) PGA 1972)', severance: false, art: 'gavel' },
  ],
  fields: [
    { id: 'inAllowances', kind: 'number', default: '0', min: 0, max: 10000000, unit: 'currency' },
    { id: 'inWorker', kind: 'boolean', default: 'true', showIf: (i) => i.type === 'retrenchment' },
    { id: 'inNoticeDays', kind: 'integer', default: '30', min: 0, max: 180, unit: 'days', showIf: (i) => i.type === 'retrenchment' || i.type === 'resignation' },
    { id: 'inNoticeServed', kind: 'boolean', default: 'true', showIf: (i) => i.type === 'retrenchment' || i.type === 'resignation' },
    { id: 'inLeaveDays', kind: 'integer', default: '0', min: 0, max: 600, unit: 'days' },
    { id: 'inLeaveDivisor', kind: 'select', default: '30', options: ['30', '26'], showIf: (i) => Number(i.advanced.inLeaveDays || 0) > 0 },
    { id: 'inForfeiture', kind: 'select', default: 'none', options: ['none', 'partial', 'full'], showIf: (i) => i.type === 'misconduct' },
    { id: 'inForfeitAmount', kind: 'number', default: '0', min: 0, max: 100000000, unit: 'currency', showIf: (i) => i.type === 'misconduct' && i.advanced.inForfeiture === 'partial' },
    { id: 'inFifthYear240', kind: 'boolean', default: 'false', showIf: (i) => nearFiveYears(i) },
    { id: 'inEpf', kind: 'select', default: 'ceiling', options: ['ceiling', 'full', 'none'] },
    { id: 'inTds', kind: 'percent', default: '', min: 0, max: 50, unit: 'percent' },
  ],
  params: IN_PARAMS,
  ruleVersions: [
    { id: 'IN-PRE-CODES', validFrom: '1972-09-16', validTo: '2025-11-20', law: 'Payment of Gratuity Act 1972 and Industrial Disputes Act 1947' },
    { id: 'IN-CODES', validFrom: CODES_DATE, law: 'Code on Social Security 2020, Industrial Relations Code 2020 and Code on Wages 2019 (in force from 21-11-2025)' },
  ],
  calculate,
};

const adv = (i: CalcInput, id: string): string => {
  const v = i.advanced[id];
  if (v !== undefined && v !== '') return v;
  return IN.fields.find((f) => f.id === id)?.default ?? '';
};

/** "Wages" de los Códigos: básico + DA más lo que los demás complementos superen de `share` % de la remuneración total.
    `total` es toda la remuneración (por defecto básico + DA + complementos); el ejemplo del Ministerio incluye además
    otros componentes en el total (FAQ on Labour Codes, P. 7). */
export function codeWages(basicDa: Num, allowances: Num, total?: Num, share: Num = '50'): { wages: B; excess: B } {
  const all = total !== undefined ? big(total) : add(basicDa, allowances);
  const excess = max(ZERO, sub(allowances, pct(all, share)));
  return { wages: add(basicDa, excess), excess };
}

/** Años que cuentan para la gratuity y el retrenchment: años completos y uno más si la fracción supera seis meses. */
export function countedYears(start: ISODate, end: ISODate): number {
  const { years, months, days } = D.diffYMD(start, end);
  return years + (months > 6 || (months === 6 && days > 0) ? 1 : 0);
}

/** Aniversario `n` de la fecha de inicio (si empezó un 29 de febrero, en años no bisiestos es el 1 de marzo). */
function anniversary(start: ISODate, n: number): ISODate {
  const s = D.parse(start);
  const y = s.y + n;
  return s.d <= D.daysInMonth(y, s.m) ? D.iso({ y, m: s.m, d: s.d }) : D.iso({ y, m: s.m + 1, d: 1 });
}

/** Días de calendario del año de servicio en curso (contando el día de fin). */
export function daysIntoCurrentYear(start: ISODate, end: ISODate): number {
  const { years } = D.diffYMD(start, end);
  return Math.max(0, D.daysInclusive(anniversary(start, years), end));
}

/** ¿Tiene 4 años completos y al menos 240 días de calendario en el quinto, sin que se le aplique la regla de 1 año del FTE? */
function nearFiveYears(i: CalcInput): boolean {
  if (!D.isISODate(i.start) || !D.isISODate(i.end) || i.end < i.start) return false;
  if (i.type === 'fixedTerm' && i.end >= CODES_DATE) return false;
  return D.diffYMD(i.start, i.end).years === 4 && daysIntoCurrentYear(i.start, i.end) >= 240;
}

function calculate(input: CalcInput, params: ParamSet, rules: RuleVersion): Result {
  const V = params.values;
  const { start, end, type } = input;
  const codes = rules.id === 'IN-CODES';
  const ita25 = end >= ITA25_DATE;
  const warnings: Warning[] = [];

  /* ---- salarios ---- */
  const basicDa = input.salaryUnit === 'year' ? div(input.salary, 12) : big(input.salary); // básico + DA al mes
  const allowances = big(adv(input, 'inAllowances') || '0');
  const grossMonthly = add(basicDa, allowances);
  const cw = codeWages(basicDa, allowances, undefined, V.wagesShare ?? '50');
  if (codes && gt(cw.excess, 0)) warnings.push({ level: 'info', key: 'w.in.wages50', vars: { excess: round(cw.excess), wages: round(cw.wages), share: V.wagesShare ?? '50' } });
  const gratuityWages = codes ? cw.wages : basicDa; // art. 2(s) PGA: básico + DA; Código: "wages"
  const averagePay = codes ? cw.wages : grossMonthly; // art. 2(rr) ID Act incluye los complementos; Código: "wages"
  const epfWages = codes ? cw.wages : basicDa;

  /* ---- antigüedad ---- */
  const ymd = D.diffYMD(start, end);
  const seniority = { ...ymd, totalDays: D.daysInclusive(start, end) };
  const completed = ymd.years;
  const counted = countedYears(start, end);
  if (codes && start < CODES_DATE) warnings.push({ level: 'info', key: 'w.in.codesApplied' });

  const secOf = (old: string, neu: string) => (ita25 ? neu : old);
  const concepts: Concept[] = [];

  /* 1. Salario de los días trabajados del último mes (art. 17 Code on Wages: en dos días laborables tras despido o
        dimisión, art. 17(2); art. 5 Payment of Wages Act antes) */
  const e = D.parse(end);
  const dim = D.daysInMonth(e.y, e.m);
  const fromDay = D.year(start) === e.y && D.month(start) === e.m ? D.day(start) : 1;
  const monthDays = e.d - fromDay + 1;
  concepts.push({
    id: 'in.salaryPending', category: 'salary', amount: round(div(mul(grossMonthly, monthDays), dim)), applies: true,
    law: codes ? 's. 17 Code on Wages 2019' : 's. 5 Payment of Wages Act 1936', tax: 'taxable',
    formula: { key: 'f.in.salaryPending', vars: { monthly: round(grossMonthly), days: monthDays, dim } },
  });

  /* 2. Preaviso */
  const worker = adv(input, 'inWorker') !== 'false';
  const noticeAgreed = Math.max(0, Math.trunc(Number(adv(input, 'inNoticeDays')) || 0));
  const noticeServed = adv(input, 'inNoticeServed') !== 'false';
  const dailyGross = div(grossMonthly, V.noticeMonthDays!);
  const recoveries: Concept[] = [];
  {
    const base = { id: 'in.noticePay', category: 'notice' as const, amount: '0.00', applies: false, tax: 'taxable' as const };
    if (type === 'retrenchment') {
      const statutory = worker && completed >= 1;
      const days = statutory ? Math.max(noticeAgreed, Number(V.noticeMonthDays)) : noticeAgreed;
      const law = statutory ? (codes ? 's. 70(a) IR Code 2020' : 's. 25F(a) ID Act 1947') : 'Contract of employment';
      if (statutory && noticeAgreed < Number(V.noticeMonthDays)) warnings.push({ level: 'info', key: 'w.in.noticeStatutory', vars: { days: V.noticeMonthDays! } });
      if (!noticeServed && days > 0) {
        concepts.push({
          ...base, amount: round(mul(dailyGross, days)), applies: true, law,
          formula: { key: 'f.in.noticePay', vars: { monthly: round(grossMonthly), days } },
          taxNote: { key: 'tax.in.salary', vars: { sec: secOf('s. 17(3) Income-tax Act 1961', 's. 18 Income-tax Act 2025') } },
        });
      } else {
        concepts.push({ ...base, law, reason: { key: days > 0 ? 'r.in.noticeServed' : 'r.in.noNoticeAgreed' } });
      }
    } else if (type === 'resignation') {
      concepts.push({ ...base, law: 'Contract of employment', reason: { key: 'r.in.noticeResignation' } });
      if (!noticeServed && noticeAgreed > 0) {
        recoveries.push({
          id: 'in.noticeRecovery', category: 'deduction', amount: round(mul(dailyGross, noticeAgreed)), applies: true, law: 'Contract of employment', tax: 'none',
          formula: { key: 'f.in.noticeRecovery', vars: { monthly: round(grossMonthly), days: noticeAgreed } },
        });
        warnings.push({ level: 'info', key: 'w.in.noticeRecovery' });
      }
    } else {
      const reason = type === 'retirement' ? 'r.in.noNoticeRetirement' : type === 'fixedTerm' ? 'r.in.noNoticeFixedTerm' : 'r.in.noNoticeMisconduct';
      concepts.push({ ...base, law: type === 'misconduct' ? 'Standing orders' : type === 'fixedTerm' ? (codes ? 's. 2(zh)(iv) IR Code 2020' : 'Contract of employment') : 'Superannuation age', reason: { key: reason } });
    }
  }

  /* 3. Vacaciones no disfrutadas (earned leave) */
  {
    const leaveDays = Math.max(0, Math.trunc(Number(adv(input, 'inLeaveDays')) || 0));
    const divisor = adv(input, 'inLeaveDivisor') === '26' ? 26 : 30;
    const law = codes ? 'Leave rules (OSH Code 2020) or leave policy' : 'Leave rules (Factories / Shops and Establishments Acts) or leave policy';
    if (leaveDays > 0) {
      const amount = round(div(mul(basicDa, leaveDays), divisor));
      // Exención: mínimo de (a) vacaciones con tope de 30 días por año de servicio, (b) 10 meses de salario medio,
      // (c) 25 lakh y (d) lo cobrado. "Salary" = básico + DA (art. 19(2)(b) ITA 2025; Explicación del art. 10(10AA)).
      const maxDays = Math.min(leaveDays, Number(V.taxLeaveDaysPerYear) * completed);
      const exempt = min(min(amount, V.taxLeaveCap!), min(mul(basicDa, V.taxLeaveMonths!), div(mul(basicDa, maxDays), 30)));
      const exemptR = round(exempt);
      const sec = secOf('s. 10(10AA)(ii) Income-tax Act 1961', 's. 19(1) Table item 14 Income-tax Act 2025');
      const full = gte(exemptR, amount);
      const none = !gt(exemptR, 0); // sin un año completo de servicio no hay días exentos
      concepts.push({
        id: 'in.leave', category: 'vacation', amount, applies: true, law, tax: full ? 'exempt' : none ? 'taxable' : 'partial',
        formula: { key: 'f.in.leave', vars: { days: leaveDays, monthly: round(basicDa), divisor } },
        taxNote: { key: full ? 'tax.in.leaveExempt' : none ? 'tax.in.leaveTaxable' : 'tax.in.leavePartial', vars: { exempt: exemptR, taxable: round(sub(amount, exemptR)), cap: V.taxLeaveCap!, months: V.taxLeaveMonths!, maxDays, sec } },
      });
      warnings.push({ level: 'info', key: 'w.in.leaveRate', vars: { divisor } });
    } else {
      concepts.push({ id: 'in.leave', category: 'vacation', amount: '0.00', applies: false, law, tax: 'taxable', reason: { key: 'r.in.noLeave' } });
    }
  }

  /* 4. Gratuity */
  {
    const fte = codes && type === 'fixedTerm';
    const minYears = fte ? Number(V.fteMinYears ?? '1') : Number(V.gratuityMinYears);
    let eligible = completed >= minYears;
    let years = counted;
    if (!eligible && minYears === 5 && nearFiveYears(input)) {
      const into = daysIntoCurrentYear(start, end);
      if (adv(input, 'inFifthYear240') === 'true') {
        eligible = true;
        years = Math.max(counted, 5);
        warnings.push({ level: 'warn', key: 'w.in.fifthYear240Applied', vars: { days: into } });
      } else {
        warnings.push({ level: 'info', key: 'w.in.fifthYear240', vars: { days: into } });
      }
    }
    if (!codes && type === 'fixedTerm' && completed < 5) warnings.push({ level: 'info', key: 'w.in.ftePreCodes' });
    const law = !codes ? 's. 4 Payment of Gratuity Act 1972' : fte ? 's. 53 CoSS 2020, s. 2(o) IR Code 2020, r. 33 SS (Central) Rules 2026' : 's. 53 Code on Social Security 2020';
    const base = { id: 'in.gratuity', category: 'severance' as const, legalName: 'Gratuity', law };
    if (!eligible) {
      concepts.push({ ...base, amount: '0.00', applies: false, tax: 'exempt', reason: { key: fte ? 'r.in.gratuityFteMin' : 'r.in.gratuityMinYears', vars: { min: minYears, years: ymd.years, months: ymd.months, days: ymd.days } } });
    } else {
      const raw = div(mul(mul(gratuityWages, V.gratuityDays!), years), V.gratuityDivisor!);
      const capped = min(raw, V.gratuityCap!);
      const cap = gt(raw, V.gratuityCap!) ? { key: 'cap.in.gratuity', vars: { cap: V.gratuityCap! }, uncapped: round(raw) } : undefined;
      const formulaVars = { wages: round(gratuityWages), years, completed, months: ymd.months, days: V.gratuityDays!, divisor: V.gratuityDivisor! };
      const forfeiture = type === 'misconduct' ? adv(input, 'inForfeiture') : 'none';
      let amount = round(capped);
      let formula = { key: 'f.in.gratuity', vars: formulaVars as Record<string, string | number> };
      if (forfeiture === 'partial') {
        const lost = min(big(adv(input, 'inForfeitAmount') || '0'), capped);
        amount = round(sub(capped, lost));
        formula = { key: 'f.in.gratuityForfeit', vars: { ...formulaVars, gratuity: round(capped), forfeited: round(lost) } };
      }
      if (forfeiture === 'full' || !gt(amount, 0)) {
        concepts.push({ ...base, amount: '0.00', applies: false, tax: 'exempt', formula, ...(cap ? { cap } : {}), reason: { key: 'r.in.gratuityForfeited', vars: { gratuity: round(capped) } } });
      } else {
        // Exención: lo que da la fórmula de la PGA (art. 4(2) y (3)) con básico + DA, con tope de 20 lakh.
        const pgaAmount = div(mul(mul(basicDa, V.gratuityDays!), years), V.gratuityDivisor!);
        const exemptR = round(min(min(amount, V.taxGratuityCap!), pgaAmount));
        const full = gte(exemptR, amount);
        const sec = secOf('s. 10(10)(ii) Income-tax Act 1961', 's. 19(1) Table item 5 Income-tax Act 2025');
        if (!full) warnings.push({ level: 'info', key: 'w.in.gratuityTaxMismatch' });
        concepts.push({
          ...base, amount, applies: true, tax: full ? 'exempt' : 'partial', formula, ...(cap ? { cap } : {}),
          taxNote: { key: full ? 'tax.in.gratuityExempt' : 'tax.in.gratuityPartial', vars: { exempt: exemptR, taxable: round(sub(amount, exemptR)), cap: V.taxGratuityCap!, sec } },
        });
        warnings.push({ level: 'info', key: 'w.in.gratuityScope' });
      }
    }
  }

  /* 5. Retrenchment compensation y 6. Worker Re-skilling Fund */
  {
    const law = codes ? 's. 70(b) IR Code 2020' : 's. 25F(b) ID Act 1947';
    const base = { id: 'in.retrenchment', category: 'severance' as const, legalName: 'Retrenchment compensation', law, amount: '0.00', applies: false, tax: 'exempt' as const };
    if (type !== 'retrenchment') {
      const reasons: Record<string, string> = { resignation: 'r.in.noRetrenchResignation', retirement: 'r.in.noRetrenchRetirement', fixedTerm: 'r.in.noRetrenchFixedTerm' };
      concepts.push({ ...base, reason: { key: reasons[type] ?? 'r.in.noRetrenchMisconduct' } });
    } else {
      warnings.push({ level: 'info', key: 'w.in.retrenchPermission', vars: { threshold: V.permissionThreshold! } });
      if (!worker) {
        concepts.push({ ...base, reason: { key: 'r.in.notWorker', vars: { wage: V.workerWage! } } });
      } else if (completed < 1) {
        concepts.push({ ...base, reason: { key: 'r.in.retrenchMinYear' } });
        if (seniority.totalDays >= 240) warnings.push({ level: 'info', key: 'w.in.retrench240' });
      } else {
        const amount = round(div(mul(mul(averagePay, V.retrenchDays!), counted), V.gratuityDivisor!));
        const cap = V.taxRetrenchCap!;
        const full = !gt(amount, cap);
        const sec = secOf('s. 10(10B) Income-tax Act 1961', 's. 19(1) Table item 10 Income-tax Act 2025');
        concepts.push({
          ...base, amount, applies: true, tax: full ? 'exempt' : 'partial',
          formula: { key: 'f.in.retrenchment', vars: { pay: round(averagePay), years: counted, completed, months: ymd.months, days: V.retrenchDays!, divisor: V.gratuityDivisor! } },
          taxNote: { key: full ? 'tax.in.retrenchExempt' : 'tax.in.retrenchPartial', vars: { cap, taxable: round(max(ZERO, sub(amount, cap))), sec } },
        });
        warnings.push({ level: 'info', key: 'w.in.dayRate', vars: { divisor: V.gratuityDivisor! } });
      }
      const rBase = { id: 'in.reskilling', category: 'severance' as const, legalName: 'Worker Re-skilling Fund', law: 's. 83 IR Code 2020', amount: '0.00', applies: false, tax: 'conditional' as const };
      if (!codes) concepts.push({ ...rBase, reason: { key: 'r.in.reskillPreCodes' } });
      else if (!worker) concepts.push({ ...rBase, reason: { key: 'r.in.notWorker', vars: { wage: V.workerWage! } } });
      else {
        concepts.push({
          ...rBase, amount: round(div(mul(cw.wages, V.reskillDays!), V.gratuityDivisor!)), applies: true,
          formula: { key: 'f.in.reskilling', vars: { wages: round(cw.wages), days: V.reskillDays!, divisor: V.gratuityDivisor! } },
          taxNote: { key: 'tax.in.reskilling' },
        });
        warnings.push({ level: 'info', key: 'w.in.reskillingFund' });
      }
    }
  }

  if (type === 'resignation') warnings.push({ level: 'info', key: 'w.in.mutualSeparation', vars: { vrsCap: V.taxVrsCap! } });
  if (type === 'misconduct') warnings.push({ level: 'warn', key: 'w.in.forfeiture' });

  /* ---- totales ---- */
  const applied = concepts.filter((c) => c.applies);
  const gross = sum(applied.map((c) => c.amount));

  /* ---- deducciones ---- */
  const deductions: Concept[] = [];
  {
    const mode = adv(input, 'inEpf');
    if (mode !== 'none') {
      const earned = div(mul(epfWages, monthDays), dim);
      const ceiling = big(V.epfCeiling!);
      const capped = mode === 'ceiling' && gt(earned, ceiling);
      const epfBase = capped ? ceiling : earned;
      const amount = round(pct(epfBase, V.epfRate!));
      if (gt(amount, 0)) {
        deductions.push({
          id: 'in.epf', category: 'deduction', amount, applies: true, law: codes ? 's. 16 Code on Social Security 2020' : 's. 6 EPF Act 1952', tax: 'none',
          formula: { key: 'f.in.epf', vars: { base: round(epfBase), rate: V.epfRate! } },
          ...(capped ? { cap: { key: 'cap.in.epfCeiling', vars: { ceiling: V.epfCeiling! }, uncapped: round(pct(earned, V.epfRate!)) } } : {}),
        });
      }
    }
  }
  deductions.push(...recoveries);

  // Base de la retención: todo lo que tributa como salario más la parte no exenta de gratuity, vacaciones y retrenchment.
  // El abono del Re-skilling Fund lo paga el fondo público, no el empleador: no entra en la retención estimada.
  const taxableBase = sum(applied.map((c) => {
    if (c.tax === 'taxable') return big(c.amount);
    if (c.tax === 'partial') return big(String(c.taxNote?.vars?.taxable ?? '0'));
    return ZERO;
  }));
  const tdsRaw = adv(input, 'inTds');
  const tds = tdsRaw !== '' ? Number(tdsRaw) : null;
  let net: string | null = null;
  let netNote: Result['netNote'];
  if (tds !== null && tds >= 0) {
    deductions.push({
      id: 'in.tds', category: 'deduction', amount: round(pct(taxableBase, tds)), applies: true, law: ita25 ? 's. 392 Income-tax Act 2025' : 's. 192 Income-tax Act 1961', tax: 'none',
      formula: { key: 'f.in.tds', vars: { base: taxableBase, rate: tds } },
    });
  } else {
    netNote = { key: 'net.in.needTds' };
  }
  const deducted = sum(deductions.map((d) => d.amount));
  if (tds !== null && tds >= 0) net = round(sub(gross, deducted));

  return { country: 'IN', type, currency: 'INR', seniority, concepts, deductions, gross, deducted, net, netNote, warnings, params, rules };
}
