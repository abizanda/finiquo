/* Texto explicativo de la página de CO (SEO y ayuda). Redactado con el Código Sustantivo del Trabajo, la Ley 2466 de 2025,
   la Ley 100 de 1993 y el Estatuto Tributario. Cifras de 2026: SMMLV 1.750.905 (Decreto 1469 de 2025), auxilio de transporte
   249.095 (Decreto 1470 de 2025) y UVT 52.374 (Resolución DIAN 000238 de 2025). */
import type { Lang } from '@/engine/types';
import type { CountryContent } from './types';

const es: CountryContent = {
  intro: 'La liquidación es lo que la empresa te debe el día que termina el contrato, sea cual sea el motivo: salario pendiente, cesantías, intereses, prima de servicios y vacaciones. La indemnización solo se suma si te despiden sin justa causa o si renuncias por una falta grave de la empresa. Esta calculadora separa cada concepto y te enseña la fórmula y el artículo del Código Sustantivo del Trabajo (CST) que lo respalda.',
  sections: [
    { h: 'Qué incluye la liquidación en Colombia', ul: [
      'Salario de los días trabajados del último mes y, si ganas hasta 2 SMMLV, el auxilio de transporte de esos días (249.095 pesos al mes en 2026).',
      'Cesantías: un mes de salario por año trabajado, en proporción al tiempo del año en curso (art. 249 CST). Las de años anteriores ya deberían estar en tu fondo de cesantías.',
      'Intereses sobre las cesantías: 12 % anual, en proporción a los días (Ley 52 de 1975).',
      'Prima de servicios: 30 días de salario por año, pagada por semestres. Se liquida la parte del semestre en curso (art. 306 CST).',
      'Vacaciones no disfrutadas: 15 días hábiles por año de servicio, en proporción al tiempo trabajado (art. 186 CST y Ley 995 de 2005).',
    ] },
    { h: 'Cuánto es la indemnización por despido sin justa causa', ul: [
      'Contrato a término indefinido con salario inferior a 10 SMMLV (17.509.050 pesos en 2026): 30 días de salario por el primer año y 20 días por cada año siguiente, en proporción a la fracción (art. 64 CST).',
      'Con un salario de 10 SMMLV o más: 20 días por el primer año y 15 por cada año siguiente.',
      'Contrato a término fijo: los salarios del tiempo que faltaba para el fin del plazo pactado.',
      'Contrato por obra o labor: el tiempo que faltaba para terminar la obra, con un mínimo de 15 días de salario.',
      'Quien tenía 10 años de servicio o más el 27 de diciembre de 2002 conserva la tabla anterior de la Ley 50 de 1990: 45 días por el primer año y 40 por cada año siguiente.',
      'La reforma laboral (Ley 2466 de 2025) no cambió estas cifras. Sí limitó el término fijo a 4 años y exige que el término fijo y la obra o labor consten por escrito.',
    ] },
    { h: 'Salario base y forma de contar los días', p: [
      'Se usa el último salario mensual si no ha cambiado en los 3 últimos meses; si es variable, el promedio del último año (art. 253 CST). El salario diario es el mensual dividido entre 30.',
      'Los días se cuentan con meses de 30 días y años de 360, como en la nómina: un año completo son 360 días y febrero completo cuenta 30. El auxilio de transporte se suma a la base de las cesantías, sus intereses y la prima, pero no a la de las vacaciones ni a la de la indemnización. Con salario integral (13 SMMLV o más, art. 132 CST) no hay cesantías, intereses ni prima, porque ya van incluidos; las vacaciones sí se pagan.',
    ] },
    { h: 'Impuestos y aportes', p: [
      'Salud (4 %) y pensión (4 %) se descuentan solo del salario de los días trabajados. Desde 4 SMMLV se suma el Fondo de Solidaridad Pensional (1 % o más). Cesantías, intereses, prima, auxilio de transporte e indemnización no cotizan, y las vacaciones compensadas al terminar tampoco, según el criterio mayoritario.',
      'En el impuesto de renta, las cesantías y sus intereses están exentos si tu salario medio de los últimos 6 meses no pasa de 350 UVT (18.330.900 pesos en 2026); por encima, la exención baja por tramos (art. 206.4 del Estatuto Tributario). La indemnización tributa como renta de trabajo con el 25 % exento, y si ganas más de 204 UVT al mes (10.684.296 pesos) la empresa retiene el 20 % (art. 401-3 ET). En el resto de pagos la retención depende de tus deducciones personales; por eso la calculadora muestra el importe bruto.',
    ] },
  ],
  faqTitle: 'Preguntas frecuentes',
  faq: [
    { q: '¿Qué diferencia hay entre liquidación e indemnización?', a: 'La liquidación es lo que ya generaste y no te han pagado: salario, cesantías, intereses, prima y vacaciones. Se paga siempre, también si renuncias o te despiden con justa causa. La indemnización compensa un despido sin justa causa o una renuncia provocada por una falta grave de la empresa.' },
    { q: '¿Me pagan indemnización si renuncio?', a: 'No, salvo que renuncies por una justa causa imputable al empleador del art. 62 CST (por ejemplo, que no te paguen el salario) y la expliques por escrito. En ese caso la indemnización es la del despido sin justa causa, pero si la empresa no la reconoce tendrás que reclamarla en una conciliación (por ejemplo, ante el inspector de trabajo) o ante el juez. Desde la Ley 2466 de 2025 debes avisar la renuncia con 30 días de antelación, y no pueden sancionarte si no lo haces.' },
    { q: '¿Cuánto me corresponde si llevo menos de un año?', a: 'En un contrato a término indefinido se pagan los 30 días completos (20 si ganas 10 SMMLV o más), aunque solo lleves unos meses. Las cesantías, los intereses, la prima y las vacaciones se pagan en proporción a los días trabajados. Si estabas en período de prueba, el contrato puede terminar sin indemnización.' },
    { q: '¿El auxilio de transporte cuenta en la liquidación?', a: 'Sí, si ganas hasta 2 SMMLV (3.501.810 pesos en 2026): se suma a la base de las cesantías, sus intereses y la prima. No cuenta para las vacaciones ni para la indemnización, que se calculan solo con el salario.' },
    { q: '¿Cuándo deben pagarme la liquidación?', a: 'Al terminar el contrato. Si la empresa no paga los salarios y prestaciones que debe, el art. 65 CST le impone una indemnización de un día de salario por cada día de retraso, hasta 24 meses (después, intereses de mora). Si ganas el salario mínimo, ese límite de 24 meses no se aplica.' },
    { q: '¿Mi contrato o la convención colectiva pueden mejorar estas cantidades?', a: 'Sí. La calculadora aplica la ley general. Tu contrato, una convención colectiva o un acuerdo pueden reconocer más, nunca menos de lo legal. El resultado es una estimación: revisa tu caso si tienes salario variable, pagos extralegales o alguna protección especial frente al despido.' },
  ],
};

const en: CountryContent = {
  intro: 'In Colombia the final settlement ("liquidación") is what the company owes you on your last day, whatever the reason the contract ends: outstanding salary, cesantías, their interest, the service bonus and holidays. Severance pay is added only if you are dismissed without just cause or resign because of a serious breach by the company. This calculator separates every item and shows the formula and the article of the Labour Code (CST) behind it.',
  sections: [
    { h: 'What the final settlement includes in Colombia', ul: [
      'Salary for the days worked in the last month and, if you earn up to 2 minimum wages, the transport allowance for those days (249,095 pesos a month in 2026).',
      'Cesantías: one month’s salary per year worked, pro rata for the current year (art. 249 CST). Earlier years should already be in your cesantías fund.',
      'Interest on cesantías: 12 % a year, pro rata by days (Law 52 of 1975).',
      'Service bonus (prima de servicios): 30 days’ salary a year, paid by half-years. The share of the current half-year is settled (art. 306 CST).',
      'Unused holidays: 15 working days per year of service, pro rata for the time worked (art. 186 CST and Law 995 of 2005).',
    ] },
    { h: 'How much severance is for dismissal without just cause', ul: [
      'Permanent contract with a salary below 10 minimum wages (17,509,050 pesos in 2026): 30 days’ salary for the first year and 20 days for each further year, pro rata for fractions (art. 64 CST).',
      'With a salary of 10 minimum wages or more: 20 days for the first year and 15 for each further year.',
      'Fixed-term contract: the wages for the time left until the agreed end date.',
      'Specific-job contract (obra o labor): the time the job still needed, with a minimum of 15 days’ salary.',
      'Anyone with 10 or more years of service on 27 December 2002 keeps the earlier table of Law 50 of 1990: 45 days for the first year and 40 for each further year.',
      'The labour reform (Law 2466 of 2025) did not change these figures. It did cap fixed-term contracts at 4 years and requires fixed-term and specific-job contracts to be in writing.',
    ] },
    { h: 'Base salary and how days are counted', p: [
      'The last monthly salary is used if it has not changed in the last 3 months; if it varies, the average of the last year (art. 253 CST). The daily wage is the monthly salary divided by 30.',
      'Days are counted with 30-day months and 360-day years, as in payroll: a full year is 360 days and a full February counts as 30. The transport allowance is added to the base for cesantías, their interest and the service bonus, but not for holidays or severance. With an all-inclusive salary (salario integral, 13 minimum wages or more, art. 132 CST) there are no cesantías, interest or service bonus, because they are already included; holidays are still paid.',
    ] },
    { h: 'Tax and contributions', p: [
      'Health (4 %) and pension (4 %) are deducted only from the salary for the days worked. From 4 minimum wages the Pension Solidarity Fund is added (1 % or more). Cesantías, interest, the service bonus, the transport allowance and severance carry no contributions, and neither do holidays paid out at the end, according to the majority view.',
      'For income tax, cesantías and their interest are exempt if your average salary over the last 6 months does not exceed 350 UVT (18,330,900 pesos in 2026); above that, the exemption falls by bands (art. 206.4 of the Tax Code). Severance is taxed as employment income with 25 % exempt, and if you earn more than 204 UVT a month (10,684,296 pesos) the company withholds 20 % (art. 401-3 ET). For the other payments withholding depends on your personal deductions, which is why the calculator shows the gross amount.',
    ] },
  ],
  faqTitle: 'Frequently asked questions',
  faq: [
    { q: 'What is the difference between the final settlement and severance pay?', a: 'The final settlement is what you have already earned but not been paid: salary, cesantías, interest, the service bonus and holidays. It is always due, including when you resign or are dismissed with just cause. Severance compensates a dismissal without just cause or a resignation caused by a serious breach by the company.' },
    { q: 'Do I get severance if I resign?', a: 'No, unless you resign for a just cause attributable to the employer under art. 62 CST (for example, unpaid wages) and state it in writing. In that case severance is the same as for dismissal without just cause, but if the company does not accept it you will have to claim it through conciliation (for example, before the labour inspector) or before a judge. Since Law 2466 of 2025 you must give 30 days’ notice of resignation, and you cannot be penalised if you do not.' },
    { q: 'What am I owed with less than a year of service?', a: 'On a permanent contract the full 30 days are paid (20 if you earn 10 minimum wages or more), even after only a few months. Cesantías, interest, the service bonus and holidays are paid pro rata for the days worked. If you were in your trial period, the contract can end without severance.' },
    { q: 'Does the transport allowance count in the settlement?', a: 'Yes, if you earn up to 2 minimum wages (3,501,810 pesos in 2026): it is added to the base for cesantías, their interest and the service bonus. It does not count for holidays or severance, which use the salary alone.' },
    { q: 'When must the settlement be paid?', a: 'When the contract ends. If the company does not pay the wages and benefits it owes, art. 65 CST makes it pay one day’s salary for each day of delay, up to 24 months (after that, late-payment interest). If you earn the minimum wage, the 24-month limit does not apply.' },
    { q: 'Can my contract or a collective agreement improve these amounts?', a: 'Yes. The calculator applies the general law. Your contract, a collective agreement or a settlement can grant more, never less than the statutory amount. The result is an estimate: check your case if your pay varies, you receive extra-statutory payments or you have special protection against dismissal.' },
  ],
};

export const CO_CONTENT: Partial<Record<Lang, CountryContent>> = { es, en };
