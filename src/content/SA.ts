/* Texto explicativo de la página de Arabia Saudí (SEO y ayuda). Redactado con el Labor Law vigente (texto consolidado del
   Ministerio de Recursos Humanos tras el Real Decreto M/44, en vigor desde el 19-2-2025), la infografía del Ministerio sobre
   la indemnización de fin de servicio y las páginas oficiales de la GOSI. Cifras coherentes con countries/sa/module.ts. */
import type { Lang } from '@/engine/types';
import type { CountryContent } from './types';

const es: CountryContent = {
  intro: 'Al terminar un contrato en Arabia Saudí la empresa debe pagarte la indemnización de fin de servicio (end-of-service award), los días trabajados y las vacaciones que no hayas disfrutado. Si el despido no tiene una causa legítima, se suma una compensación. Esta calculadora aplica el Labor Law con la reforma que entró en vigor el 19 de febrero de 2025 y te enseña la fórmula y el artículo de cada concepto. Es una estimación con la ley general: tu contrato puede mejorarla.',
  sections: [
    { h: 'Qué incluye la liquidación en Arabia Saudí', ul: [
      'Salario de los días trabajados del último mes. El mes cuenta como 30 días (art. 2).',
      'Vacaciones ganadas y no disfrutadas: al menos 21 días al año, 30 desde los 5 años seguidos con la misma empresa, en proporción al tiempo trabajado (arts. 109 y 111).',
      'Indemnización de fin de servicio: medio mes de salario por cada uno de los 5 primeros años y un mes por cada año siguiente (art. 84).',
      'Si la empresa termina un contrato indefinido sin respetar el preaviso de 60 días, el salario de esos 60 días (arts. 75 y 76).',
      'Si la terminación no tiene una causa legítima, la compensación del art. 77: 15 días de salario por año en contratos indefinidos o el salario del tiempo que faltaba en los temporales, con un mínimo de 2 meses.',
      'La empresa debe pagarlo todo en una semana desde el fin del contrato, o en dos semanas si eres tú quien lo termina (art. 88).',
    ] },
    { h: 'Cómo se calcula la indemnización de fin de servicio', ul: [
      'Se paga entera en toda terminación conforme a la ley que no sea una dimisión: despido, fin de contrato temporal, mutuo acuerdo o salida por incumplimiento de la empresa (art. 81). Las fracciones de año cuentan en proporción.',
      'Si dimites: nada con menos de 2 años seguidos de servicio; un tercio de 2 a 5 años; dos tercios con más de 5 y menos de 10; entera desde 10 años (art. 85).',
      'Excepciones con indemnización entera aunque dimitas: si te vas por fuerza mayor ajena a tu voluntad, y la trabajadora que termina el contrato en los 6 meses siguientes a su matrimonio o en los 3 meses siguientes al parto (art. 87).',
      'No hay indemnización si la empresa te despide por una de las faltas graves del art. 80 después de oírte, ni si el contrato termina durante el periodo de prueba (art. 54).',
    ] },
    { h: 'Qué salario se usa', p: [
      'Se toma el último salario mensual completo y la ley se refiere al salario real (art. 2): el salario base más las asignaciones fijas, como vivienda y transporte, y las comisiones y primas habituales. Si la empresa te da la vivienda en especie, cuenta como máximo por el valor de 2 meses de salario base al año, salvo que el contrato la valore en más. El contrato puede excluir las comisiones y porcentajes de ventas que suben y bajan (art. 86). El salario diario es el mensual dividido entre 30.',
    ] },
    { h: 'Impuestos y GOSI', p: [
      'Arabia Saudí no aplica impuesto sobre la renta a los salarios: el impuesto sobre la renta se cobra por la parte de los socios extranjeros en las sociedades residentes y a los no residentes por su actividad o sus rentas de fuente saudí (ZATCA). Ningún concepto de la liquidación paga impuestos.',
      'Solo los trabajadores saudíes cotizan a la GOSI, y solo sobre el salario de cada mes: salario base más vivienda, con un máximo de 45.000 SAR al mes. Quien se inscribió antes del 3 de julio de 2024 paga un 9 % de pensiones y un 0,75 % de SANED. Quien se inscribió por primera vez desde esa fecha paga un 10 % de pensiones desde julio de 2026, medio punto más cada año hasta el 11 %, más el 0,75 % de SANED. La indemnización de fin de servicio, las vacaciones pagadas al final, el preaviso y la compensación no cotizan. Los extranjeros no tienen descuentos de la GOSI.',
    ] },
  ],
  faqTitle: 'Preguntas frecuentes',
  faq: [
    { q: '¿Cobro la indemnización de fin de servicio si dimito?', a: 'Depende de los años seguidos de servicio: nada con menos de 2 años, un tercio de 2 a 5 años (5 incluidos), dos tercios con más de 5 y menos de 10, y entera desde 10 años (art. 85). Es entera aunque dimitas si te vas por fuerza mayor o, en el caso de una trabajadora, en los 6 meses siguientes al matrimonio o en los 3 meses siguientes al parto (art. 87).' },
    { q: '¿Qué me corresponde si me despiden sin causa legítima?', a: 'La indemnización de fin de servicio entera y la compensación del art. 77: 15 días de salario por año de servicio si el contrato es indefinido, o el salario del tiempo que faltaba si es temporal, y nunca menos de 2 meses de salario. Si tu contrato fija su propia compensación, se aplica esa. Si además la empresa no te dio el preaviso de 60 días en un contrato indefinido, se suma el salario de esos días.' },
    { q: '¿Qué preaviso hay que dar desde la reforma de 2025?', a: 'En los contratos indefinidos con salario mensual, la empresa debe avisar por escrito con al menos 60 días y el trabajador con al menos 30 (art. 75). Si el salario no es mensual, 30 días para los dos. Quien no respeta el preaviso paga el salario de ese periodo (art. 76). En los contratos temporales la dimisión se entiende aceptada si la empresa no responde en 30 días, y la empresa puede aplazarla hasta 60 días por necesidades del trabajo (art. 79 bis).' },
    { q: '¿Cuenta la asignación de vivienda en la indemnización?', a: 'Sí. La indemnización se calcula con el último salario real, que incluye el salario base y las asignaciones fijas como vivienda y transporte (art. 2). Si la vivienda te la da la empresa en especie, se valora como máximo en 2 meses de salario base al año, salvo que el contrato diga otra cosa. La GOSI, en cambio, solo cotiza sobre el salario base y la vivienda.' },
    { q: '¿Y si el contrato termina por mutuo acuerdo o al llegar su fecha de fin?', a: 'En los dos casos la indemnización de fin de servicio es entera: la ley solo la reduce en la dimisión (art. 85) y la elimina en el despido del art. 80, y el Ministerio indica que es entera en cualquier otra terminación conforme a la ley. El mutuo acuerdo debe constar por escrito con el consentimiento del trabajador (art. 74). No hay compensación del art. 77, salvo la que se pacte.' },
    { q: '¿Sirve para trabajadoras y trabajadores domésticos?', a: 'No. El Labor Law excluye a los trabajadores domésticos (art. 7), que tienen su propio reglamento y contratos a través de la plataforma Musaned. Tampoco se aplica a los funcionarios públicos. Esta calculadora sigue el Labor Law general del sector privado.' },
  ],
};

const en: CountryContent = {
  intro: 'When a contract ends in Saudi Arabia, the employer must pay your end-of-service award, the days you worked and any annual leave you did not take. If the termination has no legitimate reason, compensation is added. This calculator applies the Labor Law as amended by the reform in force since 19 February 2025 and shows the formula and the article behind each item. It is an estimate under the general law: your contract may improve on it.',
  sections: [
    { h: 'What the final settlement includes in Saudi Arabia', ul: [
      'Pay for the days worked in the last month. A month counts as 30 days (art. 2).',
      'Annual leave earned and not taken: at least 21 days a year, 30 after 5 consecutive years with the same employer, pro rata to the time worked (arts. 109 and 111).',
      'End-of-service award: half a month’s wage for each of the first 5 years and one month’s wage for each further year (art. 84).',
      'If the employer ends an open-ended contract without the 60 days’ notice, the pay for those 60 days (arts. 75 and 76).',
      'If the termination has no legitimate reason, the art. 77 compensation: 15 days’ wage per year on open-ended contracts or the wages for the rest of the term on fixed-term ones, with a minimum of 2 months.',
      'The employer must pay everything within one week of the end of the contract, or two weeks if you are the one who ends it (art. 88).',
    ] },
    { h: 'How the end-of-service award is calculated', ul: [
      'It is paid in full on any lawful termination other than resignation: dismissal, expiry of a fixed-term contract, mutual agreement or leaving over the employer’s breach (art. 81). Parts of a year count pro rata.',
      'If you resign: nothing with less than 2 consecutive years of service; one third from 2 to 5 years; two thirds with more than 5 and less than 10; the full award from 10 years (art. 85).',
      'Exceptions with the full award even on resignation: leaving because of force majeure beyond your control, and a female worker who ends the contract within 6 months of her marriage or 3 months of giving birth (art. 87).',
      'No award is due if the employer dismisses you for serious misconduct listed in art. 80 after hearing you, or if the contract ends during the probation period (art. 54).',
    ] },
    { h: 'Which wage is used', p: [
      'The basis is the last full monthly wage, and the law means the actual wage (art. 2): basic pay plus regular allowances such as housing and transport, and usual commissions and bonuses. Housing provided in kind counts at up to 2 months’ basic pay a year unless the contract values it higher. The contract may leave out commissions and sales percentages that rise and fall (art. 86). The daily wage is the monthly wage divided by 30.',
    ] },
    { h: 'Tax and GOSI', p: [
      'Saudi Arabia does not levy income tax on salaries: income tax applies to the share of foreign partners in resident companies and to non-residents on their business or Saudi-source income (ZATCA). No item in the final settlement is taxed.',
      'Only Saudi nationals pay employee contributions to GOSI, and only on each month’s wages: basic pay plus housing, up to SAR 45,000 a month. People registered before 3 July 2024 pay 9 % for annuities and 0.75 % for SANED. People first registered on or after that date pay 10 % for annuities from July 2026, rising by half a point a year to 11 %, plus 0.75 % for SANED. The end-of-service award, leave paid at the end, pay in lieu of notice and compensation carry no contributions. Expatriates have no GOSI deductions.',
    ] },
  ],
  faqTitle: 'Frequently asked questions',
  faq: [
    { q: 'Do I get the end-of-service award if I resign?', a: 'It depends on your consecutive years of service: nothing with less than 2 years, one third from 2 to 5 years (5 included), two thirds with more than 5 and less than 10, and the full award from 10 years (art. 85). You get the full award even on resignation if you leave because of force majeure or, for a female worker, within 6 months of marriage or 3 months of giving birth (art. 87).' },
    { q: 'What am I owed if I am dismissed without a legitimate reason?', a: 'The full end-of-service award and the art. 77 compensation: 15 days’ wage per year of service on an open-ended contract, or the wages for the rest of the term on a fixed-term one, and never less than 2 months’ wages. If your contract sets its own compensation, that applies instead. If the employer also failed to give 60 days’ notice on an open-ended contract, the pay for those days is added.' },
    { q: 'What notice is required since the 2025 reform?', a: 'On open-ended contracts with a monthly wage, the employer must give at least 60 days’ written notice and the worker at least 30 (art. 75). If the wage is not monthly, 30 days for both. A party that does not give notice pays the wages for that period (art. 76). On fixed-term contracts a resignation is deemed accepted if the employer does not reply within 30 days, and the employer may postpone it by up to 60 days if work requires it (art. 79 bis).' },
    { q: 'Does the housing allowance count towards the award?', a: 'Yes. The award uses the last actual wage, which includes basic pay and regular allowances such as housing and transport (art. 2). If the employer provides housing in kind, it is valued at up to 2 months’ basic pay a year unless the contract says otherwise. GOSI contributions, by contrast, are charged only on basic pay and housing.' },
    { q: 'What if the contract ends by mutual agreement or on its end date?', a: 'In both cases the end-of-service award is paid in full: the law only reduces it on resignation (art. 85) and removes it for an art. 80 dismissal, and the Ministry states it is paid in full on any other lawful termination. A mutual agreement must be in writing with the worker’s consent (art. 74). No art. 77 compensation is due unless agreed.' },
    { q: 'Does it apply to domestic workers?', a: 'No. The Labor Law excludes domestic workers (art. 7), who have their own regulation and contracts through the Musaned platform. It does not apply to civil servants either. This calculator follows the general private-sector Labor Law.' },
  ],
};

const ar: CountryContent = {
  intro: 'عند انتهاء عقد العمل في المملكة العربية السعودية، يجب على صاحب العمل أن يدفع لك مكافأة نهاية الخدمة وأجر الأيام التي عملتها والإجازة السنوية التي لم تتمتع بها. وإذا لم يكن لإنهاء العقد سبب مشروع، يضاف إلى ذلك تعويض. تطبق هذه الحاسبة نظام العمل بعد التعديلات التي دخلت حيز التنفيذ في 19 فبراير 2025، وتعرض لك المعادلة والمادة النظامية لكل بند. وهي تقدير وفق النظام العام، وقد يمنحك عقدك ما هو أفضل منه.',
  sections: [
    { h: 'ما الذي تشمله المستحقات النهائية في المملكة العربية السعودية', ul: [
      'أجر الأيام التي عملتها في الشهر الأخير. ويُحسب الشهر 30 يومًا (المادة 2).',
      'الإجازة السنوية المستحقة التي لم تتمتع بها: 21 يومًا على الأقل في السنة، و30 يومًا بعد 5 سنوات متصلة لدى صاحب العمل نفسه، بنسبة مدة العمل (المادة 109 والمادة 111).',
      'مكافأة نهاية الخدمة: أجر نصف شهر عن كل سنة من السنوات الخمس الأولى، وأجر شهر عن كل سنة من السنوات التالية (المادة 84).',
      'أجر فترة الإشعار البالغة 60 يومًا، إذا أنهى صاحب العمل عقدًا غير محدد المدة دون مراعاتها (المادة 75 والمادة 76).',
      'التعويض المنصوص عليه في المادة 77 إذا لم يكن لإنهاء العقد سبب مشروع: أجر 15 يومًا عن كل سنة في العقود غير محددة المدة، أو أجر المدة الباقية من العقد في العقود محددة المدة، على ألا يقل عن أجر شهرين.',
      'يجب على صاحب العمل أن يدفع ذلك كله خلال أسبوع من تاريخ انتهاء العقد، أو خلال أسبوعين إذا كنت أنت من أنهى العقد (المادة 88).',
    ] },
    { h: 'كيف تُحسب مكافأة نهاية الخدمة', ul: [
      'تُدفع كاملة عند كل إنهاء للعقد وفق النظام غير الاستقالة: الفصل، وانتهاء العقد محدد المدة، والاتفاق بين الطرفين، وترك العمل بسبب إخلال صاحب العمل بالتزاماته (المادة 81). وتُحسب أجزاء السنة بنسبتها.',
      'إذا استقلت: لا شيء إذا كانت مدة خدمتك المتصلة أقل من سنتين، وثلث المكافأة من سنتين إلى 5 سنوات، وثلثاها إذا زادت على 5 سنوات وقلت عن 10، والمكافأة كاملة من 10 سنوات فأكثر (المادة 85).',
      'استثناءات تُستحق فيها المكافأة كاملة رغم الاستقالة: إذا تركت العمل لقوة قاهرة خارجة عن إرادتك، وإذا أنهت العاملة العقد خلال 6 أشهر من تاريخ زواجها أو خلال 3 أشهر من تاريخ وضعها (المادة 87).',
      'لا تُستحق المكافأة إذا فصلك صاحب العمل بسبب إحدى المخالفات الجسيمة الواردة في المادة 80 بعد سماع أقوالك، ولا إذا انتهى العقد خلال فترة التجربة (المادة 54).',
    ] },
    { h: 'ما الأجر الذي يُعتمد في الحساب', p: [
      'يُعتمد آخر أجر شهري كامل، والمقصود به في النظام الأجر الفعلي (المادة 2): الأجر الأساسي مضافًا إليه البدلات الثابتة، مثل بدل السكن وبدل النقل، والعمولات والمنح المعتادة. وإذا وفّر لك صاحب العمل السكن عينًا، يُقدَّر بما لا يزيد على الأجر الأساسي لشهرين عن كل سنة، ما لم يقدّره العقد بأكثر من ذلك. ويجوز أن ينص العقد على استبعاد العمولات والنسب المئوية من المبيعات التي تتغير صعودًا وهبوطًا (المادة 86). والأجر اليومي هو الأجر الشهري مقسومًا على 30.',
    ] },
    { h: 'الضرائب والتأمينات الاجتماعية (GOSI)', p: [
      'لا تفرض المملكة العربية السعودية ضريبة دخل على الرواتب: تُفرض ضريبة الدخل على حصة الشركاء الأجانب في الشركات المقيمة، وعلى غير المقيمين عن نشاطهم أو دخلهم من مصدر في المملكة (هيئة الزكاة والضريبة والجمارك، ZATCA). ولا يخضع أي بند من المستحقات النهائية للضريبة.',
      'لا يدفع حصة العامل من اشتراكات المؤسسة العامة للتأمينات الاجتماعية (GOSI) إلا العاملون السعوديون، وعلى أجر كل شهر فقط: الأجر الأساسي مضافًا إليه بدل السكن، بحد أقصى 45,000 ريال في الشهر. ومن سُجّل قبل 3 يوليو 2024 يدفع 9% لفرع المعاشات و0.75% لنظام ساند (SANED). ومن سُجّل لأول مرة في ذلك التاريخ أو بعده يدفع 10% للمعاشات اعتبارًا من يوليو 2026، وترتفع النسبة نصف نقطة كل سنة حتى تبلغ 11%، إضافة إلى 0.75% لساند. ولا تخضع للاشتراكات مكافأة نهاية الخدمة ولا الإجازة المدفوعة عند انتهاء العقد ولا بدل الإشعار ولا التعويض. ولا تُقتطع من العمال الوافدين أي اشتراكات للتأمينات الاجتماعية.',
    ] },
  ],
  faqTitle: 'الأسئلة الشائعة',
  faq: [
    { q: 'هل أستحق مكافأة نهاية الخدمة إذا استقلت؟', a: 'يعتمد ذلك على سنوات خدمتك المتصلة: لا شيء إذا كانت أقل من سنتين، وثلث المكافأة من سنتين إلى 5 سنوات (بما فيها السنة الخامسة)، وثلثاها إذا زادت على 5 سنوات وقلت عن 10، والمكافأة كاملة من 10 سنوات فأكثر (المادة 85). وتُستحق كاملة رغم الاستقالة إذا تركت العمل لقوة قاهرة، أو بالنسبة إلى العاملة إذا أنهت العقد خلال 6 أشهر من الزواج أو خلال 3 أشهر من الوضع (المادة 87).' },
    { q: 'ما الذي أستحقه إذا فُصلت دون سبب مشروع؟', a: 'مكافأة نهاية الخدمة كاملة والتعويض المنصوص عليه في المادة 77: أجر 15 يومًا عن كل سنة من سنوات الخدمة إذا كان العقد غير محدد المدة، أو أجر المدة الباقية من العقد إذا كان محدد المدة، على ألا يقل التعويض في أي حال عن أجر شهرين. وإذا حدد عقدك تعويضًا خاصًا، يُطبَّق ما حدده العقد. وإذا لم يمنحك صاحب العمل كذلك فترة الإشعار البالغة 60 يومًا في عقد غير محدد المدة، يضاف أجر هذه الأيام.' },
    { q: 'ما فترة الإشعار المطلوبة منذ تعديلات 2025؟', a: 'في العقود غير محددة المدة التي يُدفع فيها الأجر شهريًا، يجب على صاحب العمل أن يُشعر العامل كتابةً قبل 60 يومًا على الأقل، وعلى العامل أن يُشعر صاحب العمل قبل 30 يومًا على الأقل (المادة 75). وإذا لم يكن الأجر شهريًا، فالمدة 30 يومًا للطرفين. ومن لم يلتزم بفترة الإشعار يدفع أجر هذه الفترة (المادة 76). وفي العقود محددة المدة تُعد الاستقالة مقبولة إذا لم يرد صاحب العمل خلال 30 يومًا، ويجوز لصاحب العمل تأجيلها مدة لا تزيد على 60 يومًا إذا اقتضت مصلحة العمل ذلك (المادة 79 مكرر).' },
    { q: 'هل يدخل بدل السكن في حساب مكافأة نهاية الخدمة؟', a: 'نعم. تُحسب المكافأة على أساس آخر أجر فعلي، وهو يشمل الأجر الأساسي والبدلات الثابتة مثل بدل السكن وبدل النقل (المادة 2). وإذا وفّر لك صاحب العمل السكن عينًا، يُقدَّر بما لا يزيد على الأجر الأساسي لشهرين عن كل سنة، ما لم ينص العقد على غير ذلك. أما اشتراكات التأمينات الاجتماعية (GOSI) فلا تُحسب إلا على الأجر الأساسي وبدل السكن.' },
    { q: 'وماذا لو انتهى العقد باتفاق الطرفين أو بانتهاء مدته؟', a: 'في الحالتين تُستحق مكافأة نهاية الخدمة كاملة: فالنظام لا يُنقصها إلا عند الاستقالة (المادة 85)، ويُسقطها عند الفصل وفق المادة 80، وتوضح وزارة الموارد البشرية والتنمية الاجتماعية أنها تُستحق كاملة في أي إنهاء آخر للعقد وفق النظام. ويجب أن يكون الاتفاق بين الطرفين مكتوبًا وبموافقة العامل (المادة 74). ولا يُستحق تعويض المادة 77 إلا إذا اتُّفق عليه.' },
    { q: 'هل تنطبق الحاسبة على العمالة المنزلية؟', a: 'لا. يستثني نظام العمل العمالة المنزلية (المادة 7)، إذ تخضع للائحة خاصة بها وتُبرم عقودها عبر منصة مساند. ولا ينطبق النظام كذلك على الموظفين الحكوميين. وتتبع هذه الحاسبة نظام العمل العام في القطاع الخاص.' },
  ],
};

export const SA_CONTENT: Partial<Record<Lang, CountryContent>> = { es, en, ar };
