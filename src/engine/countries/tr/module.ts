/* Türkiye: kıdem tazminatı, ihbar tazminatı y liquidación final.
   Art. 14 de la Ley 1475 (sigue vigente por el art. 120 y el provisional 6 de la Ley 4857), Ley 4857 (İş Kanunu),
   Ley 193 del impuesto sobre la renta (GVK), Ley 488 del impuesto de timbre (DVK) y Ley 5510 de la Seguridad Social.

   Criterios aplicados (ver también los avisos que ve el usuario):
   · Salario mensual bruto; salario diario = mensual / 30 («30 günlük ücret» del art. 14 L. 1475 y práctica del Yargıtay).
     Si llega un salario anual (enlaces antiguos) se divide entre 12.
   · Kıdem: 30 días de salario por año completo y la fracción en proporción (meses / 12 + días / 365), solo con al menos
     un año de servicio. La base es el salario «giydirilmiş»: salario más las ayudas regulares en dinero o en especie
     (art. 14 L. 1475, párrafo 11; ÇSGB, preguntas 4, 43 y 44). Cada año está topado por el tope vigente el día de la baja.
   · Tipos con kıdem: despido sin falta grave del art. 25/II; dimisión por causa justificada del art. 24; dimisión por
     servicio militar, jubilación, años de seguro y días cotizados sin la edad, o de la trabajadora en el año siguiente a su
     boda («evlendiği tarihten itibaren bir yıl içerisinde»). No se modelan otros dos supuestos del art. 14: el fallecimiento
     del trabajador (la kıdem se paga a los herederos) y el despido inmediato del art. 25/I, III o IV (salud, fuerza mayor,
     detención), que da kıdem pero no preaviso.
   · Contrato temporal (art. 11): según el Pleno civil del Yargıtay (HGK 30-5-2014, E. 2014/22-391, K. 2014/710) no hay
     kıdem si el contrato termina solo al llegar su fecha; sí la hay si antes la empresa anunció que no lo renovaría sin
     causa justificada (HGK 26-11-2014, E. 2013/22-1443, K. 2014/958). Por defecto se supone lo primero, con aviso.
   · Ikale (mutuo acuerdo): por regla general no da kıdem ni preaviso (Yargıtay 9. HD 25-5-2011, E. 2010/1650,
     K. 2011/15378). Si la propuesta vino de la empresa, el tribunal exige un beneficio razonable («makul yarar»,
     Yargıtay 22. HD 14-1-2014, E. 2013/37017, K. 2014/196): el aviso muestra lo que serían la kıdem y el preaviso.
   · İhbar (art. 17): 2 semanas con menos de 6 meses, 4 desde 6 meses, 6 desde año y medio hasta 3 años incluidos y 8 con
     más de 3 años, con el salario giydirilmiş (último párrafo del art. 17). Solo en el despido de un contrato indefinido sin
     preaviso trabajado. Justo en el año y medio la ley dice «hasta» y «desde» a la vez: se aplica el tramo superior
     (interpretación a favor del trabajador) con un aviso.
   · Vacaciones no disfrutadas (art. 59): días × salario diario sin ayudas (art. 57, que remite al art. 50; ÇSGB, pregunta 150).
   · Cotizaciones del trabajador (art. 80-82 L. 5510): 14 % + 1 % de desempleo sobre el salario del último mes y las
     vacaciones pagadas, con la base máxima diaria por los días cotizados del mes. Kıdem e ihbar no cotizan (art. 80.b).
   · Impuesto de timbre (DVK, tabla (1) IV-1-b): 0,759 % de la kıdem y de los pagos salariales. Los pagos salariales están
     exentos por la parte que corresponde al salario mínimo bruto del mes (tabla (2) IV-34): se aplica una vez, en el mes
     de la baja. La kıdem legal no tiene esa exención porque no es salario (art. 25/7 GVK).
   · Impuesto sobre la renta: la kıdem legal está exenta (art. 25/7.a GVK). El preaviso, las vacaciones y el salario
     tributan como salario (art. 61). El impuesto depende de la base acumulada del año, que no conocemos: el usuario indica
     su tramo (15-40 %) y se resta la exención del salario mínimo del mes de la baja (art. 23/18), calculada con la tarifa
     del art. 103 sobre la base acumulada del salario mínimo desde enero. Sin tramo, el neto queda sin estimar. */
import type { CalcInput, Concept, CountryModule, ISODate, ParamSet, Result, RuleVersion, Warning } from '../../types';
import * as D from '../../dates';
import { big, div, mul, add, sub, max, min, round, sum, pct, gt, lt, ZERO, type Num } from '../../money';
import { TR_PARAMS } from './params';

type B = ReturnType<typeof big>;

export const TR: CountryModule = {
  code: 'TR',
  currency: 'TRY',
  officialLanguage: 'tr',
  paymentName: 'Kıdem ve ihbar tazminatı',
  salaryUnits: ['month'],
  terminationTypes: [
    { id: 'isverenFesih', initiator: 'employer', legalName: 'İşverenin haklı neden olmadan feshi', law: 'art. 17 İş K. 4857 · art. 14 İş K. 1475', severance: true, art: 'scales' },
    { id: 'isciHakliFesih', initiator: 'employee', legalName: 'İşçinin haklı nedenle derhal feshi', law: 'art. 24 İş K. 4857 · art. 14 İş K. 1475', severance: true, art: 'scales' },
    { id: 'belirliSureli', initiator: 'expiry', legalName: 'Belirli süreli iş sözleşmesinin sona ermesi', law: 'art. 11 İş K. 4857 · art. 14 İş K. 1475', severance: false, art: 'hourglass' },
    { id: 'istifa', initiator: 'employee', legalName: 'İstifa', law: 'art. 17 İş K. 4857 · art. 14 İş K. 1475', severance: false, art: 'door' },
    { id: 'ikale', initiator: 'mutual', legalName: 'İkale (karşılıklı anlaşma ile sona erme)', law: 'art. 25/7-b GVK · Yargıtay 9. HD 2010/1650', severance: false, art: 'signature' },
    { id: 'hakliNedenFesih', initiator: 'employer', legalName: 'İşverenin ahlak ve iyi niyet kurallarına aykırılık nedeniyle derhal feshi', law: 'art. 25/II İş K. 4857', severance: false, art: 'gavel' },
  ],
  fields: [
    { id: 'trExtras', kind: 'number', default: '0', min: 0, max: 5000000, unit: 'currency' },
    { id: 'trNoticeGiven', kind: 'boolean', default: 'false', showIf: (i) => i.type === 'isverenFesih' },
    { id: 'trResignReason', kind: 'select', default: 'none', options: ['none', 'military', 'retirement', 'insurance', 'marriage'], showIf: (i) => i.type === 'istifa' },
    { id: 'trNonRenewal', kind: 'select', default: 'auto', options: ['auto', 'employer', 'employee'], showIf: (i) => i.type === 'belirliSureli' },
    { id: 'trLeaveDays', kind: 'integer', default: '0', min: 0, max: 600, unit: 'days' },
    { id: 'trUnpaidDays', kind: 'integer', default: '', min: 0, max: 30, unit: 'days' },
    { id: 'trTaxRate', kind: 'percent', default: '', min: 0, max: 40, unit: 'percent' },
  ],
  params: TR_PARAMS,
  ruleVersions: [{ id: 'TR-4857', validFrom: '2003-06-10', law: '4857 sayılı İş Kanunu y art. 14 de la Ley 1475' }],
  calculate,
};

const adv = (i: CalcInput, id: string): string => {
  const v = i.advanced[id];
  if (v !== undefined && v !== '') return v;
  return TR.fields.find((f) => f.id === id)?.default ?? '';
};

/** Días del último mes que se pagan: del día 1 (o del de alta) al de baja. El mes completo cuenta 30 días. */
export function lastMonthDays(start: ISODate, end: ISODate): number {
  const s = D.parse(start), e = D.parse(end);
  const fromDay = s.y === e.y && s.m === e.m ? s.d : 1;
  if (fromDay === 1 && e.d === D.daysInMonth(e.y, e.m)) return 30;
  return Math.min(30, e.d - fromDay + 1);
}

/** Semanas de preaviso del art. 17 según la antigüedad. `boundary` marca el año y medio exacto (texto ambiguo). */
export function noticeWeeks(start: ISODate, end: ISODate): { weeks: number; boundary: boolean } {
  const { years, months, days } = D.diffYMD(start, end);
  const m = years * 12 + months;
  if (m < 6) return { weeks: 2, boundary: false }; // «altı aydan az»
  if (m < 18) return { weeks: 4, boundary: false }; // «altı aydan birbuçuk yıla kadar»
  if (m < 36 || (m === 36 && days === 0)) return { weeks: 6, boundary: m === 18 && days === 0 }; // «birbuçuk yıldan üç yıla kadar»
  return { weeks: 8, boundary: false }; // «üç yıldan fazla»
}

/** Días mínimos de vacaciones que genera el último año de servicio completo (art. 53). */
export function leaveEntitlement(completedYears: number): number {
  if (completedYears < 1) return 0;
  if (completedYears <= 5) return 14;
  if (completedYears < 15) return 20;
  return 26;
}

/** Impuesto de la tarifa del art. 103 GVK (rentas del trabajo) sobre una base acumulada. */
export function incomeTax(V: Record<string, string>, base: Num): B {
  const x = big(base);
  if (!gt(x, 0)) return ZERO;
  const limits = [V.taxLimit1!, V.taxLimit2!, V.taxLimit3!, V.taxLimit4!];
  const rates = [V.taxRate1!, V.taxRate2!, V.taxRate3!, V.taxRate4!, V.taxRate5!];
  let tax = ZERO, prev: B = ZERO;
  for (let i = 0; i < rates.length; i++) {
    const upper = i < limits.length ? big(limits[i]!) : null;
    if (upper && gt(x, upper)) {
      tax = add(tax, pct(sub(upper, prev), rates[i]!));
      prev = upper;
    } else {
      tax = add(tax, pct(sub(x, prev), rates[i]!));
      break;
    }
  }
  return tax;
}

/** Exención del salario mínimo en el impuesto sobre la renta del mes `month` (art. 23/18 GVK): impuesto que correspondería
    al salario mínimo neto de cotizaciones de ese mes, con la base acumulada del salario mínimo desde enero. */
export function minWageTaxExemption(V: Record<string, string>, month: number): { base: string; tax: string } {
  const mw = big(V.minWage!);
  const base = sub(sub(mw, round(pct(mw, V.sgkWorker!))), round(pct(mw, V.unemploymentWorker!)));
  const before = mul(base, month - 1);
  return { base: round(base), tax: round(sub(incomeTax(V, add(before, base)), incomeTax(V, before))) };
}

/** Clave del motivo por el que no hay kıdem en este tipo, o `null` si el tipo la genera (falta comprobar el año). */
function kidemBlocked(input: CalcInput): string | null {
  switch (input.type) {
    case 'isverenFesih':
    case 'isciHakliFesih':
      return null;
    case 'istifa':
      return adv(input, 'trResignReason') === 'none' ? 'r.tr.noKidemResign' : null;
    case 'belirliSureli': {
      const who = adv(input, 'trNonRenewal');
      return who === 'employer' ? null : who === 'employee' ? 'r.tr.noKidemExpiryEmployee' : 'r.tr.noKidemExpiry';
    }
    case 'ikale':
      return 'r.tr.noKidemMutual';
    default:
      return 'r.tr.noKidemJust';
  }
}

function calculate(input: CalcInput, params: ParamSet, rules: RuleVersion): Result {
  const V = params.values;
  const { start, end, type } = input;
  const warnings: Warning[] = [];

  /* ---- salario ---- */
  const monthly = input.salaryUnit === 'year' ? div(input.salary, 12) : big(input.salary);
  const extras = big(adv(input, 'trExtras') || '0');
  const dressed = add(monthly, extras); // salario giydirilmiş (art. 14 L. 1475 y art. 17 İş K.)
  const daily = div(monthly, 30);
  const dressedDaily = div(dressed, 30);
  if (lt(monthly, V.minWage!)) warnings.push({ level: 'warn', key: 'w.tr.belowMinWage', vars: { min: V.minWage! } });

  /* ---- antigüedad ---- */
  const ymd = D.diffYMD(start, end);
  const seniority = { ...ymd, totalDays: D.daysInclusive(start, end) };
  const concepts: Concept[] = [];

  /* 1. Salario de los días trabajados del último mes (art. 32 İş K.) */
  const monthDays = lastMonthDays(start, end);
  const unpaidRaw = adv(input, 'trUnpaidDays');
  const unpaidDays = unpaidRaw !== '' ? Math.min(30, Math.max(0, Math.round(Number(unpaidRaw)))) : monthDays;
  const salaryAmount = round(mul(daily, unpaidDays));
  concepts.push({
    id: 'tr.salaryPending', category: 'salary', amount: unpaidDays > 0 ? salaryAmount : '0.00', applies: unpaidDays > 0,
    law: 'art. 32 İş K. 4857', tax: 'taxable', legalName: 'Son ay ücreti',
    formula: { key: 'f.tr.salaryPending', vars: { monthly: round(monthly), daily: round(daily), days: unpaidDays } },
    ...(unpaidDays > 0 ? {} : { reason: { key: 'r.tr.salaryPaid' } }),
  });

  /* 2. Vacaciones no disfrutadas (art. 59 İş K.), con el salario sin ayudas (art. 57 y 50) */
  const leaveDays = Math.max(0, Math.round(Number(adv(input, 'trLeaveDays')) || 0));
  const leaveAmount = round(mul(daily, leaveDays));
  concepts.push({
    id: 'tr.leavePay', category: 'vacation', amount: leaveDays > 0 ? leaveAmount : '0.00', applies: leaveDays > 0,
    law: 'arts. 53, 57, 59 İş K. 4857', tax: 'taxable', legalName: 'Kullanılmayan yıllık izin ücreti',
    formula: { key: 'f.tr.leavePay', vars: { days: leaveDays, daily: round(daily) } },
    ...(leaveDays > 0 ? {} : { reason: { key: 'r.tr.noLeaveDays' } }),
  });
  if (leaveDays === 0 && ymd.years >= 1) warnings.push({ level: 'info', key: 'w.tr.leaveUnknown', vars: { days: leaveEntitlement(ymd.years) } });

  /* 3. Preaviso no concedido (ihbar tazminatı, art. 17 İş K.) */
  const { weeks, boundary } = noticeWeeks(start, end);
  const noticeDays = weeks * 7;
  const noticeFull = round(mul(dressedDaily, noticeDays));
  const noticeFormula = { key: 'f.tr.notice', vars: { weeks, days: noticeDays, daily: round(dressedDaily), wage: round(dressed) } };
  {
    const base = { id: 'tr.notice', category: 'notice' as const, law: 'art. 17 İş K. 4857', legalName: 'İhbar tazminatı' };
    if (type === 'isverenFesih') {
      const given = adv(input, 'trNoticeGiven') === 'true';
      concepts.push(given
        ? { ...base, amount: '0.00', applies: false, tax: 'none', formula: noticeFormula, reason: { key: 'r.tr.noticeGiven', vars: { weeks } } }
        : { ...base, amount: noticeFull, applies: true, tax: 'taxedOnly', formula: noticeFormula, taxNote: { key: 'tax.tr.notice' } });
      if (!given && boundary) warnings.push({ level: 'info', key: 'w.tr.noticeBoundary', vars: { weeks } });
    } else {
      const reason = { hakliNedenFesih: 'r.tr.noNoticeJust', isciHakliFesih: 'r.tr.noNoticeEmployee', istifa: 'r.tr.noNoticeResign', ikale: 'r.tr.noNoticeMutual', belirliSureli: 'r.tr.noNoticeExpiry' }[type] ?? 'r.tr.noNoticeJust';
      concepts.push({ ...base, amount: '0.00', applies: false, tax: 'none', reason: { key: reason } });
    }
  }

  /* 4. Indemnización por antigüedad (kıdem tazminatı, art. 14 L. 1475) */
  const factor = add(add(ymd.years, div(ymd.months, 12)), div(ymd.days, 365));
  const cap = big(V.kidemCap!);
  const perYear = min(dressed, cap);
  const kidemFull = round(mul(perYear, factor));
  {
    const base = { id: 'tr.kidem', category: 'severance' as const, law: 'art. 14 İş K. 1475', legalName: 'Kıdem tazminatı' };
    const blocked = kidemBlocked(input) ?? (ymd.years < 1 ? 'r.tr.kidemUnderYear' : null);
    if (blocked) {
      concepts.push({ ...base, amount: '0.00', applies: false, tax: 'none', reason: { key: blocked } });
    } else {
      concepts.push({
        ...base, amount: kidemFull, applies: true, tax: 'exempt', taxNote: { key: 'tax.tr.kidem' },
        formula: { key: 'f.tr.kidem', vars: { base: round(perYear), factor: round(factor, 4), years: ymd.years, months: ymd.months, days: ymd.days } },
        ...(gt(dressed, cap) ? { cap: { key: 'cap.tr.kidem', vars: { cap: V.kidemCap!, from: params.validFrom }, uncapped: round(mul(dressed, factor)) } } : {}),
      });
    }
  }

  /* ---- totales ---- */
  const applied = concepts.filter((c) => c.applies);
  const gross = sum(applied.map((c) => c.amount));
  const amountOf = (id: string) => big(applied.find((c) => c.id === id)?.amount ?? '0');
  const salaryPaid = amountOf('tr.salaryPending');
  const leavePaid = amountOf('tr.leavePay');
  const noticePaid = amountOf('tr.notice');
  const kidemPaid = amountOf('tr.kidem');

  /* ---- cotizaciones del trabajador (arts. 80-82 L. 5510; art. 49 L. 4447) ----
     Salario del último mes y vacaciones pagadas, con la base máxima diaria por los días cotizados de ese mes. */
  const deductions: Concept[] = [];
  const ceilingDaily = round(mul(div(V.minWage!, 30), V.ssCeilingMultiplier!));
  const sgkUncapped = add(salaryPaid, leavePaid);
  const sgkCap = mul(ceilingDaily, monthDays);
  const sgkBase = min(sgkUncapped, sgkCap);
  const capped = gt(sgkUncapped, sgkCap);
  let sgk = ZERO, unemployment = ZERO;
  if (gt(sgkBase, 0)) {
    sgk = big(round(pct(sgkBase, V.sgkWorker!)));
    unemployment = big(round(pct(sgkBase, V.unemploymentWorker!)));
    const capInfo = (rate: string) => (capped ? { cap: { key: 'cap.tr.sgk', vars: { daily: ceilingDaily, days: monthDays }, uncapped: round(pct(sgkUncapped, rate)) } } : {});
    deductions.push({
      id: 'tr.sgk', category: 'deduction', amount: round(sgk), applies: true, law: 'arts. 80-82 L. 5510', tax: 'none', legalName: 'SGK işçi primi',
      formula: { key: 'f.tr.sgk', vars: { salary: round(salaryPaid), leave: round(leavePaid), base: round(sgkBase), rate: V.sgkWorker! } },
      ...capInfo(V.sgkWorker!),
    });
    deductions.push({
      id: 'tr.unemployment', category: 'deduction', amount: round(unemployment), applies: true, law: 'art. 49 L. 4447', tax: 'none', legalName: 'İşsizlik sigortası işçi primi',
      formula: { key: 'f.tr.unemployment', vars: { base: round(sgkBase), rate: V.unemploymentWorker! } },
      ...capInfo(V.unemploymentWorker!),
    });
  }

  /* ---- impuesto de timbre (DVK): kıdem completa; pagos salariales menos el salario mínimo bruto del mes ---- */
  const wages = add(add(salaryPaid, leavePaid), noticePaid);
  const stampExempt = min(wages, V.minWage!);
  const stamp = round(add(pct(kidemPaid, V.stampRate!), pct(sub(wages, stampExempt), V.stampRate!)));
  if (gt(stamp, 0)) {
    deductions.push({
      id: 'tr.stamp', category: 'deduction', amount: stamp, applies: true, law: 'DVK 488: tablo (1) IV-1-b, tablo (2) IV-34', tax: 'none', legalName: 'Damga vergisi',
      formula: { key: 'f.tr.stamp', vars: { kidem: round(kidemPaid), wages: round(wages), exempt: round(stampExempt), rate: V.stampRate! } },
    });
  }
  if (gt(wages, 0)) warnings.push({ level: 'info', key: 'w.tr.minWageExemption', vars: { min: V.minWage! } });

  /* ---- impuesto sobre la renta (solo si el usuario indica su tramo) ---- */
  const rateRaw = adv(input, 'trTaxRate');
  let net: string | null = null;
  let netNote: Result['netNote'];
  if (rateRaw !== '' && Number(rateRaw) >= 0) {
    // Base: salario y vacaciones menos sus cotizaciones, más el preaviso (que no cotiza). La kıdem legal está exenta (art. 25/7.a).
    const taxBase = max(ZERO, add(sub(sub(add(salaryPaid, leavePaid), sgk), unemployment), noticePaid));
    const grossTax = big(round(pct(taxBase, rateRaw)));
    const ex = minWageTaxExemption(V, D.month(end));
    const exemption = min(grossTax, ex.tax);
    deductions.push({
      id: 'tr.incomeTax', category: 'deduction', amount: round(sub(grossTax, exemption)), applies: true, law: 'GVK 193: arts. 23/18, 25/7, 61, 103', tax: 'none', legalName: 'Gelir vergisi',
      formula: { key: 'f.tr.incomeTax', vars: { base: round(taxBase), rate: rateRaw, gross: round(grossTax), exemption: round(exemption) } },
    });
  } else {
    netNote = { key: 'net.tr.needTax' };
  }
  const deducted = sum(deductions.map((d) => d.amount));
  if (!netNote) net = round(sub(gross, deducted));

  /* ---- avisos por tipo ---- */
  switch (type) {
    case 'isverenFesih':
      warnings.push({ level: 'info', key: 'w.tr.reinstatement' });
      if (ymd.years === 0 && (ymd.months < 2 || (ymd.months === 2 && ymd.days === 0))) warnings.push({ level: 'info', key: 'w.tr.trialPeriod' });
      break;
    case 'isciHakliFesih':
      warnings.push({ level: 'info', key: 'w.tr.employeeJust' });
      break;
    case 'istifa':
      warnings.push({ level: 'info', key: adv(input, 'trResignReason') === 'none' ? 'w.tr.resignNotice' : 'w.tr.resignSpecial' });
      break;
    case 'belirliSureli':
      warnings.push({ level: 'info', key: 'w.tr.expiryNote' });
      break;
    case 'ikale': {
      // Referencia para negociar: lo que serían la kıdem y el preaviso en un despido sin falta grave.
      const kidemRef = ymd.years >= 1 ? kidemFull : '0.00';
      warnings.push({ level: 'info', key: 'w.tr.mutualNote', vars: { kidem: kidemRef, notice: noticeFull } });
      break;
    }
    default:
      warnings.push({ level: 'info', key: 'w.tr.justNote' });
  }

  return { country: 'TR', type, currency: 'TRY', seniority, concepts, deductions, gross, deducted, net, netNote, warnings, params, rules };
}
