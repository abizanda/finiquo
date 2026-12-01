/* México: finiquito y liquidación.
   Ley Federal del Trabajo (LFT), art. 123 apartado A fr. XXII de la Constitución (CPEUM),
   Ley del ISR (LISR) con su tarifa mensual del Anexo 8 de la RMF y Ley del Seguro Social (LSS).

   Criterios aplicados (ver también los avisos que ve el usuario):
   · Salario diario = sueldo mensual / 30 (art. 89, último párrafo, LFT). Si llega un salario anual se divide entre 12.
   · Finiquito (aguinaldo, vacaciones, prima vacacional, días pendientes) con el salario diario por cuota diaria.
   · Indemnizaciones (3 meses y 20 días por año) con salario diario integrado: cuota diaria + parte proporcional de
     aguinaldo y prima vacacional (arts. 84 y 89 LFT). Factor = 1 + (días de aguinaldo + días de vacaciones del año de
     servicio en curso × % de prima) / 365, el mismo que usa la calculadora oficial de los Centros de Conciliación
     (conciliacionlaboral.org.mx, CFCRL-CONACENTROS). Salario del día en que termina la relación (tesis reg. 2026782).
   · 3 meses de salario = 90 días de salario integrado (calculadora oficial).
   · 20 días por año (art. 50 fr. II): solo si el patrón se niega a reinstalar (art. 49 y 947) o si el trabajador
     rescinde por causa del patrón (art. 52). Jurisprudencia 4a./J. 15 (reg. 207990). En el despido injustificado es una
     opción avanzada (por defecto no), con aviso.
   · Prima de antigüedad (art. 162): 12 días por año con la cuota diaria, mínimo 1 y máximo 2 salarios mínimos de la zona
     (arts. 485 y 486), proporcional por fracción de año (jurisprudencia reg. 243040). Se paga en todo despido (justificado o
     no, 2a./J. 66/2020) y en la rescisión por el trabajador; en la renuncia solo con 15 años o más. En el mutuo
     consentimiento se trata como separación voluntaria (15 años). En la terminación de obra o tiempo determinado no: el
     art. 162 la reserva a los trabajadores de planta.
   · ISR: exenciones del art. 93 (aguinaldo 30 UMA, prima vacacional 15 UMA, separación 90 UMA por año). Retención estimada:
     tarifa mensual del art. 96 sobre la parte gravada del finiquito, menos el subsidio para el empleo si procede; pagos por
     separación con la tasa del ISR del último sueldo mensual ordinario (art. 96, antepenúltimo párrafo).
   · IMSS: cuotas obreras sobre los días de salario pendientes (salario base de cotización con el mismo factor, tope 25 UMA). */
import type { CalcInput, Concept, CountryModule, ISODate, ParamSet, Result, RuleVersion, Tax, Warning } from '../../types';
import * as D from '../../dates';
import { big, div, mul, add, sub, max, min, round, sum, pct, gt, gte, lt, ZERO, type Num } from '../../money';
import { MX_PARAMS } from './params';

type B = ReturnType<typeof big>;

export const MX: CountryModule = {
  code: 'MX',
  currency: 'MXN',
  officialLanguage: 'es',
  paymentName: 'Finiquito y liquidación',
  salaryUnits: ['month'],
  terminationTypes: [
    { id: 'injustificado', initiator: 'employer', legalName: 'Despido injustificado', law: 'arts. 48-50 LFT y art. 123 A fr. XXII CPEUM', severance: true, art: 'scales' },
    { id: 'rescision', initiator: 'employee', legalName: 'Rescisión por causa imputable al patrón', law: 'arts. 51 y 52 LFT', severance: true, art: 'scales' },
    { id: 'justificado', initiator: 'employer', legalName: 'Despido justificado', law: 'art. 47 LFT', severance: false, art: 'gavel' },
    { id: 'renuncia', initiator: 'employee', legalName: 'Renuncia voluntaria', law: 'art. 162 fr. III LFT', severance: false, art: 'door' },
    { id: 'mutuo', initiator: 'mutual', legalName: 'Terminación por mutuo consentimiento', law: 'art. 53 fr. I LFT', severance: false, art: 'signature' },
    { id: 'temporal', initiator: 'expiry', legalName: 'Terminación de obra o tiempo determinado', law: 'art. 53 fr. III y arts. 36-37 LFT', severance: false, art: 'hourglass' },
  ],
  fields: [
    { id: 'mxZone', kind: 'select', default: 'general', options: ['general', 'zlfn'] },
    { id: 'mxDaysPending', kind: 'integer', default: '', min: 0, max: 31, unit: 'days' },
    { id: 'mxVacationPending', kind: 'integer', default: '0', min: 0, max: 120, unit: 'days' },
    { id: 'mxAguinaldoDays', kind: 'integer', default: '15', min: 15, max: 365, unit: 'days' },
    { id: 'mxVacationPremium', kind: 'percent', default: '25', min: 25, max: 100, unit: 'percent' },
    { id: 'mx20Days', kind: 'boolean', default: 'false', showIf: (i) => i.type === 'injustificado' },
    { id: 'mxAguinaldoPaid', kind: 'boolean', default: 'false', showIf: (i) => /^\d{4}-12-\d{2}$/.test(i.end) },
  ],
  params: MX_PARAMS,
  // Reforma de "vacaciones dignas" (DOF 27-12-2022): nueva tabla del art. 76 desde el 1-1-2023.
  ruleVersions: [{ id: 'MX-LFT-2023', validFrom: '2023-01-01', law: 'Decreto DOF 27-12-2022 (arts. 76 y 78 LFT)' }],
  calculate,
};

const VACATION_REFORM = '2023-01-01';

const adv = (i: CalcInput, id: string): string => {
  const v = i.advanced[id];
  if (v !== undefined && v !== '') return v;
  return MX.fields.find((f) => f.id === id)?.default ?? '';
};

/** Días de vacaciones del año de servicio `n` (1 = primer año), art. 76 LFT reformado: 12, 14, 16, 18, 20 y,
    desde el sexto año, 2 días más por cada 5 años (22 de 6 a 10, 24 de 11 a 15…). */
export function vacationDays(n: number): number {
  if (n <= 5) return 10 + 2 * n;
  return 20 + 2 * Math.ceil((n - 5) / 5);
}

/** Aniversario `n` de la fecha de ingreso (si ingresó un 29 de febrero, en años no bisiestos es el 1 de marzo). */
function anniversary(start: ISODate, n: number): ISODate {
  const s = D.parse(start);
  const y = s.y + n;
  return s.d <= D.daysInMonth(y, s.m) ? D.iso({ y, m: s.m, d: s.d }) : D.iso({ y, m: s.m + 1, d: 1 });
}

/** Año de servicio en curso: años cumplidos, días trabajados del año en curso (con el día de fin) y su duración.
    Si el fin coincide con el último día de un año de servicio, ese año cuenta como en curso y completo (fracción 1),
    para que sus vacaciones no se pierdan al cumplirlo. */
export function serviceYear(start: ISODate, end: ISODate) {
  let done = D.diffYMD(start, end).years;
  let from = anniversary(start, done);
  let worked = D.daysInclusive(from, end);
  while (worked <= 0 && done > 0) {
    done -= 1;
    from = anniversary(start, done);
    worked = D.daysInclusive(from, end);
  }
  const period = D.dayNumber(anniversary(start, done + 1)) - D.dayNumber(from);
  const frac = div(worked, period);
  return { done, n: done + 1, from, worked, period, frac, years: add(done, frac) };
}

/** Impuesto de la tarifa mensual del art. 96 LISR para un ingreso del mes. */
export function isrTariff(V: Record<string, string>, income: Num): B {
  const x = big(income);
  if (!gt(x, 0)) return ZERO;
  let row = 1;
  for (let i = 1; V[`isr.${i}.lower`] !== undefined; i++) if (gte(x, V[`isr.${i}.lower`]!)) row = i;
  return add(V[`isr.${row}.fixed`]!, pct(sub(x, V[`isr.${row}.lower`]!), V[`isr.${row}.rate`]!));
}

function calculate(input: CalcInput, params: ParamSet, rules: RuleVersion): Result {
  const V = params.values;
  const { start, end, type } = input;
  const warnings: Warning[] = [];

  /* ---- salario ---- */
  const zone = adv(input, 'mxZone') === 'zlfn' ? 'zlfn' : 'general';
  const sm = big(zone === 'zlfn' ? V.smZlfn! : V.smGeneral!);
  const uma = big(V.umaDaily!);
  const monthly = input.salaryUnit === 'year' ? div(input.salary, 12) : big(input.salary);
  const daily = div(monthly, 30); // art. 89 LFT: el salario mensual se divide entre 30
  // Gana el salario mínimo si su sueldo no pasa del mínimo mensual que publica la CONASAMI (diario × 365 / 12).
  const minWage = !gt(monthly, round(div(mul(sm, 365), 12)));
  if (lt(daily, sm)) warnings.push({ level: 'warn', key: 'w.mx.belowMinWage', vars: { daily: round(daily), sm: round(sm) } });

  /* ---- antigüedad ---- */
  const ymd = D.diffYMD(start, end);
  const seniority = { ...ymd, totalDays: D.daysInclusive(start, end) };
  const sy = serviceYear(start, end);
  if (end < VACATION_REFORM) warnings.push({ level: 'info', key: 'w.mx.preReform' });

  const aguinaldoDays = Number(adv(input, 'mxAguinaldoDays')) || 15;
  const premiumPct = Number(adv(input, 'mxVacationPremium')) || 25;
  const entitled = vacationDays(sy.n);
  // Salario diario integrado (arts. 84 y 89 LFT) con aguinaldo y prima vacacional del año de servicio en curso.
  const factor = add(1, div(add(aguinaldoDays, pct(entitled, premiumPct)), 365));
  const sdi = mul(daily, factor);

  const concepts: Concept[] = [];

  /* 1. Salario de los días trabajados pendientes de pago */
  const pendingRaw = adv(input, 'mxDaysPending');
  const pendingDays = pendingRaw !== '' ? Number(pendingRaw) : autoPendingDays(start, end);
  {
    const applies = pendingDays > 0;
    concepts.push({
      id: 'mx.salaryPending', category: 'salary', amount: applies ? round(mul(daily, pendingDays)) : '0.00', applies, law: 'arts. 82, 88 y 89 LFT', tax: 'taxable',
      legalName: 'Salario devengado',
      formula: { key: 'f.mx.salaryPending', vars: { monthly: round(monthly), daily: round(daily), days: pendingDays } },
      ...(applies ? {} : { reason: { key: 'r.mx.salaryPaid' } }),
    });
  }

  /* 2. Vacaciones: parte proporcional del año de servicio en curso (art. 79) + días pendientes de años anteriores */
  const prevPending = Number(adv(input, 'mxVacationPending')) || 0;
  const propDays = mul(entitled, sy.frac);
  const vacDays = add(propDays, prevPending);
  const vacation = round(mul(vacDays, daily));
  concepts.push({
    id: 'mx.vacation', category: 'vacation', amount: vacation, applies: true, law: 'arts. 76, 79 y 81 LFT', tax: 'taxable', legalName: 'Vacaciones',
    formula: { key: 'f.mx.vacation', vars: { year: sy.n, entitled, worked: sy.worked, period: sy.period, prop: round(propDays), prev: prevPending, days: round(vacDays), daily: round(daily) } },
  });
  if (sy.done >= 1 && prevPending === 0) {
    const sinceAnniv = D.diffYMD(sy.from, end);
    if (sinceAnniv.years === 0 && sinceAnniv.months < 6) {
      warnings.push({ level: 'info', key: 'w.mx.vacationCheckPending', vars: { years: sy.done, days: vacationDays(sy.done) } });
    }
  }

  /* 3. Prima vacacional (art. 80): mínimo 25 % del salario de las vacaciones */
  const premium = round(pct(vacation, premiumPct));
  const premiumExemptCap = mul(V.exemptVacationPremiumUma!, uma);
  // Trabajadores de salario mínimo: las prestaciones mínimas de ley están exentas (art. 93 fr. I LISR).
  const premiumLegal = minWage ? mul(premium, div(25, premiumPct)) : ZERO;
  const premiumExempt = min(premium, max(premiumExemptCap, premiumLegal));
  const premiumTaxable = sub(premium, premiumExempt);
  concepts.push({
    id: 'mx.vacationPremium', category: 'vacation', amount: premium, applies: true, law: 'art. 80 LFT', legalName: 'Prima vacacional',
    tax: gt(premiumTaxable, 0) ? 'partial' : 'exempt',
    taxNote: minWage && gte(premiumLegal, premiumExemptCap)
      ? { key: 'tax.mx.minWage' }
      : { key: 'tax.mx.vacationPremium', vars: { cap: round(premiumExemptCap), uma: V.exemptVacationPremiumUma!, taxable: round(premiumTaxable) } },
    formula: { key: 'f.mx.vacationPremium', vars: { vacation, pct: premiumPct } },
  });

  /* 4. Aguinaldo proporcional (art. 87): 15 días por año como mínimo, en proporción a lo trabajado en el año */
  const year = D.year(end);
  const agFrom = D.maxDate(start, D.firstOfYear(year));
  const agWorked = D.daysInclusive(agFrom, end);
  const diy = D.daysInYear(year);
  const agProp = div(mul(aguinaldoDays, agWorked), diy);
  const agPaid = /^\d{4}-12-\d{2}$/.test(end) && adv(input, 'mxAguinaldoPaid') === 'true';
  const aguinaldo = agPaid ? '0.00' : round(mul(agProp, daily));
  const agExemptCap = mul(V.exemptAguinaldoUma!, uma);
  const agLegal = minWage ? mul(aguinaldo, div(15, aguinaldoDays)) : ZERO;
  const agExempt = min(aguinaldo, max(agExemptCap, agLegal));
  const agTaxable = sub(aguinaldo, agExempt);
  concepts.push({
    id: 'mx.aguinaldo', category: 'bonus', amount: aguinaldo, applies: !agPaid, law: 'art. 87 LFT', legalName: 'Aguinaldo',
    tax: agPaid ? 'none' : gt(agTaxable, 0) ? 'partial' : 'exempt',
    formula: { key: 'f.mx.aguinaldo', vars: { days: aguinaldoDays, worked: agWorked, diy, prop: round(agProp), daily: round(daily) } },
    ...(agPaid
      ? { reason: { key: 'r.mx.aguinaldoPaid' } }
      : { taxNote: minWage && gte(agLegal, agExemptCap) ? { key: 'tax.mx.minWage' } : { key: 'tax.mx.aguinaldo', vars: { cap: round(agExemptCap), uma: V.exemptAguinaldoUma!, taxable: round(agTaxable) } } }),
  });

  /* 5-7. Pagos por separación */
  const sdiVars = { sdi: round(sdi), daily: round(daily), factor: round(factor, 4), aguinaldo: aguinaldoDays, vac: entitled, pct: premiumPct };
  const separation: Concept[] = [];

  // 5. Indemnización de 3 meses (art. 123 A fr. XXII CPEUM y art. 48 LFT; en la rescisión, arts. 50 fr. III y 52 LFT)
  {
    const base = { id: 'mx.indemnizacion', category: 'severance' as const, legalName: 'Indemnización constitucional (3 meses)' };
    if (type === 'injustificado' || type === 'rescision') {
      separation.push({
        ...base, amount: round(mul(90, sdi)), applies: true, tax: 'exempt',
        law: type === 'rescision' ? 'arts. 50 fr. III y 52 LFT' : 'art. 48 LFT y art. 123 A fr. XXII CPEUM',
        formula: { key: 'f.mx.indemnizacion', vars: sdiVars },
      });
    } else {
      const reasons: Record<string, string> = { justificado: 'r.mx.noIndemnizacionJustificado', renuncia: 'r.mx.noIndemnizacionRenuncia', mutuo: 'r.mx.noIndemnizacionMutuo', temporal: 'r.mx.noIndemnizacionTemporal' };
      const law: Record<string, string> = { justificado: 'art. 47 LFT', renuncia: 'art. 162 fr. III LFT', mutuo: 'art. 53 fr. I LFT', temporal: 'art. 53 fr. III LFT' };
      separation.push({ ...base, amount: '0.00', applies: false, law: law[type] ?? 'art. 48 LFT', tax: 'none', reason: { key: reasons[type] ?? 'r.mx.noIndemnizacionRenuncia' } });
    }
  }

  // 6. 20 días por año (art. 50 fr. II): rescisión por el trabajador o negativa a reinstalar
  if (type === 'injustificado' || type === 'rescision') {
    const base = { id: 'mx.twentyDays', category: 'severance' as const, legalName: 'Indemnización de 20 días por año' };
    const applies = type === 'rescision' || adv(input, 'mx20Days') === 'true';
    separation.push({
      ...base, amount: applies ? round(mul(mul(20, sy.years), sdi)) : '0.00', applies, tax: applies ? 'exempt' : 'none',
      law: type === 'rescision' ? 'arts. 50 fr. II y 52 LFT' : 'arts. 49 y 50 fr. II LFT',
      formula: { key: 'f.mx.twentyDays', vars: { years: round(sy.years, 4), sdi: round(sdi) } },
      ...(applies ? {} : { reason: { key: 'r.mx.twentyDaysRefusal' } }),
    });
    if (type === 'injustificado' && applies) warnings.push({ level: 'info', key: 'w.mx.twentyDays' });
  }

  // 7. Prima de antigüedad (art. 162)
  {
    const base = { id: 'mx.seniorityPremium', category: 'severance' as const, legalName: 'Prima de antigüedad', law: 'art. 162 LFT' };
    const capMax = mul(sm, 2);
    const wage = gt(daily, capMax) ? capMax : lt(daily, sm) ? sm : daily; // arts. 485 y 486 LFT
    const eligible = type === 'injustificado' || type === 'rescision' || type === 'justificado' || ((type === 'renuncia' || type === 'mutuo') && ymd.years >= 15);
    if (eligible) {
      const years = round(sy.years, 4);
      separation.push({
        ...base, amount: round(mul(mul(12, sy.years), wage)), applies: true, tax: 'exempt',
        formula: { key: lt(daily, sm) ? 'f.mx.seniorityPremiumMin' : 'f.mx.seniorityPremium', vars: { years, wage: round(wage) } },
        ...(gt(daily, capMax) ? { cap: { key: 'cap.mx.seniorityMax', vars: { max: round(capMax), sm: round(sm) }, uncapped: round(mul(mul(12, sy.years), daily)) } } : {}),
      });
    } else {
      const reason = type === 'temporal' ? { key: 'r.mx.seniorityTemporal' } : { key: 'r.mx.seniorityUnder15', vars: { years: ymd.years } };
      separation.push({ ...base, amount: '0.00', applies: false, tax: 'none', reason });
    }
  }

  // Exención conjunta de los pagos por separación: 90 UMA por año de servicio; más de 6 meses cuenta como año (art. 93 fr. XIII LISR).
  const exemptYears = ymd.years + (ymd.months > 6 || (ymd.months === 6 && ymd.days > 0) ? 1 : 0);
  const sepCap = mul(mul(V.exemptSeparationUma!, uma), exemptYears);
  const sepTotal = big(sum(separation.filter((c) => c.applies).map((c) => c.amount)));
  const sepExempt = min(sepTotal, sepCap);
  const sepTaxable = sub(sepTotal, sepExempt);
  for (const c of separation) {
    if (!c.applies) continue;
    const tax: Tax = gt(sepTaxable, 0) ? 'partial' : 'exempt';
    concepts.push({ ...c, tax, taxNote: { key: 'tax.mx.separation', vars: { cap: round(sepCap), years: exemptYears, uma: V.exemptSeparationUma! } } });
  }
  for (const c of separation) if (!c.applies) concepts.push(c);
  // Orden estable: los pagos por separación en el orden en que se definen.
  const order = ['mx.salaryPending', 'mx.vacation', 'mx.vacationPremium', 'mx.aguinaldo', 'mx.indemnizacion', 'mx.twentyDays', 'mx.seniorityPremium'];
  concepts.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));

  /* ---- deducciones ---- */
  const deductions: Concept[] = [];
  const applied = concepts.filter((c) => c.applies);
  const amountOf = (id: string): B => big(applied.find((c) => c.id === id)?.amount ?? '0');

  // Cuotas obreras al IMSS sobre los días de salario pendientes. Con salario mínimo las paga el patrón (art. 36 LSS).
  if (!minWage && pendingDays > 0) {
    const sbcMax = mul(V.sbcMaxUma!, uma);
    const sbc = min(sdi, sbcMax); // art. 28 LSS
    const rate = add(add(add(V.imssCashBenefits!, V.imssPensioners!), V.imssDisability!), V.imssOldAge!);
    const over = (s: B) => max(ZERO, sub(s, mul(V.imssSurplusUma!, uma))); // parte del SBC que excede de 3 UMA
    const quota = (s: B) => add(pct(mul(s, pendingDays), rate), pct(mul(over(s), pendingDays), V.imssSurplus!));
    deductions.push({
      id: 'mx.imss', category: 'deduction', amount: round(quota(sbc)), applies: true, law: 'arts. 25, 106, 107, 147 y 168 LSS', tax: 'none', legalName: 'Cuotas obreras IMSS',
      formula: { key: gt(over(sbc), 0) ? 'f.mx.imssSurplus' : 'f.mx.imss', vars: { sbc: round(sbc), days: pendingDays, rate: rate.toString(), surplus: round(over(sbc)), surplusRate: V.imssSurplus! } },
      ...(gt(sdi, sbcMax) ? { cap: { key: 'cap.mx.sbcMax', vars: { max: round(sbcMax) }, uncapped: round(quota(sdi)) } } : {}),
    });
  }

  // ISR de la parte gravada del finiquito: tarifa mensual del art. 96, menos el subsidio para el empleo si los ingresos del
  // mes no pasan del límite del decreto. Sin retención a quien gana el salario mínimo (art. 96, primer párrafo).
  const ordinaryBase = add(add(add(amountOf('mx.salaryPending'), amountOf('mx.vacation')), premiumTaxable), agTaxable);
  if (!minWage && gt(ordinaryBase, 0)) {
    const tax = isrTariff(V, ordinaryBase);
    let subsidy = ZERO;
    if (!gt(ordinaryBase, V.subsidyThreshold!) && pendingDays > 0) {
      const monthlySubsidy = big(round(pct(V.umaMonthly!, V.subsidyPct!)));
      subsidy = min(tax, pendingDays >= 30 ? monthlySubsidy : mul(div(monthlySubsidy, '30.4'), pendingDays));
    }
    const isr = round(sub(tax, subsidy));
    if (gt(isr, 0)) {
      deductions.push({
        id: 'mx.isrSalary', category: 'deduction', amount: isr, applies: true, law: 'art. 96 LISR y decreto del subsidio para el empleo', tax: 'none', legalName: 'Retención de ISR (salarios)',
        formula: { key: gt(subsidy, 0) ? 'f.mx.isrSalarySubsidy' : 'f.mx.isrSalary', vars: { base: round(ordinaryBase), tax: round(tax), subsidy: round(subsidy) } },
      });
    }
  }

  // ISR de los pagos por separación (art. 96, antepenúltimo párrafo, LISR): tasa = ISR del último sueldo mensual ordinario / sueldo.
  // Si la parte gravada es menor que ese sueldo, se le aplica la tarifa directamente ("aplicándoles la tarifa"; se compara la parte
  // gravada, como en la práctica habitual). El subsidio no aplica a estos pagos (art. Segundo del decreto: excluye los pagos por separación).
  if (gt(sepTaxable, 0)) {
    const vars = { total: round(sepTotal), exempt: round(sepExempt), taxable: round(sepTaxable), usmo: round(monthly) };
    if (gte(sepTaxable, monthly)) {
      const usmoTax = isrTariff(V, monthly);
      const rate = div(usmoTax, monthly);
      deductions.push({
        id: 'mx.isrSeparation', category: 'deduction', amount: round(mul(sepTaxable, rate)), applies: true, law: 'arts. 93 fr. XIII, 95 y 96 LISR', tax: 'none', legalName: 'Retención de ISR (separación)',
        formula: { key: 'f.mx.isrSeparationRate', vars: { ...vars, usmoTax: round(usmoTax), rate: round(mul(rate, 100), 4) } },
      });
    } else {
      deductions.push({
        id: 'mx.isrSeparation', category: 'deduction', amount: round(isrTariff(V, sepTaxable)), applies: true, law: 'arts. 93 fr. XIII, 95 y 96 LISR', tax: 'none', legalName: 'Retención de ISR (separación)',
        formula: { key: 'f.mx.isrSeparationTariff', vars },
      });
    }
  }

  /* ---- totales ---- */
  const gross = sum(applied.map((c) => c.amount));
  const deducted = sum(deductions.map((d) => d.amount));
  const net = round(sub(gross, deducted));

  /* ---- avisos según el tipo ---- */
  if (type === 'injustificado') warnings.push({ level: 'info', key: 'w.mx.injustificadoNote' });
  if (type === 'rescision') warnings.push({ level: 'info', key: 'w.mx.rescisionNote' });
  if (type === 'justificado') warnings.push({ level: 'info', key: 'w.mx.justificadoNote' });
  if (type === 'mutuo') warnings.push({ level: 'info', key: 'w.mx.mutualNote' });
  if (type === 'temporal') warnings.push({ level: 'info', key: 'w.mx.temporalNote' });
  if (type === 'injustificado' || type === 'rescision') warnings.push({ level: 'info', key: 'w.mx.sdiNote', vars: { factor: round(factor, 4) } });
  warnings.push({ level: 'info', key: 'w.mx.isrEstimate' });

  return { country: 'MX', type, currency: 'MXN', seniority, concepts, deductions, gross, deducted, net, warnings, params, rules };
}

/** Días de salario del último mes que se suponen pendientes: del día 1 (o del ingreso) al día de fin, con mes comercial
    de 30 días (mes completo = 30 días, art. 89 LFT). */
function autoPendingDays(start: ISODate, end: ISODate): number {
  const from = D.maxDate(start, D.firstOfMonth(end));
  const e = D.parse(end);
  if (e.d === D.daysInMonth(e.y, e.m) && D.day(from) === 1) return 30;
  return Math.min(30, D.daysInclusive(from, end));
}
