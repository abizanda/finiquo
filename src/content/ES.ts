/* Texto explicativo de la página de España (SEO y ayuda). Redactado con el Estatuto de los Trabajadores a mano.
   Formato: secciones con párrafos o listas, y preguntas frecuentes que también se publican como FAQPage (JSON-LD). */
import type { Lang } from '@/engine/types';
import type { CountryContent } from './types';

const es: CountryContent = {
  intro: 'El finiquito es la liquidación de lo que la empresa te debe el día que termina el contrato, sea cual sea el motivo. La indemnización solo se suma en algunos despidos. Esta calculadora separa ambas cosas y te enseña la fórmula y el artículo del Estatuto de los Trabajadores de cada concepto.',
  sections: [
    { h: 'Qué incluye el finiquito en España', ul: [
      'Salario de los días trabajados del último mes (art. 29 ET).',
      'Vacaciones generadas y no disfrutadas: 30 días naturales al año como mínimo, en proporción a lo trabajado ese año (art. 38 ET).',
      'Parte proporcional de las pagas extraordinarias si no las cobras prorrateadas (art. 31 ET).',
      'En el despido objetivo, 15 días de salario si la empresa no avisó con antelación (art. 53.1.c ET).',
    ] },
    { h: 'Cuánto es la indemnización por despido', ul: [
      'Despido improcedente: 33 días de salario por año trabajado, con tope de 24 mensualidades (art. 56.1 ET). Si tu contrato es anterior al 12 de febrero de 2012, el tramo previo se calcula a 45 días por año con los límites de la disposición transitoria 11.ª.',
      'Despido objetivo o colectivo: 20 días por año, máximo 12 mensualidades (art. 53.1.b ET).',
      'Fin de contrato temporal: 12 días por año (art. 49.1.c ET), salvo en los contratos formativos y en el de sustitución (antes, de interinidad). Si el contrato se firmó antes de 2015, son de 8 a 11 días según el año de firma (disposición transitoria 8.ª ET).',
      'Dimisión, mutuo acuerdo y despido disciplinario procedente: sin indemnización, pero con finiquito.',
      'Los períodos inferiores a un año se prorratean por meses, y los días sueltos cuentan como mes completo (criterio del Tribunal Supremo).',
    ] },
    { h: 'Cómo se calcula el salario diario', p: [
      'Se toma el salario bruto anual con las pagas extra incluidas y se divide entre 365. Ese salario diario multiplica los días de indemnización y los días de vacaciones pendientes. Los complementos salariales fijos cuentan; las dietas y gastos, no.',
    ] },
    { h: 'Impuestos y cotizaciones', p: [
      'La indemnización por despido no cotiza a la Seguridad Social y está exenta de IRPF hasta 180.000 € (art. 7.e de la Ley 35/2006). En el despido improcedente la exención exige que la improcedencia se reconozca en el acto de conciliación o en sentencia; en el despido objetivo no hace falta. La indemnización por fin de contrato temporal tributa: Hacienda no la considera exenta (consulta vinculante V1088-26).',
      'El salario del mes, las vacaciones no disfrutadas y, en el despido objetivo, los 15 días de preaviso no concedido tributan y cotizan (la Seguridad Social aplica este último criterio desde julio de 2026). La parte proporcional de pagas extra tributa, pero no vuelve a cotizar, porque las pagas ya cotizan cada mes por prorrata. En 2026 el trabajador aporta un 6,50 % en contratos indefinidos (6,55 % en temporales) con un tope: la base máxima de 5.101,20 € al mes, proporcional a los días. Lo que la supera paga la cuota de solidaridad, que para el trabajador es del 0,19 %, 0,21 % o 0,24 % según el tramo (art. 19 bis y DT 42.ª de la LGSS).',
    ] },
  ],
  faqTitle: 'Preguntas frecuentes',
  faq: [
    { q: '¿Cuál es la diferencia entre finiquito e indemnización?', a: 'El finiquito es lo que ya has generado y no te han pagado (días del mes, vacaciones, pagas extra) y se cobra siempre. La indemnización es una compensación por el despido y solo existe en algunos tipos: improcedente, objetivo o colectivo y fin de contrato temporal.' },
    { q: '¿Tengo derecho a indemnización si dimito?', a: 'No. En la dimisión voluntaria (art. 49.1.d ET) no hay indemnización legal, aunque sí cobras el finiquito completo. Si dimites por un incumplimiento grave de la empresa (art. 50 ET), la indemnización es la del despido improcedente, pero debe reconocerla un juez o la empresa.' },
    { q: '¿Cómo se cuentan los años para la indemnización?', a: 'Por meses completos de servicio. Los días que sobran cuentan como un mes entero: por ejemplo, 4 años, 3 meses y 2 días se calculan como 52 meses. Así lo aplica el Tribunal Supremo al prorrateo "por meses" que exige la ley.' },
    { q: '¿La indemnización paga IRPF?', a: 'La indemnización legal por despido está exenta hasta 180.000 €. En el despido improcedente, solo si la improcedencia se reconoce en conciliación (SMAC) o en sentencia; si la empresa la paga sin ese trámite, tributa. Lo que pase de 180.000 € o de lo que marca la ley tributa como salario, y la de fin de contrato temporal tributa siempre. Los días del mes, las vacaciones y las pagas extra del finiquito tributan.' },
    { q: '¿Qué pasa si mi contrato empezó antes del 12 de febrero de 2012?', a: 'Se aplican dos tramos: 45 días por año hasta el 11 de febrero de 2012 y 33 días por año desde el 12 de febrero de 2012. El total no puede superar 720 días de salario, salvo que el tramo antiguo ya los supere; en ese caso ese importe es el tope, con un máximo absoluto de 42 mensualidades.' },
    { q: '¿Mi convenio puede mejorar estas cantidades?', a: 'Sí. La calculadora aplica la ley general. Tu convenio colectivo, tu contrato o un acuerdo con la empresa pueden fijar más días de vacaciones, más pagas o una indemnización mayor, nunca menor que la legal.' },
  ],
};

const en: CountryContent = {
  intro: 'In Spain the final settlement ("finiquito") is what the company owes you on your last day, whatever the reason the contract ends. Severance pay is added only in certain dismissals. This calculator keeps both apart and shows the formula and the article of the Workers’ Statute (ET) behind each item.',
  sections: [
    { h: 'What the final settlement includes in Spain', ul: [
      'Salary for the days worked in the last month (art. 29 ET).',
      'Accrued, untaken holidays: at least 30 calendar days a year, pro rata for the time worked that year (art. 38 ET).',
      'The pro-rata share of the two extra payments if they are not spread across your monthly pay (art. 31 ET).',
      'In an objective dismissal, 15 days’ pay if the company did not give notice (art. 53.1.c ET).',
    ] },
    { h: 'How much severance pay is', ul: [
      'Unfair dismissal: 33 days’ pay per year of service, capped at 24 months’ salary (art. 56.1 ET). For contracts that started before 12 February 2012 the earlier period counts at 45 days per year, within the limits of transitional provision 11.',
      'Objective or collective dismissal: 20 days per year, capped at 12 months’ salary (art. 53.1.b ET).',
      'End of a fixed-term contract: 12 days per year (art. 49.1.c ET), except for training contracts and replacement (formerly interim) contracts. Contracts signed before 2015 get 8 to 11 days, depending on the year they were signed (transitional provision 8 ET).',
      'Resignation, mutual agreement and justified disciplinary dismissal: no severance, but the final settlement is still due.',
      'Periods under a year are pro-rated by months, and leftover days count as a full month (Supreme Court doctrine).',
    ] },
    { h: 'How the daily wage is worked out', p: [
      'Take the gross annual salary including extra payments and divide by 365. That daily wage multiplies the severance days and the outstanding holiday days. Fixed salary supplements count; expenses and per-diems do not.',
    ] },
    { h: 'Tax and social security', p: [
      'Dismissal severance carries no social security contributions and is exempt from income tax up to €180,000 (art. 7.e of Law 35/2006). For unfair dismissal the exemption requires the unfairness to be recognised at the conciliation hearing or in a court ruling; for objective dismissal it does not. Severance at the end of a fixed-term contract is taxed: the tax office does not treat it as exempt (binding ruling V1088-26).',
      'The salary for the final month, unused holidays and, in an objective dismissal, the 15 days’ pay for notice not given are taxed and subject to contributions (social security has applied this last rule since July 2026). The pro-rata extra payments are taxed but not contributed again, because extra payments already carry contributions every month pro rata. In 2026 the employee pays 6.50 % on permanent contracts (6.55 % on temporary ones) up to a cap: the maximum base of €5,101.20 per month, pro rata by days. Pay above it carries the solidarity contribution, 0.19 %, 0.21 % or 0.24 % for the employee depending on the band (art. 19 bis and transitional provision 42 of the LGSS).',
    ] },
  ],
  faqTitle: 'Frequently asked questions',
  faq: [
    { q: 'What is the difference between the final settlement and severance pay?', a: 'The final settlement is what you have already earned but not been paid (days of the month, holidays, extra payments) and is always due. Severance is compensation for the dismissal and only exists in some cases: unfair, objective or collective dismissal and the end of a fixed-term contract.' },
    { q: 'Am I entitled to severance if I resign?', a: 'No. There is no statutory severance on voluntary resignation (art. 49.1.d ET), although you do receive the full final settlement. If you resign because of a serious breach by the company (art. 50 ET), severance equals that of unfair dismissal, but a judge or the company must recognise it.' },
    { q: 'How are years counted for severance?', a: 'By full months of service. Leftover days count as a whole month: for example, 4 years, 3 months and 2 days are calculated as 52 months. This is how the Supreme Court applies the "by months" pro-rating required by law.' },
    { q: 'Is severance taxed?', a: 'Statutory dismissal severance is exempt up to €180,000. For unfair dismissal, only if the unfairness is recognised at conciliation (SMAC) or in court; if the company pays it without that step, it is taxed. Anything above €180,000 or above the legal amount is taxed as salary, and fixed-term contract severance is always taxed. Days of the month, holidays and extra payments in the settlement are taxed.' },
    { q: 'What if my contract started before 12 February 2012?', a: 'Two periods apply: 45 days per year up to 11 February 2012 and 33 days per year from 12 February 2012. The total cannot exceed 720 days’ pay unless the earlier period alone already exceeds it; in that case that amount is the cap, with an absolute maximum of 42 months’ salary.' },
    { q: 'Can my collective agreement improve these amounts?', a: 'Yes. The calculator applies the general law. Your collective agreement, your contract or a deal with the company can set more holiday days, more extra payments or higher severance, never less than the statutory amount.' },
  ],
};

export const ES_CONTENT: Partial<Record<Lang, CountryContent>> = { es, en };
