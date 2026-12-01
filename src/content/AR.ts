/* Texto explicativo de la página de Argentina (SEO y ayuda). Redactado con la Ley de Contrato de Trabajo 20.744 (LCT)
   tal como queda tras la Ley 27.802 (B.O. 6-3-2026), con las diferencias de la ley anterior donde importan.
   Cifras y artículos coherentes con src/engine/countries/ar/module.ts. */
import type { Lang } from '@/engine/types';
import type { CountryContent } from './types';

const es: CountryContent = {
  intro: 'La liquidación final es lo que la empresa te debe el día que termina la relación laboral, sea cual sea el motivo. En el despido sin causa se suman la indemnización por antigüedad, el preaviso y la integración del mes. Esta calculadora separa cada concepto y te enseña la fórmula y el artículo de la Ley de Contrato de Trabajo (LCT) que lo respalda, con las reglas de la Ley 27.802 para las salidas desde el 6 de marzo de 2026.',
  sections: [
    { h: 'Qué incluye la liquidación final en Argentina', ul: [
      'Los días trabajados del último mes.',
      'El aguinaldo (SAC) proporcional: la mitad de tu mejor sueldo del semestre, en proporción a los días trabajados en él (art. 123 LCT y Ley 23.041).',
      'Las vacaciones no gozadas del año: 14, 21, 28 o 35 días según tu antigüedad al 31 de diciembre, en proporción a lo trabajado ese año, a razón de tu sueldo dividido entre 25 por día (arts. 150, 155 y 156 LCT). Si entraste ese mismo año y no llegaste a la mitad, 1 día por cada 20 de trabajo efectivo (art. 153).',
      'En el despido sin causa, además: el preaviso no otorgado, la integración del mes de despido y la indemnización por antigüedad (arts. 231, 232, 233 y 245 LCT).',
      'Sobre el preaviso, la integración y las vacaciones no gozadas se suele sumar 1/12 de aguinaldo, como aplica la jurisprudencia mayoritaria.',
    ] },
    { h: 'Cómo se calcula la indemnización por despido', ul: [
      'Despido sin justa causa: un mes de sueldo por cada año de servicio o fracción de más de 3 meses (art. 245 LCT). Con 3 meses justos de fracción no se suma un año más. El mínimo es un mes de sueldo.',
      'Tope: la base no puede superar 3 veces el salario promedio de tu convenio colectivo, pero tampoco bajar del 67 % de tu remuneración. Ese piso lo fijó la Corte Suprema en el fallo "Vizzoti" (2004) y la Ley 27.802 lo escribió en el art. 245.',
      'Preaviso: 1 mes si tu antigüedad no pasa de 5 años y 2 meses si la supera (art. 231). En el período de prueba (6 meses) no hay indemnización; desde la Ley 27.802 tampoco preaviso (antes eran 15 días).',
      'Integración del mes de despido: si te despiden sin preaviso y no es el último día del mes, se pagan los días que faltan hasta fin de mes (art. 233).',
      'Fin de un contrato a plazo fijo de un año o más, con preaviso: la mitad de la indemnización del art. 245 (arts. 247 y 250). Si te despiden antes del vencimiento, desde la Ley 27.802 la indemnización se calcula con la antigüedad que habrías tenido al final del plazo (art. 95).',
      'Despido con justa causa, renuncia y mutuo acuerdo: sin indemnización legal, pero con liquidación final.',
    ] },
    { h: 'Qué sueldo se usa para la indemnización', p: [
      'La base es la mejor remuneración mensual, normal y habitual del último año (o del tiempo trabajado si es menor). Desde la Ley 27.802 la ley precisa que solo cuentan los conceptos de pago mensual: no entran el aguinaldo, las vacaciones ni los premios que no se pagan cada mes. Es habitual lo que cobraste al menos 6 meses en el último año calendario, y los variables (horas extra, comisiones, premios mensuales) se promedian en los últimos 6 meses o en el último año si te conviene más.',
      'El preaviso, la integración, los días trabajados, el aguinaldo y las vacaciones se calculan con tu sueldo mensual actual. Si tu mejor mes fue otro, indícalo en opciones avanzadas junto con el tope de tu convenio.',
    ] },
    { h: 'Aportes e impuesto a las Ganancias', p: [
      'Los días trabajados y el aguinaldo proporcional llevan los aportes del trabajador: 11 % de jubilación (Ley 24.241), 3 % para el PAMI (Ley 19.032) y 3 % de obra social (Ley 23.660), con el límite de la base imponible máxima que ANSES actualiza cada mes ($ 4.861.685,38 en noviembre de 2026, Resolución ANSES 304/2026). La indemnización por antigüedad, el preaviso, la integración y las vacaciones no gozadas no llevan aportes, porque la Ley 24.241 (art. 7) no los considera remuneración.',
      'En Ganancias, la indemnización por antigüedad en el despido está exenta (art. 26 inc. i de la ley del impuesto). El preaviso, en cambio, tributa porque esa misma norma lo excluye de la exención, y también tributan la integración, las vacaciones no gozadas y el aguinaldo. La retención depende de tus otros ingresos y deducciones del año; por eso la calculadora muestra el importe bruto.',
    ] },
  ],
  faqTitle: 'Preguntas frecuentes',
  faq: [
    { q: '¿Qué cambió con la reforma laboral de la Ley 27.802?', a: 'Para despidos desde el 6 de marzo de 2026: la base de la indemnización se limita a los conceptos mensuales (sin aguinaldo, vacaciones ni premios no mensuales), el piso del 67 % frente al tope pasa a estar en la ley, ya no hay preaviso en el período de prueba y el despido anticipado de un plazo fijo se indemniza con la antigüedad que se habría alcanzado al final del plazo. La fórmula de un sueldo por año se mantiene. La ley está cuestionada en la justicia: una cautelar pedida por la CGT la suspendió en parte entre el 30 de marzo y el 22 de abril de 2026, la Cámara del Trabajo la volvió a aplicar el 23 de abril y en julio la Cámara Contencioso Administrativo Federal confirmó el rechazo de esa cautelar. La sentencia de fondo sigue pendiente.' },
    { q: '¿Cuántos meses de indemnización me corresponden?', a: 'Uno por cada año trabajado y uno más si la fracción que sobra supera los 3 meses. Por ejemplo, 4 años y 3 meses justos son 4 sueldos; 4 años, 3 meses y 1 día son 5. Siempre al menos un sueldo, salvo en el período de prueba.' },
    { q: '¿Cobro indemnización si renuncio?', a: 'No. Con la renuncia (art. 240 LCT) cobras la liquidación final: días trabajados, aguinaldo y vacaciones proporcionales. Debes avisar con 15 días; si no lo haces, la empresa puede reclamarte ese salario. Si renuncias porque la empresa incumplió gravemente, puedes considerarte despedido (despido indirecto) y reclamar como despido sin causa.' },
    { q: '¿Qué es el tope del convenio y cómo me afecta?', a: 'Es un límite al sueldo que se usa para la indemnización: 3 veces el salario promedio de tu convenio colectivo. Solo afecta si tu sueldo lo supera. Aun así, la base no puede quedar por debajo del 67 % de tu remuneración, así que la reducción máxima es de un tercio.' },
    { q: '¿La indemnización paga Ganancias o aportes?', a: 'La indemnización por antigüedad del despido está exenta de Ganancias y no lleva aportes. El preaviso y la integración no llevan aportes, pero sí tributan Ganancias. Los días trabajados y el aguinaldo llevan aportes y Ganancias.' },
    { q: '¿Mi convenio puede darme más?', a: 'Sí. La calculadora aplica la ley general. Tu convenio colectivo, un estatuto especial (por ejemplo, construcción o casas particulares) o un acuerdo con la empresa pueden fijar otras reglas o importes mayores. La liquidación se paga dentro de los 4 días hábiles siguientes al fin de la relación (arts. 128 y 255 bis LCT); si se paga tarde, la deuda se actualiza por inflación (IPC) más un 3 % anual (art. 276 LCT), algo que aquí no se incluye. Las antiguas multas de las leyes 24.013 y 25.323 fueron derogadas por la Ley 27.742 (2024).' },
  ],
};

const en: CountryContent = {
  intro: 'In Argentina the final settlement ("liquidación final") is what your employer owes you on the day employment ends, whatever the reason. A dismissal without cause adds seniority severance, pay in lieu of notice and a top-up for the rest of the month. This calculator separates each item and shows the formula and the article of the Employment Contract Law (LCT) behind it, using the Law 27,802 rules for terminations from 6 March 2026.',
  sections: [
    { h: 'What the final settlement includes in Argentina', ul: [
      'The days worked in the final month.',
      'The pro-rata 13th-month bonus (SAC): half of your best monthly pay in the half-year, in proportion to the days you worked in it (art. 123 LCT and Law 23,041).',
      'Untaken holiday for the year: 14, 21, 28 or 35 days depending on your service at 31 December, pro rata for the time worked that year, valued at your monthly pay divided by 25 per day (arts. 150, 155 and 156 LCT). If you started that same year and worked less than half of it, 1 day per 20 days actually worked (art. 153).',
      'On dismissal without cause, also: pay in lieu of notice, the top-up for the dismissal month and seniority severance (arts. 231, 232, 233 and 245 LCT).',
      'Most case law adds 1/12 of 13th-month bonus to notice pay, the month top-up and untaken holiday.',
    ] },
    { h: 'How severance pay is worked out', ul: [
      'Dismissal without just cause: one month’s pay per year of service or part-year over 3 months (art. 245 LCT). A part-year of exactly 3 months does not add a year. The minimum is one month’s pay.',
      'Cap: the base cannot exceed 3 times the average pay under your collective agreement, but it cannot fall below 67 % of your pay either. The Supreme Court set that floor in "Vizzoti" (2004) and Law 27,802 wrote it into art. 245.',
      'Notice: 1 month if your service does not exceed 5 years and 2 months if it does (art. 231). During probation (6 months) there is no severance; since Law 27,802 there is no notice either (it used to be 15 days).',
      'Top-up for the dismissal month: if you are dismissed without notice on a day other than the last of the month, the remaining days of that month are paid (art. 233).',
      'End of a fixed-term contract of one year or more, with notice: half of the art. 245 severance (arts. 247 and 250). If you are dismissed before the end date, since Law 27,802 severance uses the service you would have had at the end of the term (art. 95).',
      'Dismissal with just cause, resignation and mutual agreement: no statutory severance, but the final settlement is still due.',
    ] },
    { h: 'Which pay is used for severance', p: [
      'The base is your best normal and regular monthly pay in the last year (or the time worked, if shorter). Since Law 27,802 the statute makes clear that only monthly items count: the 13th-month bonus, holiday pay and bonuses not paid every month are left out. Regular means paid in at least 6 months of the last calendar year, and variable pay (overtime, commission, monthly bonuses) is averaged over the last 6 months, or the last year if that is higher.',
      'Notice pay, the month top-up, days worked, the 13th-month bonus and holiday pay use your current monthly pay. If your best month was different, enter it in the advanced options together with your agreement cap.',
    ] },
    { h: 'Social security contributions and income tax', p: [
      'Days worked and the pro-rata 13th-month bonus carry the employee contributions: 11 % pension (Law 24,241), 3 % for PAMI (Law 19,032) and 3 % health insurance (Law 23,660), up to the maximum contribution base that ANSES updates every month (ARS 4,861,685.38 in November 2026, ANSES Resolution 304/2026). Seniority severance, notice pay, the month top-up and untaken holiday carry no contributions, because Law 24,241 (art. 7) does not treat them as pay.',
      'For income tax, seniority severance on dismissal is exempt (art. 26 (i) of the Income Tax Law). Notice pay is taxed because that same rule excludes it from the exemption, and so are the month top-up, untaken holiday and the 13th-month bonus. Withholding depends on your other income and allowances for the year, which is why the calculator shows the gross amount.',
    ] },
  ],
  faqTitle: 'Frequently asked questions',
  faq: [
    { q: 'What changed with the Law 27,802 labour reform?', a: 'For dismissals from 6 March 2026: the severance base is limited to monthly items (no 13th-month bonus, holiday pay or non-monthly bonuses), the 67 % floor against the cap is now in the statute, there is no notice during probation, and early dismissal from a fixed-term contract is compensated with the service you would have reached at the end of the term. The one-month-per-year formula stays. The law is being challenged in court: an injunction sought by the CGT union confederation suspended part of it from 30 March to 22 April 2026, the Labour Court of Appeal reinstated it on 23 April, and in July the Federal Administrative Court of Appeal upheld the refusal of that injunction. The ruling on the merits is still pending.' },
    { q: 'How many months of severance do I get?', a: 'One per year worked, plus one more if the remaining part-year is over 3 months. For example, exactly 4 years and 3 months gives 4 months’ pay; 4 years, 3 months and 1 day gives 5. Always at least one month, except during probation.' },
    { q: 'Do I get severance if I resign?', a: 'No. When you resign (art. 240 LCT) you get the final settlement: days worked, the pro-rata 13th-month bonus and holiday. You must give 15 days’ notice; otherwise your employer can claim that pay. If you resign because your employer seriously breached the contract, you can treat yourself as dismissed (constructive dismissal) and claim as for dismissal without cause.' },
    { q: 'What is the collective agreement cap and how does it affect me?', a: 'It limits the pay used for severance to 3 times the average pay under your collective agreement. It only matters if your pay is higher. Even then, the base cannot fall below 67 % of your pay, so the most it can cut is one third.' },
    { q: 'Is severance subject to income tax or contributions?', a: 'Seniority severance on dismissal is exempt from income tax and carries no contributions. Notice pay and the month top-up carry no contributions but are subject to income tax. Days worked and the 13th-month bonus carry both.' },
    { q: 'Can my collective agreement give me more?', a: 'Yes. The calculator applies the general law. Your collective agreement, a special statute (for example construction or domestic work) or a deal with your employer can set other rules or higher amounts. The final settlement is due within 4 working days after employment ends (arts. 128 and 255 bis LCT); if it is paid late, the debt is updated by inflation (CPI) plus 3 % a year (art. 276 LCT), which is not included here. The old penalties of Laws 24,013 and 25,323 were repealed by Law 27,742 (2024).' },
  ],
};

export const AR_CONTENT: Partial<Record<Lang, CountryContent>> = { es, en };
