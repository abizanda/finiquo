/* España: finiquito + indemnización. Estatuto de los Trabajadores (RDL 2/2015) y Ley 35/2006 del IRPF. */
import type { CalcInput, Concept, CountryModule, ParamSet, Result, RuleVersion, Warning } from '../../types';
import * as D from '../../dates';
import { big, div, mul, add, sub, max, min, round, sum, pct, gt, ZERO } from '../../money';
import { ES_PARAMS } from './params';

const REFORM_2012 = '2012-02-12'; // Ley 3/2012: de 45 a 33 días por año en el despido improcedente

export const ES: CountryModule = {
  code: 'ES',
  currency: 'EUR',
  officialLanguage: 'es',
  paymentName: 'Finiquito e indemnización',
  terminationTypes: [
    { id: 'improcedente', initiator: 'employer', legalName: 'Despido improcedente', law: 'art. 56 ET', severance: true, art: 'scales' },
    { id: 'objetivo', initiator: 'employer', legalName: 'Despido objetivo o colectivo', law: 'arts. 51-53 ET', severance: true, art: 'chart' },
    { id: 'temporal', initiator: 'expiry', legalName: 'Fin de contrato temporal', law: 'art. 49.1.c ET', severance: true, art: 'hourglass' },
    { id: 'disciplinario', initiator: 'employer', legalName: 'Despido disciplinario procedente', law: 'arts. 54-55 ET', severance: false, art: 'gavel' },
    { id: 'dimision', initiator: 'employee', legalName: 'Dimisión', law: 'art. 49.1.d ET', severance: false, art: 'door' },
    { id: 'mutuo', initiator: 'mutual', legalName: 'Mutuo acuerdo', law: 'art. 49.1.a ET', severance: false, art: 'signature' },
  ],
  fields: [
    { id: 'pagas', kind: 'select', default: '14', options: ['14', '12'] },
    { id: 'prorrata', kind: 'boolean', default: 'false', showIf: (i) => (i.advanced.pagas ?? '14') === '14' },
    { id: 'extraAccrual', kind: 'select', default: 'semester', options: ['semester', 'annual'], showIf: (i) => (i.advanced.pagas ?? '14') === '14' && i.advanced.prorrata !== 'true' },
    { id: 'vacationDays', kind: 'integer', default: '30', min: 20, max: 60, unit: 'days' },
    { id: 'vacationTaken', kind: 'integer', default: '0', min: 0, max: 60, unit: 'days' },
    { id: 'noticeGiven', kind: 'boolean', default: 'true', showIf: (i) => i.type === 'objetivo' },
    { id: 'irpf', kind: 'percent', default: '', min: 0, max: 47, unit: 'percent' },
  ],
  params: ES_PARAMS,
  ruleVersions: [{ id: 'ES-ET-2015', validFrom: '2015-11-13', law: 'Real Decreto Legislativo 2/2015' }],
  calculate,
};

const adv = (i: CalcInput, id: string): string => {
  const v = i.advanced[id];
  if (v !== undefined && v !== '') return v;
  return ES.fields.find((f) => f.id === id)?.default ?? '';
};

function calculate(input: CalcInput, params: ParamSet, rules: RuleVersion): Result {
  const V = params.values;
  const { start, end, type } = input;
  const warnings: Warning[] = [];

  /* ---- bases salariales ---- */
  const pagas = adv(input, 'pagas') === '12' ? 12 : 14;
  const prorrata = pagas === 12 || adv(input, 'prorrata') === 'true';
  // Mensualidad que se cobra en un mes normal: con 14 pagas sin prorratear, anual/14; si no, anual/12.
  const monthsPaid = prorrata ? 12 : pagas;
  const annual = input.salaryUnit === 'year' ? big(input.salary) : mul(input.salary, monthsPaid);
  const monthly = div(annual, monthsPaid);
  const daily = div(annual, 365); // salario diario a efectos de indemnización y vacaciones

  if (gt(V.smiAnnual!, annual)) warnings.push({ level: 'warn', key: 'w.es.belowSmi', vars: { smi: V.smiMonthly!, smiAnnual: V.smiAnnual! } });

  /* ---- antigüedad ---- */
  const ymd = D.diffYMD(start, end);
  const seniority = { ...ymd, totalDays: D.daysInclusive(start, end) };
  const months = D.monthsCeil(start, end);

  const concepts: Concept[] = [];

  /* 1. Salario pendiente del mes de salida (parte proporcional del mes) */
  {
    const e = D.parse(end);
    const dim = D.daysInMonth(e.y, e.m);
    const fromDay = D.year(start) === e.y && D.month(start) === e.m ? D.day(start) : 1;
    const days = e.d - fromDay + 1;
    const amount = round(div(mul(monthly, days), dim));
    concepts.push({
      id: 'salaryPending', category: 'salary', amount, applies: true, law: 'art. 29 ET', tax: 'taxable',
      formula: { key: 'f.es.salaryPending', vars: { monthly: round(monthly), days, dim } },
    });
  }

  /* 2. Vacaciones devengadas y no disfrutadas (art. 38 ET) */
  let vacPendingDays = ZERO; // días que se liquidan; también fijan el tope de su cotización
  {
    const vacDays = Number(adv(input, 'vacationDays')) || 30;
    const taken = Number(adv(input, 'vacationTaken')) || 0;
    const y = D.year(end);
    const from = D.maxDate(start, D.firstOfYear(y));
    const worked = D.daysInclusive(from, end);
    const accrued = div(mul(vacDays, worked), D.daysInYear(y));
    const pending = max(ZERO, sub(accrued, taken));
    vacPendingDays = pending;
    const amount = round(mul(pending, daily));
    const applies = gt(pending, 0);
    concepts.push({
      id: 'vacation', category: 'vacation', amount: applies ? amount : '0.00', applies, law: 'art. 38 ET', tax: 'taxable',
      formula: { key: 'f.es.vacation', vars: { vacDays, worked, diy: D.daysInYear(y), accrued: round(accrued), taken, pending: round(pending), daily: round(daily) } },
      ...(applies ? {} : { reason: { key: 'r.es.vacationTaken', vars: { accrued: round(accrued), taken } } }),
    });
  }

  /* 3. Pagas extraordinarias no prorrateadas (art. 31 ET) */
  if (!prorrata) {
    const paga = div(annual, 14);
    const e = D.parse(end);
    const accrual = adv(input, 'extraAccrual') === 'annual' ? 'annual' : 'semester';
    let amount = ZERO;
    let vars: Record<string, string | number>;
    if (accrual === 'semester') {
      // La paga de verano se devenga de enero a junio y la de Navidad de julio a diciembre.
      const semStart = e.m <= 6 ? D.firstOfYear(e.y) : `${e.y}-07-01`;
      const semEnd = e.m <= 6 ? `${e.y}-06-30` : D.lastOfYear(e.y);
      const from = D.maxDate(start, semStart);
      const days = D.daysInclusive(from, end);
      const period = D.daysInclusive(semStart, semEnd);
      amount = div(mul(paga, days), period);
      vars = { paga: round(paga), days, period, which: e.m <= 6 ? 'summer' : 'christmas' };
    } else {
      // Devengo anual: la de verano de julio a junio y la de Navidad de enero a diciembre.
      const sumStart = e.m <= 6 ? `${e.y - 1}-07-01` : `${e.y}-07-01`;
      const sumEnd = e.m <= 6 ? `${e.y}-06-30` : `${e.y + 1}-06-30`;
      const d1 = D.daysInclusive(D.maxDate(start, sumStart), end), p1 = D.daysInclusive(sumStart, sumEnd);
      const d2 = D.daysInclusive(D.maxDate(start, D.firstOfYear(e.y)), end), p2 = D.daysInYear(e.y);
      amount = add(div(mul(paga, d1), p1), div(mul(paga, d2), p2));
      vars = { paga: round(paga), days1: d1, period1: p1, days2: d2, period2: p2 };
    }
    // Tributa en IRPF al cobrarse, pero a la Seguridad Social ya cotizó mes a mes por prorrata (art. 147.1 LGSS).
    concepts.push({
      id: 'extraPay', category: 'bonus', amount: round(amount), applies: true, law: 'art. 31 ET', tax: 'taxedOnly',
      legalName: 'Pagas extraordinarias', taxNote: { key: 'tax.es.extraProrataSS' },
      formula: { key: accrual === 'semester' ? 'f.es.extraPaySemester' : 'f.es.extraPayAnnual', vars },
    });
  } else {
    concepts.push({ id: 'extraPay', category: 'bonus', amount: '0.00', applies: false, law: 'art. 31 ET', tax: 'taxable', reason: { key: 'r.es.extraProrated' } });
  }

  /* 4. Preaviso de 15 días en el despido objetivo (art. 53.1.c ET) */
  if (type === 'objetivo') {
    const given = adv(input, 'noticeGiven') !== 'false';
    const amount = round(mul(daily, 15));
    concepts.push({
      id: 'noticePay', category: 'notice', amount: given ? '0.00' : amount, applies: !given, law: 'art. 53.1.c ET', tax: 'taxable',
      formula: { key: 'f.es.notice', vars: { days: 15, daily: round(daily) } },
      ...(given ? { reason: { key: 'r.es.noticeGiven' } } : {}),
    });
  }

  /* 5. Indemnización */
  concepts.push(severance(input, months, daily, V, warnings));

  /* ---- totales ---- */
  const applied = concepts.filter((c) => c.applies);
  const gross = sum(applied.map((c) => c.amount));
  const amountOf = (id: string) => big(applied.find((c) => c.id === id)?.amount ?? '0');
  // Base de IRPF: todo lo que no es indemnización, más la parte de indemnización que tributa.
  const salaryBase = sum(applied.filter((c) => c.category !== 'severance').map((c) => c.amount));
  const sev = applied.find((c) => c.category === 'severance');
  // Fin de contrato temporal: Hacienda no la considera exenta (DGT V1088-26). Despidos: exenta hasta 180 000 €.
  const taxableSeverance = !sev ? ZERO : type === 'temporal' ? big(sev.amount) : max(ZERO, sub(sev.amount, V.irpfExemptCap!));

  /* ---- Seguridad Social del trabajador (art. 147.1 LGSS) ----
     · Mes de la baja: salario de esos días con su prorrata de pagas extra (las pagas ya cotizaron mes a mes,
       así que la parte proporcional del finiquito no vuelve a cotizar; art. 1.1 de la Orden de cotización). Tope: base
       máxima mensual, proporcional a los días en alta si el mes no está completo (art. 17.2 de la Orden).
     · Preaviso no concedido en el despido objetivo: cotiza, con devengo en la fecha del cese y sin alargar el alta
       (TGSS, Boletín Noticias RED 08/2026 y 09/2026); por eso se suma al mes de la baja con el tope de ese mes.
     · Vacaciones no disfrutadas: cotización complementaria (L13) por sus días, que siguen a la baja, con el tope de los
       días que cubren (art. 147.1 LGSS y art. 30 de la Orden). Se usan los tipos y el tope del año de la baja aunque esos
       días caigan en enero del año siguiente: los de ese año aún no están publicados.
     · Lo que supera el tope paga la cuota de solidaridad (art. 19 bis y DT 42.ª LGSS); la indemnización legal no cotiza
       (art. 147.2.c LGSS). */
  const deductions: Concept[] = [];
  const temp = type === 'temporal';
  const unemployment = temp ? V.ssUnemploymentTemporary! : V.ssUnemploymentIndefinite!;
  const rate = add(add(add(V.ssCommon!, unemployment), V.ssTraining!), V.ssMei!);
  const maxMonth = big(V.ssMaxBaseMonthly!);
  const maxDay = div(maxMonth, 30);
  const periods = (() => {
    const e = D.parse(end);
    const dim = D.daysInMonth(e.y, e.m);
    const fromDay = D.year(start) === e.y && D.month(start) === e.m ? D.day(start) : 1;
    const altaDays = e.d - fromDay + 1;
    const monthPay = big(round(add(div(mul(div(annual, 12), altaDays), dim), amountOf('noticePay'))));
    const monthCap = altaDays === dim ? maxMonth : min(maxMonth, mul(maxDay, altaDays));
    return [
      { pay: monthPay, cap: monthCap },
      { pay: amountOf('vacation'), cap: mul(maxDay, vacPendingDays) },
    ];
  })();
  const ssUncapped = sum(periods.map((p) => p.pay));
  const ssBase = sum(periods.map((p) => min(p.pay, p.cap)));
  if (gt(ssUncapped, 0)) {
    const capped = gt(ssUncapped, ssBase);
    deductions.push({
      id: 'ssWorker', category: 'deduction', amount: round(pct(ssBase, rate)), applies: true, law: 'art. 147 LGSS y Orden de cotización', tax: 'none',
      formula: { key: 'f.es.ss', vars: { month: round(min(periods[0]!.pay, periods[0]!.cap)), vac: round(min(periods[1]!.pay, periods[1]!.cap)), base: ssBase, rate: rate.toString(), common: V.ssCommon!, unemployment, training: V.ssTraining!, mei: V.ssMei! } },
      ...(capped ? { cap: { key: 'cap.es.ssMax', vars: { max: V.ssMaxBaseMonthly! }, uncapped: round(pct(ssUncapped, rate)) } } : {}),
    });
  }
  {
    // Parte del trabajador: misma proporción que en contingencias comunes (4,70 de 28,30).
    const share = (total: string) => round(div(mul(total, V.ssCommon!), V.ssCommonTotal!));
    const r1 = share(V.ssSolidarity1!), r2 = share(V.ssSolidarity2!), r3 = share(V.ssSolidarity3!);
    let quota = ZERO, excess = ZERO;
    for (const p of periods) {
      const ex = max(ZERO, sub(p.pay, p.cap));
      if (!gt(ex, 0)) continue;
      excess = add(excess, ex);
      const t1 = mul(p.cap, '0.10'), t2 = mul(p.cap, '0.40'); // tramos: hasta +10 % y de +10 % a +50 % de la base máxima
      const a1 = min(ex, t1), a2 = min(max(ZERO, sub(ex, t1)), t2), a3 = max(ZERO, sub(ex, add(t1, t2)));
      quota = add(quota, add(add(pct(a1, r1), pct(a2, r2)), pct(a3, r3)));
    }
    if (gt(round(quota), 0)) {
      deductions.push({
        id: 'ssSolidarity', category: 'deduction', amount: round(quota), applies: true, law: 'art. 19 bis y DT 42.ª LGSS', tax: 'none',
        formula: { key: 'f.es.ssSolidarity', vars: { excess: round(excess), r1, r2, r3 } },
      });
    }
  }

  /* ---- IRPF (solo si el usuario indica su %) ---- */
  const irpfRaw = adv(input, 'irpf');
  const irpf = irpfRaw !== '' ? Number(irpfRaw) : null;
  let net: string | null = null;
  let netNote: Result['netNote'];
  if (irpf !== null && irpf >= 0) {
    const base = add(salaryBase, taxableSeverance);
    deductions.push({
      id: 'irpf', category: 'deduction', amount: round(pct(base, irpf)), applies: true, law: 'arts. 7.e y 17 LIRPF', tax: 'none',
      formula: { key: 'f.es.irpf', vars: { base: round(base), rate: irpf } },
    });
  } else {
    netNote = { key: 'net.es.needIrpf' };
  }
  const deducted = sum(deductions.map((d) => d.amount));
  if (irpf !== null && irpf >= 0) net = round(sub(gross, deducted));

  if (type === 'temporal') warnings.push({ level: 'info', key: 'w.es.temporalExclusions' });
  if (type === 'improcedente') warnings.push({ level: 'info', key: 'w.es.improcedenteNote' });
  if (type === 'mutuo') warnings.push({ level: 'info', key: 'w.es.mutualNote' });

  return { country: 'ES', type, currency: 'EUR', seniority, concepts, deductions, gross, deducted, net, netNote, warnings, params, rules };
}

/** Días por año de la indemnización por fin de contrato temporal según el año de celebración (DT 8.ª ET). */
function temporalDaysPerYear(start: string): number {
  const y = D.year(start);
  return y <= 2011 ? 8 : y >= 2015 ? 12 : y - 2003; // 2012 → 9, 2013 → 10, 2014 → 11
}

/** Indemnización por despido según el tipo. `months` = meses de servicio redondeados hacia arriba. */
function severance(input: CalcInput, months: number, daily: ReturnType<typeof big>, V: Record<string, string>, warnings: Warning[]): Concept {
  const base = { id: 'severance', category: 'severance' as const, legalName: 'Indemnización por despido' };
  const yearsTxt = round(div(months, 12));
  const exemptCap = V.irpfExemptCap!;
  const withTax = (c: Omit<Concept, 'tax'>): Concept => {
    // Fin de contrato temporal: la DGT (V1088-26) no la considera indemnización exenta del art. 7.e LIRPF.
    if (input.type === 'temporal') return { ...c, tax: 'taxable', taxNote: { key: 'tax.es.temporalTaxable' } };
    const over = gt(c.amount, exemptCap);
    // Despido improcedente: desde el 8-7-2012 solo está exenta si se reconoce en conciliación o en sentencia (art. 7.e LIRPF).
    if (input.type === 'improcedente') {
      return { ...c, tax: over ? 'partial' : 'conditional', taxNote: { key: over ? 'tax.es.severanceConciliationOver' : 'tax.es.severanceConciliation', vars: { cap: exemptCap } } };
    }
    return { ...c, tax: over ? 'partial' : 'exempt', ...(over ? { taxNote: { key: 'tax.es.severanceOver', vars: { cap: exemptCap } } } : {}) };
  };

  switch (input.type) {
    case 'improcedente': {
      const capDays = 720; // 24 mensualidades
      if (input.start < REFORM_2012) {
        // DT 11.ª ET: 45 días/año hasta el 11-2-2012 y 33 después; tope de 720 días salvo que el tramo antiguo ya lo supere (máx. 42 mensualidades).
        // Si el despido es anterior al 12-2-2012 solo hay tramo de 45 días, hasta la fecha de fin (antes salía un tramo de 33 negativo).
        const m1 = D.monthsCeil(input.start, D.minDate(input.end, '2012-02-11'));
        const m2 = input.end >= REFORM_2012 ? D.monthsCeil(REFORM_2012, input.end) : 0;
        const days1 = div(mul(45, m1), 12), days2 = div(mul(33, m2), 12);
        const total = add(days1, days2);
        const cap = gt(days1, capDays) ? min(days1, 1260) : big(capDays);
        const capped = min(total, cap);
        const amount = round(mul(capped, daily));
        warnings.push({ level: 'info', key: 'w.es.transitional' });
        return withTax({
          ...base, amount, applies: true, law: 'art. 56.1 y DT 11.ª ET',
          formula: { key: 'f.es.severanceTransitional', vars: { m1, m2, days1: round(days1), days2: round(days2), total: round(total), daily: round(daily) } },
          ...(gt(total, cap) ? { cap: { key: 'cap.es.days', vars: { days: round(cap, 0), months: gt(days1, capDays) ? 42 : 24 }, uncapped: round(mul(total, daily)) } } : {}),
        });
      }
      return perYear(33, capDays, 24, 'art. 56.1 ET');
    }
    case 'objetivo':
      return perYear(20, 360, 12, 'art. 53.1.b ET');
    case 'temporal': {
      // DT 8.ª ET: 8 días/año en contratos celebrados hasta 2011, 9 en 2012, 10 en 2013, 11 en 2014 y 12 desde el 1-1-2015.
      const dpy = temporalDaysPerYear(input.start);
      return perYear(dpy, null, null, dpy < 12 ? 'art. 49.1.c y DT 8.ª ET' : 'art. 49.1.c ET');
    }
    case 'disciplinario':
      return { ...base, amount: '0.00', applies: false, law: 'art. 55.7 ET', tax: 'none', reason: { key: 'r.es.noSeveranceDisciplinary' } };
    case 'dimision':
      return { ...base, amount: '0.00', applies: false, law: 'art. 49.1.d ET', tax: 'none', reason: { key: 'r.es.noSeveranceResignation' } };
    default:
      return { ...base, amount: '0.00', applies: false, law: 'art. 49.1.a ET', tax: 'none', reason: { key: 'r.es.noSeveranceMutual' } };
  }

  function perYear(daysPerYear: number, capDays: number | null, capMonths: number | null, law: string): Concept {
    const days = div(mul(daysPerYear, months), 12);
    const capped = capDays !== null ? min(days, capDays) : days;
    const amount = round(mul(capped, daily));
    return withTax({
      ...base, amount, applies: true, law,
      formula: { key: 'f.es.severance', vars: { daysPerYear, months, years: yearsTxt, days: round(days), daily: round(daily) } },
      ...(capDays !== null && gt(days, capDays) ? { cap: { key: 'cap.es.days', vars: { days: capDays, months: capMonths! }, uncapped: round(mul(days, daily)) } } : {}),
    });
  }
}
