/* Colombia: liquidación del contrato de trabajo + indemnización por despido sin justa causa.
   Código Sustantivo del Trabajo (CST), Ley 50 de 1990, Ley 789 de 2002, Ley 2466 de 2025, Ley 100 de 1993 y Estatuto Tributario (ET).

   Calendario comercial: meses de 30 días y años de 360, como la nómina colombiana y la guía oficial de liquidación del
   Ministerio de Justicia (cesantías = base × días / 360; intereses = cesantías × días × 12 % / 360; prima = base × días / 360;
   vacaciones = salario × días / 720). Ver `days360`.

   Supuestos (se avisan al usuario con w.co.assumptions):
   · El salario no ha cambiado en los 3 últimos meses (art. 253 CST); si es variable, el usuario pone el promedio del último año.
   · Las cesantías de años anteriores ya se consignaron en el fondo (art. 99 Ley 50 de 1990) y la prima del semestre anterior ya se pagó:
     se liquida el año y el semestre en curso.
   · Las vacaciones de años de servicio ya cumplidos se disfrutaron, salvo los días que el usuario indique. */
import type { CalcInput, Concept, CountryModule, Formula, ParamSet, Result, RuleVersion, Tax, Warning } from '../../types';
import * as D from '../../dates';
import { big, div, mul, add, sub, max, min, round, sum, pct, gt, gte, lt, ZERO } from '../../money';
import { CO_PARAMS } from './params';

type Big = ReturnType<typeof big>;

export const RULES_L789 = 'CO-L789-2002';
export const RULES_L2466 = 'CO-L2466-2025';
const L2466_FROM = '2025-06-25'; // Ley 2466 de 2025, promulgada el 25-6-2025 (Diario Oficial 53.160); rige desde su promulgación (art. 70)
/** Parágrafo transitorio del art. 64 CST (Ley 789 de 2002, en vigor el 27-12-2002): quien tenía ya 10 años de servicio continuo
    conserva la tabla del art. 6 de la Ley 50 de 1990. 10 años cumplidos el 27-12-2002 ⇒ inicio no posterior al 28-12-1992. */
const TRANSITIONAL_START_MAX = '1992-12-28';
/** Quien tenía 10 años el 1-1-1991 sigue además con el régimen del Decreto 2351 de 1965 (posible reintegro). */
const OLD_REGIME_START_MAX = '1981-01-02';

export const CO: CountryModule = {
  code: 'CO',
  currency: 'COP',
  officialLanguage: 'es',
  paymentName: 'Liquidación del contrato de trabajo',
  salaryUnits: ['month'],
  terminationTypes: [
    { id: 'sinJustaCausa', initiator: 'employer', legalName: 'Despido sin justa causa', law: 'art. 64 CST', severance: true, art: 'scales' },
    // Art. 64 CST: la misma indemnización si el empleador "da lugar a la terminación unilateral por parte del trabajador" (art. 62.B CST).
    { id: 'despidoIndirecto', initiator: 'employee', legalName: 'Terminación por justa causa imputable al empleador (despido indirecto)', law: 'arts. 62.B y 64 CST', severance: true, art: 'scales' },
    { id: 'vencimiento', initiator: 'expiry', legalName: 'Vencimiento del plazo o terminación de la obra', law: 'art. 61.1.c y d CST', severance: false, art: 'hourglass' },
    { id: 'conJustaCausa', initiator: 'employer', legalName: 'Despido con justa causa', law: 'art. 62.A CST', severance: false, art: 'gavel' },
    { id: 'renuncia', initiator: 'employee', legalName: 'Renuncia voluntaria', law: 'arts. 47 y 61.1.h CST', severance: false, art: 'door' },
    { id: 'mutuo', initiator: 'mutual', legalName: 'Mutuo acuerdo', law: 'art. 61.1.b CST', severance: false, art: 'signature' },
  ],
  fields: [
    { id: 'coContract', kind: 'select', default: 'indefinido', options: ['indefinido', 'fijo', 'obra'], showIf: (i) => usesContract(i.type) },
    {
      id: 'coRemainingDays', kind: 'integer', default: '', min: 0, max: 1440, unit: 'days',
      showIf: (i) => isDismissal(i.type) && ['fijo', 'obra'].includes(i.advanced.coContract ?? 'indefinido'),
    },
    { id: 'coIntegral', kind: 'boolean', default: 'false' },
    { id: 'coTransport', kind: 'boolean', default: 'true', showIf: (i) => i.advanced.coIntegral !== 'true' },
    { id: 'coVacPrevDays', kind: 'integer', default: '0', min: 0, max: 60, unit: 'days' },
    { id: 'coVacTaken', kind: 'integer', default: '0', min: 0, max: 15, unit: 'days' },
    { id: 'coRetencion', kind: 'percent', default: '', min: 0, max: 39, unit: 'percent' },
  ],
  params: CO_PARAMS,
  ruleVersions: [
    { id: RULES_L789, validFrom: '2002-12-27', validTo: '2025-06-24', law: 'Ley 789 de 2002 (art. 28: art. 64 CST)' },
    // La Ley 2466 no cambia el art. 64 CST ni las prestaciones; sí los arts. 46 y 47 CST (término fijo de 4 años como máximo,
    // prórrogas, obra o labor por escrito y preaviso de 30 días de la renuncia sin sanción). Afecta a los avisos.
    { id: RULES_L2466, validFrom: L2466_FROM, law: 'Ley 2466 de 2025 (arts. 5 y 6: arts. 46 y 47 CST)' },
  ],
  calculate,
};

function isDismissal(type: string): boolean {
  return type === 'sinJustaCausa' || type === 'despidoIndirecto';
}
function usesContract(type: string): boolean {
  return isDismissal(type) || type === 'vencimiento';
}

const adv = (i: CalcInput, id: string): string => {
  const v = i.advanced[id];
  if (v !== undefined && v !== '') return v;
  return CO.fields.find((f) => f.id === id)?.default ?? '';
};

/** Días entre dos fechas con el calendario comercial de 30/360, contando ambas (1-ene → 31-dic = 360).
    El día 31 cuenta como 30 y el último día de febrero de la fecha final cuenta como 30, como en la nómina:
    febrero completo son 30 días. */
export function days360(from: string, to: string): number {
  const a = D.parse(from), b = D.parse(to);
  const d1 = Math.min(a.d, 30);
  const lastOfFeb = b.m === 2 && b.d === D.daysInMonth(b.y, 2);
  const d2 = lastOfFeb ? 30 : Math.min(b.d, 30);
  return Math.max(0, (b.y - a.y) * 360 + (b.m - a.m) * 30 + (d2 - d1) + 1);
}

/** % exento de cesantías e intereses según el salario medio en UVT (art. 206.4 ET). Tramos con el límite superior incluido. */
function cesantiasExemptPct(avgUvt: Big, V: Record<string, string>): number {
  if (!gt(avgUvt, V.cesUvt1!)) return 100;
  if (!gt(avgUvt, V.cesUvt2!)) return Number(V.cesPct1);
  if (!gt(avgUvt, V.cesUvt3!)) return Number(V.cesPct2);
  if (!gt(avgUvt, V.cesUvt4!)) return Number(V.cesPct3);
  if (!gt(avgUvt, V.cesUvt5!)) return Number(V.cesPct4);
  if (!gt(avgUvt, V.cesUvt6!)) return Number(V.cesPct5);
  return 0;
}

/** Aporte al Fondo de Solidaridad Pensional en % según el IBC en SMMLV (art. 27 Ley 100 de 1993). */
function fspRate(ibcSmmlv: Big, V: Record<string, string>): string {
  if (lt(ibcSmmlv, V.fspFromSmmlv!)) return '0';
  let extra = '0';
  if (gt(ibcSmmlv, 20)) extra = V.fsp20!;
  else if (gte(ibcSmmlv, 19)) extra = V.fsp19!;
  else if (gte(ibcSmmlv, 18)) extra = V.fsp18!;
  else if (gte(ibcSmmlv, 17)) extra = V.fsp17!;
  else if (gte(ibcSmmlv, 16)) extra = V.fsp16!;
  return add(V.fspBase!, extra).toString();
}

function calculate(input: CalcInput, params: ParamSet, rules: RuleVersion): Result {
  const V = params.values;
  const { start, end, type } = input;
  const warnings: Warning[] = [];
  const smmlv = big(V.smmlv!);
  const uvt = big(V.uvt!);
  const contract = usesContract(type) ? adv(input, 'coContract') : 'indefinido';

  /* ---- salario y bases ---- */
  // Solo se pide salario mensual. Si llega anual (enlaces antiguos), se divide entre 12: en Colombia el salario se pacta por mes
  // y la prima de servicios es una prestación aparte, no una paga incluida en el anual.
  const monthly = input.salaryUnit === 'year' ? div(input.salary, 12) : big(input.salary);
  if (input.salaryUnit === 'year') warnings.push({ level: 'info', key: 'w.co.salaryYear', vars: { monthly: round(monthly) } });
  if (lt(monthly, smmlv)) warnings.push({ level: 'warn', key: 'w.co.belowSmmlv', vars: { smmlv: V.smmlv! } });

  // Salario integral (art. 132 CST): al menos 13 SMMLV; compensa cesantías, intereses y prima, pero no las vacaciones.
  const integralAsked = adv(input, 'coIntegral') === 'true';
  const integralMin = mul(smmlv, V.integralMinSmmlv!);
  const integral = integralAsked && gte(monthly, integralMin);
  if (integralAsked && !integral) warnings.push({ level: 'warn', key: 'w.co.integralBelowMin', vars: { min: round(integralMin) } });

  // Auxilio de transporte (Ley 15 de 1959; decreto anual): hasta 2 SMMLV. Entra en la base de las prestaciones sociales
  // (art. 7 Ley 1 de 1963), no en la de vacaciones (art. 192 CST: salario ordinario) ni en la de la indemnización (salarios, art. 64 CST).
  const transportCap = mul(smmlv, V.transportMaxSmmlv!);
  const transportByLaw = !integral && !gt(monthly, transportCap);
  const transportWanted = adv(input, 'coTransport') !== 'false';
  const transport = transportByLaw && transportWanted ? big(V.transport!) : ZERO;
  const hasTransport = gt(transport, 0);
  const prestBase = add(monthly, transport);
  const daily = div(monthly, 30);

  /* ---- antigüedad ---- */
  const ymd = D.diffYMD(start, end);
  const seniority = { ...ymd, totalDays: D.daysInclusive(start, end) };
  const total360 = days360(start, end);
  const e = D.parse(end);

  const concepts: Concept[] = [];
  const formulaBase = (key: string, days: number): Formula =>
    hasTransport
      ? { key: `${key}T`, vars: { monthly: round(monthly), transport: V.transport!, days } }
      : { key, vars: { monthly: round(monthly), days } };

  /* 1. Salario de los días trabajados del último mes (art. 57.4 CST) */
  const monthDays = days360(D.maxDate(start, D.firstOfMonth(end)), end);
  const salaryPending = round(div(mul(monthly, monthDays), 30));
  concepts.push({
    id: 'co.salaryPending', category: 'salary', amount: salaryPending, applies: true, law: 'art. 57.4 CST', tax: 'taxable', legalName: 'Salario',
    formula: { key: 'f.co.salaryPending', vars: { monthly: round(monthly), days: monthDays } },
  });

  /* 2. Auxilio de transporte de esos días */
  const transportPending = hasTransport ? round(div(mul(transport, monthDays), 30)) : '0.00';
  concepts.push({
    id: 'co.transport', category: 'salary', amount: transportPending, applies: hasTransport, law: 'Ley 15 de 1959', tax: hasTransport ? 'taxedOnly' : 'none',
    legalName: 'Auxilio de transporte',
    ...(hasTransport
      ? { formula: { key: 'f.co.transport', vars: { transport: V.transport!, days: monthDays } }, taxNote: { key: 'tax.co.transport' } }
      : { reason: { key: integral ? 'r.co.transportIntegral' : !transportByLaw ? 'r.co.transportOverCap' : 'r.co.transportOff', vars: { cap: round(transportCap) } } }),
  });

  /* 3-4. Cesantías del año en curso (arts. 249 y 253 CST; art. 99 Ley 50 de 1990) e intereses (Ley 52 de 1975, Decreto 116 de 1976) */
  const cesDays = days360(D.maxDate(start, D.firstOfYear(e.y)), end);
  const avgUvt = div(monthly, uvt); // salario medio de los 6 últimos meses en UVT, supuesto igual al actual
  const exemptPct = cesantiasExemptPct(avgUvt, V);
  const cesTax = (): { tax: Tax; taxNote: Concept['taxNote'] } =>
    exemptPct === 100
      ? { tax: 'exempt', taxNote: { key: 'tax.co.cesantiasExempt', vars: { limit: round(mul(uvt, V.cesUvt1!)) } } }
      : exemptPct === 0
        ? { tax: 'taxedOnly', taxNote: { key: 'tax.co.cesantiasTaxed', vars: { uvt: round(avgUvt) } } }
        : { tax: 'partial', taxNote: { key: 'tax.co.cesantiasPartial', vars: { pct: exemptPct, uvt: round(avgUvt) } } };
  let cesAmount = '0.00', intAmount = '0.00', primaAmount = '0.00';
  if (integral) {
    for (const [id, law, legalName] of [
      ['co.cesantias', 'art. 249 CST', 'Auxilio de cesantía'],
      ['co.cesantiasInterest', 'Ley 52 de 1975', 'Intereses sobre cesantías'],
      ['co.prima', 'art. 306 CST', 'Prima de servicios'],
    ] as const) {
      concepts.push({ id, category: 'bonus', amount: '0.00', applies: false, law, tax: 'none', legalName, reason: { key: 'r.co.integral' } });
    }
  } else {
    cesAmount = round(div(mul(prestBase, cesDays), 360));
    concepts.push({
      id: 'co.cesantias', category: 'bonus', amount: cesAmount, applies: true, law: 'arts. 249 y 253 CST', legalName: 'Auxilio de cesantía',
      formula: formulaBase('f.co.cesantias', cesDays), ...cesTax(),
    });
    // Intereses sobre el valor de las cesantías liquidadas, por el tiempo transcurrido desde el 31 de diciembre anterior.
    intAmount = round(div(mul(mul(cesAmount, cesDays), V.cesantiasInterest!), 36000));
    concepts.push({
      id: 'co.cesantiasInterest', category: 'bonus', amount: intAmount, applies: true, law: 'Ley 52 de 1975; Decreto 116 de 1976', legalName: 'Intereses sobre cesantías',
      formula: { key: 'f.co.interest', vars: { ces: cesAmount, days: cesDays, rate: V.cesantiasInterest! } }, ...cesTax(),
    });

    /* 5. Prima de servicios del semestre en curso (art. 306 CST): 30 días por año, pagada por semestres */
    const semStart = e.m <= 6 ? D.firstOfYear(e.y) : `${e.y}-07-01`;
    const primaDays = days360(D.maxDate(start, semStart), end);
    primaAmount = round(div(mul(prestBase, primaDays), 360));
    concepts.push({
      id: 'co.prima', category: 'bonus', amount: primaAmount, applies: true, law: 'art. 306 CST', tax: 'taxedOnly', legalName: 'Prima de servicios',
      formula: formulaBase('f.co.prima', primaDays), taxNote: { key: 'tax.co.prestacion' },
    });
  }

  /* 6. Vacaciones compensadas en dinero (arts. 186 y 189 CST; Ley 995 de 2005): 15 días hábiles por año, proporcional.
     Se liquidan con el salario ordinario (art. 192 CST), sin auxilio de transporte; en salario integral, sobre el salario integral. */
  let vacAmount = '0.00';
  {
    const completed = Math.ceil(total360 / 360) - 1;
    const frac = total360 - completed * 360; // días del año de servicio en curso (1 a 360)
    const prev = Number(adv(input, 'coVacPrevDays')) || 0;
    const taken = Number(adv(input, 'coVacTaken')) || 0;
    // Días pendientes × 360, en entero para no arrastrar decimales: 15 × frac + 360 × (anteriores − disfrutados).
    const num = Math.max(0, 15 * frac + 360 * (prev - taken));
    const accrued = div(mul(15, frac), 360);
    const pending = div(num, 360);
    const applies = num > 0;
    vacAmount = applies ? round(div(mul(monthly, num), 10800)) : '0.00'; // salario/30 × días = salario × num / (360 × 30)
    concepts.push({
      id: 'co.vacation', category: 'vacation', amount: vacAmount, applies, law: 'arts. 186, 189 y 192 CST; Ley 995 de 2005', tax: applies ? 'taxedOnly' : 'none',
      legalName: 'Vacaciones compensadas',
      formula: { key: 'f.co.vacation', vars: { frac, accrued: round(accrued), prev, taken, pending: round(pending), daily: round(daily) } },
      ...(applies ? { taxNote: { key: 'tax.co.vacation' } } : { reason: { key: 'r.co.vacationNone', vars: { accrued: round(accrued), taken } } }),
    });
  }

  /* 7. Indemnización */
  const sev = severance(input, contract, monthly, total360, V, warnings);
  concepts.push(sev);

  /* ---- totales ---- */
  const applied = concepts.filter((c) => c.applies);
  const gross = sum(applied.map((c) => c.amount));

  /* ---- Aportes del trabajador a salud y pensión ----
     Solo sobre el salario de los días del último mes. No forman parte del IBC: las prestaciones sociales (cesantías, intereses
     y prima, art. 128 CST), el auxilio de transporte (art. 17 Ley 344 de 1996; UGPP, Acuerdo 1035 de 2015), la indemnización
     (no es salario) ni las vacaciones compensadas al terminar el contrato (criterio mayoritario: no remuneran un descanso ni un
     servicio; UGPP y Consejo de Estado). Salario integral: IBC del 70 % (art. 18 Ley 100). IBC entre 1 y 25 SMMLV. */
  const deductions: Concept[] = [];
  const ibcMax = mul(smmlv, V.ibcMaxSmmlv!);
  const ibcSalary = integral ? pct(monthly, V.integralIbcPct!) : monthly;
  const ibcRaw = max(ibcSalary, smmlv);
  const ibcMonthly = min(ibcRaw, ibcMax);
  const ibcCapped = gt(ibcRaw, ibcMax);
  const ibcBase = round(div(mul(ibcMonthly, monthDays), 30));
  const ibcBaseUncapped = div(mul(ibcRaw, monthDays), 30);
  const ssFormula: Formula = integral
    ? { key: 'f.co.ssIntegral', vars: { salary: round(monthly), pct: V.integralIbcPct!, ibc: round(ibcMonthly), days: monthDays, base: ibcBase } }
    : { key: 'f.co.ss', vars: { ibc: round(ibcMonthly), days: monthDays, base: ibcBase } };
  for (const [id, rate, law] of [
    ['co.health', V.healthEmployee!, 'art. 204 Ley 100 de 1993'],
    ['co.pension', V.pensionEmployee!, 'arts. 18 y 20 Ley 100 de 1993'],
  ] as const) {
    deductions.push({
      id, category: 'deduction', amount: round(pct(ibcBase, rate)), applies: true, law, tax: 'none',
      formula: { key: ssFormula.key, vars: { ...ssFormula.vars, rate } },
      ...(ibcCapped ? { cap: { key: 'cap.co.ibcMax', vars: { max: round(ibcMax) }, uncapped: round(pct(ibcBaseUncapped, rate)) } } : {}),
    });
  }
  const ibcSmmlv = div(ibcMonthly, smmlv);
  const fsp = fspRate(ibcSmmlv, V);
  if (gt(fsp, 0)) {
    deductions.push({
      id: 'co.fsp', category: 'deduction', amount: round(pct(ibcBase, fsp)), applies: true, law: 'art. 27 Ley 100 de 1993', tax: 'none',
      formula: { key: 'f.co.fsp', vars: { base: ibcBase, rate: fsp, smmlvs: round(ibcSmmlv) } },
    });
  }

  /* ---- Retención en la fuente sobre la indemnización (art. 401-3 ET) ----
     20 % si el trabajador devenga más de 204 UVT al mes; si no, no hay retención (DIAN, Concepto 30573 de 2015), aunque es ingreso
     gravado. Sobre la base se descuenta el 25 % exento del art. 206.10 ET (la DIAN admite la exención en indemnizaciones),
     con su tope de 790 UVT al año. */
  const sevWithholdingThreshold = mul(uvt, V.sevWithholdingUvt!);
  if (sev.applies && gt(sev.amount, 0) && gt(monthly, sevWithholdingThreshold)) {
    const exempt = min(pct(sev.amount, V.exempt25!), mul(uvt, V.exempt25CapUvt!));
    const base = sub(sev.amount, exempt);
    deductions.push({
      id: 'co.withholdingSeverance', category: 'deduction', amount: round(pct(base, V.sevWithholdingRate!)), applies: true, law: 'arts. 401-3 y 206.10 ET', tax: 'none',
      formula: { key: 'f.co.withholdingSeverance', vars: { sev: sev.amount, exempt: round(exempt), base: round(base), rate: V.sevWithholdingRate! } },
    });
    warnings.push({ level: 'info', key: 'w.co.withholdingSeverance', vars: { cap: V.exempt25CapUvt! } });
  }

  /* ---- Retención en la fuente sobre el resto (solo si el usuario indica su %) ----
     Depende de deducciones personales que no conocemos (dependientes, medicina prepagada, intereses de vivienda...).
     Base: pagos gravados de la liquidación sin la indemnización y sin la parte exenta de cesantías e intereses. */
  const whRaw = adv(input, 'coRetencion');
  const wh = whRaw !== '' ? Number(whRaw) : null;
  let net: string | null = null;
  let netNote: Result['netNote'];
  if (wh !== null && wh >= 0) {
    const cesTaxable = div(mul(add(cesAmount, intAmount), 100 - exemptPct), 100);
    const base = add(sum([salaryPending, transportPending, primaAmount, vacAmount]), cesTaxable);
    deductions.push({
      id: 'co.withholding', category: 'deduction', amount: round(pct(base, wh)), applies: true, law: 'arts. 206, 383 y 388 ET', tax: 'none',
      formula: { key: 'f.co.withholding', vars: { base: round(base), rate: wh } },
    });
  } else {
    netNote = { key: 'net.co.needWithholding' };
  }
  const deducted = sum(deductions.map((d) => d.amount));
  if (wh !== null && wh >= 0) net = round(sub(gross, deducted));

  /* ---- avisos ---- */
  warnings.push({ level: 'info', key: 'w.co.assumptions' });
  warnings.push({ level: 'info', key: 'w.co.ssBase' });
  if (start < D.firstOfYear(e.y) && (e.m === 1 || (e.m === 2 && e.d <= 14))) warnings.push({ level: 'info', key: 'w.co.cesantiasPrevYear', vars: { year: e.y - 1 } });
  if (isDismissal(type) && total360 <= 60) warnings.push({ level: 'info', key: 'w.co.probation' });
  if (type === 'despidoIndirecto') warnings.push({ level: 'info', key: 'w.co.indirect' });
  if (type === 'vencimiento') warnings.push(contract === 'indefinido' ? { level: 'warn', key: 'w.co.expiryIndefinite' } : { level: 'info', key: 'w.co.expiryNotice' });
  if (type === 'conJustaCausa') warnings.push({ level: 'info', key: 'w.co.art250' });
  if (type === 'renuncia' && rules.id === RULES_L2466) warnings.push({ level: 'info', key: 'w.co.resignationNotice' });
  if (type === 'mutuo') warnings.push({ level: 'info', key: 'w.co.mutual' });
  // Ley 2466 de 2025 (art. 46 CST): el término fijo no puede superar 4 años; para contratos vigentes se cuentan desde el 25-6-2025.
  if (contract === 'fijo' && rules.id === RULES_L2466 && days360(D.maxDate(start, L2466_FROM), end) > 1440) warnings.push({ level: 'warn', key: 'w.co.fixedOver4' });
  warnings.push({ level: 'info', key: 'w.co.art65' });

  return { country: 'CO', type, currency: 'COP', seniority, concepts, deductions, gross, deducted, net, netNote, warnings, params, rules };
}

/** Indemnización por terminación sin justa causa (art. 64 CST). `total360` = días de servicio en calendario 30/360. */
function severance(input: CalcInput, contract: string, monthly: Big, total360: number, V: Record<string, string>, warnings: Warning[]): Concept {
  const base = { id: 'co.severance', category: 'severance' as const, legalName: 'Indemnización por despido sin justa causa' };
  const none = (law: string, key: string): Concept => ({ ...base, amount: '0.00', applies: false, law, tax: 'none', reason: { key } });
  switch (input.type) {
    case 'conJustaCausa': return none('art. 62.A CST', 'r.co.noSevJustCause');
    case 'renuncia': return none('arts. 47 y 61.1.h CST', 'r.co.noSevResignation');
    case 'mutuo': return none('art. 61.1.b CST', 'r.co.noSevMutual');
    case 'vencimiento': return none('art. 61.1.c y d CST', 'r.co.noSevExpiry');
    default: break;
  }

  const daily = round(div(monthly, 30));
  const uvt = big(V.uvt!);
  const withholds = gt(monthly, mul(uvt, V.sevWithholdingUvt!));
  const withTax = (c: Omit<Concept, 'tax' | 'taxNote'>): Concept => ({
    ...c, tax: c.applies ? 'taxedOnly' : 'none',
    ...(c.applies ? {
      taxNote: withholds
        ? { key: 'tax.co.severanceWithholding', vars: { rate: V.sevWithholdingRate! } }
        : { key: 'tax.co.severanceNoWithholding', vars: { limit: round(mul(uvt, V.sevWithholdingUvt!)) } },
    } : {}),
  });
  /** Importe de `num / 360` días de salario: salario × num / (360 × 30), con una sola división. */
  const pay = (num: Big | number) => round(div(mul(monthly, num), 10800));

  /* Término fijo: los salarios del tiempo que faltaba para cumplir el plazo. */
  if (contract === 'fijo') {
    const raw = input.advanced.coRemainingDays ?? '';
    if (raw === '') {
      warnings.push({ level: 'warn', key: 'w.co.fixedNeedRemaining' });
      return withTax({ ...base, amount: '0.00', applies: false, law: 'art. 64 CST', reason: { key: 'r.co.fixedNeedRemaining' } });
    }
    const days = Number(raw);
    if (days <= 0) return withTax({ ...base, amount: '0.00', applies: false, law: 'art. 64 CST', reason: { key: 'r.co.fixedNoRemaining' } });
    return withTax({ ...base, amount: pay(days * 360), applies: true, law: 'art. 64 CST', formula: { key: 'f.co.sevFixed', vars: { days, daily } } });
  }

  /* Obra o labor: el tiempo que faltaba para terminar la obra, con un mínimo de 15 días. */
  if (contract === 'obra') {
    const raw = input.advanced.coRemainingDays ?? '';
    const est = raw === '' ? 0 : Number(raw);
    if (raw === '') warnings.push({ level: 'info', key: 'w.co.obraMinimum' });
    const days = Math.max(15, est);
    return withTax({
      ...base, amount: pay(days * 360), applies: true, law: 'art. 64 CST',
      formula: est < 15 ? { key: 'f.co.sevObraMin', vars: { est, days, daily } } : { key: 'f.co.sevObra', vars: { days, daily } },
    });
  }

  /* Término indefinido */
  if (input.start <= TRANSITIONAL_START_MAX) {
    // Parágrafo transitorio del art. 64 CST: tabla del art. 6 de la Ley 50 de 1990. Con 10 años o más (literal d):
    // 45 días por el primer año + 40 días por cada año siguiente y proporcionalmente por fracción, sin distinguir por salario.
    warnings.push({ level: 'info', key: 'w.co.transitional' });
    if (input.start <= OLD_REGIME_START_MAX) warnings.push({ level: 'warn', key: 'w.co.reinstatement' });
    const extraDays = Math.max(0, total360 - 360);
    const num = 45 * 360 + 40 * extraDays;
    return withTax({
      ...base, amount: pay(num), applies: true, law: 'art. 64 CST (par. trans.) y art. 6 Ley 50 de 1990',
      formula: { key: 'f.co.sevIndef', vars: { first: 45, extra: 40, years: round(div(extraDays, 360), 4), days: round(div(num, 360)), daily } },
    });
  }
  const high = gte(monthly, mul(V.smmlv!, V.severanceHighSmmlv!));
  const first = high ? 20 : 30, extra = high ? 15 : 20;
  if (total360 <= 360) {
    return withTax({
      ...base, amount: pay(first * 360), applies: true, law: high ? 'art. 64.b CST' : 'art. 64.a CST',
      formula: { key: high ? 'f.co.sevFirstYearHigh' : 'f.co.sevFirstYear', vars: { days: first, daily } },
    });
  }
  const extraDays = total360 - 360;
  const num = first * 360 + extra * extraDays;
  return withTax({
    ...base, amount: pay(num), applies: true, law: high ? 'art. 64.b CST' : 'art. 64.a CST',
    formula: { key: high ? 'f.co.sevIndefHigh' : 'f.co.sevIndef', vars: { first, extra, years: round(div(extraDays, 360), 4), days: round(div(num, 360)), daily } },
  });
}
