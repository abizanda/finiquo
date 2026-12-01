/* Texto explicativo de la página de Emiratos Árabes Unidos (SEO y ayuda). Redactado con el Federal Decree-Law No. 33 of 2021,
   su Reglamento (Cabinet Resolution No. 1 of 2022) y las guías oficiales de u.ae; cifras y artículos coherentes con el módulo. */
import type { Lang } from '@/engine/types';
import type { CountryContent } from './types';

const es: CountryContent = {
  intro: 'Al terminar tu contrato en los Emiratos Árabes Unidos, la empresa debe pagarte en 14 días la gratificación de fin de servicio, las vacaciones no disfrutadas y, si no se respetó el preaviso, su compensación (art. 53 del Decreto-ley federal 33/2021). Esta calculadora separa cada concepto y te enseña la fórmula y el artículo de la ley. Es una estimación con la ley federal para trabajadores extranjeros del sector privado.',
  sections: [
    { h: 'Qué incluye la liquidación en los EAU', ul: [
      'Gratificación de fin de servicio, si llevas al menos un año de servicio continuo (art. 51).',
      'Vacaciones anuales no disfrutadas: 30 días por año de servicio, 2 días por mes si llevas entre 6 meses y un año, y la parte proporcional del último año. Se pagan con el salario base (art. 29).',
      'Compensación por preaviso si la empresa termina el contrato sin respetar el preaviso pactado, que va de 30 a 90 días. Se paga con el salario total (art. 43).',
      'Los salarios y otros importes pendientes que fije tu contrato también se deben, pero no entran en este cálculo.',
    ] },
    { h: 'Cómo se calcula la gratificación de fin de servicio', ul: [
      '21 días de salario base por cada uno de los 5 primeros años y 30 días por cada año siguiente (art. 51.2).',
      'Con un año cumplido, las fracciones de año se pagan a prorrata; con menos de un año no hay gratificación (art. 51.3).',
      'Los días de ausencia sin sueldo no cuentan como antigüedad (art. 51.4).',
      'El total no puede superar 2 años de salario (art. 51.6). Se aplica sobre el salario base, como hacen los tribunales: el tope se alcanza con unos 25 años y medio de servicio.',
      'Desde el 2 de febrero de 2022 da igual cómo termine el contrato: dimisión, fin de plazo, acuerdo o despido, incluido el despido sin preaviso del art. 44. La ley de 1980 recortaba la gratificación al dimitir de un contrato indefinido antes de 5 años; la actual no. Si empezaste con un contrato indefinido de la ley de 1980, el art. 68.3 permite a la empresa calcular la gratificación con las reglas de esa ley, y no está claro si eso sigue valiendo para el tiempo anterior a la conversión.',
    ] },
    { h: 'Salario base y salario diario', p: [
      'La gratificación y las vacaciones se calculan con el último salario base del contrato, sin subsidios de vivienda, transporte ni otros (arts. 1 y 51.5). El preaviso, en cambio, se paga con el salario total, que suma esos subsidios (art. 43).',
      'El salario diario es el salario mensual dividido entre 30, porque la ley cuenta el mes como 30 días y el año como 365 (art. 67). Con 10.000 AED de salario base, cada uno de los 5 primeros años vale 7.000 AED y cada año siguiente, 10.000 AED.',
    ] },
    { h: 'Impuestos, cotizaciones y casos especiales', p: [
      'En los EAU no hay impuesto sobre la renta de las personas y los trabajadores extranjeros no cotizan a la seguridad social: lo que cobras es el importe bruto.',
      'Los emiratíes reciben el fin de servicio según la ley de pensiones, y los nacionales de otros países del CCG suelen cotizar al régimen de su país a través de la GPSSA. En las zonas francas financieras (DIFC y ADGM) rigen leyes laborales propias. A tiempo parcial, la gratificación es proporcional a tus horas. Si tu empresa te inscribió en el sistema de ahorro alternativo, desde esa fecha cobras el saldo del fondo en lugar de la gratificación.',
    ] },
  ],
  faqTitle: 'Preguntas frecuentes',
  faq: [
    { q: '¿Pierdo la gratificación si dimito?', a: 'No. Desde el 2 de febrero de 2022 la dimisión no reduce la gratificación: cobras lo mismo que si la empresa termina el contrato, siempre que lleves al menos un año. Debes dar el preaviso de tu contrato; si no lo cumples, debes a la empresa tu salario total de esos días (art. 43). El caso dudoso es el de quien empezó con un contrato indefinido de la ley de 1980: el art. 68.3 permite a la empresa aplicar las reglas de esa ley, que reducían la gratificación al dimitir antes de 5 años.' },
    { q: '¿Y si me despiden sin preaviso por el art. 44?', a: 'La gratificación se mantiene: la ley prevé el despido disciplinario conservando ese derecho (art. 39) y el art. 51 no hace excepciones. La empresa sí puede descontar lo que le debas por ley o por sentencia (art. 51.7). En este despido no hay preaviso ni compensación por él.' },
    { q: '¿Por qué se usa el salario base y no el total?', a: 'Porque la ley calcula la gratificación con el último salario base (art. 51.5) y lo define sin subsidios ni prestaciones en especie (art. 1). Por eso un paquete con un salario base bajo y subsidios altos da una gratificación menor. El salario total solo se usa para el preaviso.' },
    { q: '¿Qué pasa si llevo menos de un año?', a: 'No hay gratificación (art. 51.2). Sí cobras las vacaciones no disfrutadas, que entre 6 meses y un año se generan a 2 días por mes (art. 29), y la compensación por preaviso si la empresa no lo respeta.' },
    { q: '¿Cuándo me tienen que pagar?', a: 'En los 14 días siguientes al fin del contrato (art. 53). Si no te pagan, puedes presentar una reclamación ante el Ministerio de Recursos Humanos y Emiratización (MOHRE).' },
    { q: '¿Siguen existiendo los contratos indefinidos?', a: 'No. Desde 2022 todos los contratos tienen fecha de fin y los indefinidos de la ley de 1980 tuvieron que convertirse. Si al llegar la fecha no se renueva, cobras la gratificación como en cualquier otro caso. Si sigues trabajando sin firmar nada, el contrato se prorroga en las mismas condiciones (art. 8).' },
  ],
};

const en: CountryContent = {
  intro: 'When your contract ends in the United Arab Emirates, the company must pay you within 14 days your end-of-service gratuity, your unused annual leave and, if the notice period was not honoured, payment in lieu of notice (Article 53 of Federal Decree-Law No. 33 of 2021). This calculator keeps each item apart and shows the formula and the article of the law behind it. It is an estimate under the federal law for expatriate private-sector workers.',
  sections: [
    { h: 'What the final settlement includes in the UAE', ul: [
      'End-of-service gratuity, if you have at least one year of continuous service (Article 51).',
      'Unused annual leave: 30 days per year of service, 2 days a month if you have served between 6 months and a year, plus the pro-rata share of the last year. Paid on the basic wage (Article 29).',
      'Payment in lieu of notice if the company ends the contract without honouring the agreed notice period of 30 to 90 days. Paid on the total wage (Article 43).',
      'Outstanding wages and any other amounts set by your contract are also due, but they are not part of this calculation.',
    ] },
    { h: 'How the end-of-service gratuity is worked out', ul: [
      '21 days’ basic wage for each of the first 5 years and 30 days for each year after that (Article 51(2)).',
      'Once you have completed a year, part years are paid pro rata; with less than a year there is no gratuity (Article 51(3)).',
      'Days of unpaid absence do not count as service (Article 51(4)).',
      'The total cannot exceed 2 years’ wage (Article 51(6)). It is applied to the basic wage, as the courts do: the cap is reached after about 25 and a half years of service.',
      'Since 2 February 2022 it does not matter how the contract ends: resignation, end of term, agreement or dismissal, including dismissal without notice under Article 44. The 1980 law cut the gratuity when you resigned from an open-ended contract before 5 years; the current law does not. If you started on an open-ended contract under the 1980 law, Article 68(3) lets the employer calculate the gratuity under that law’s rules, and it is not settled whether this still applies to the service before the contract was converted.',
    ] },
    { h: 'Basic wage and daily wage', p: [
      'Gratuity and leave pay are based on the last basic wage in your contract, without housing, transport or other allowances (Articles 1 and 51(5)). Notice pay, by contrast, is based on the total wage, which includes those allowances (Article 43).',
      'The daily wage is the monthly wage divided by 30, because the law counts a month as 30 days and a year as 365 (Article 67). With a basic wage of AED 10,000, each of the first 5 years is worth AED 7,000 and each later year AED 10,000.',
    ] },
    { h: 'Tax, contributions and special cases', p: [
      'The UAE has no personal income tax and expatriate workers pay no social security contributions: what you receive is the gross amount.',
      'UAE nationals receive end-of-service benefits under the pensions law, and nationals of other GCC states usually contribute to their home scheme through the GPSSA. The financial free zones (DIFC and ADGM) have their own employment laws. For part-time work, the gratuity is in proportion to your hours. If your employer enrolled you in the alternative savings scheme, from that date you receive the fund balance instead of the gratuity.',
    ] },
  ],
  faqTitle: 'Frequently asked questions',
  faq: [
    { q: 'Do I lose my gratuity if I resign?', a: 'No. Since 2 February 2022 resigning does not reduce the gratuity: you receive the same as if the company ended the contract, provided you have at least one year of service. You must give the notice set in your contract; if you do not, you owe the company your total wage for those days (Article 43). The unclear case is someone who started on an open-ended contract under the 1980 law: Article 68(3) lets the employer apply that law’s rules, which reduced the gratuity on resignation before 5 years.' },
    { q: 'What if I am dismissed without notice under Article 44?', a: 'The gratuity is still due: the law provides for disciplinary dismissal while preserving that right (Article 39), and Article 51 makes no exceptions. The company may, however, deduct amounts you owe under the law or a court ruling (Article 51(7)). This dismissal carries no notice and no payment in lieu.' },
    { q: 'Why is the basic wage used rather than the total?', a: 'Because the law bases the gratuity on the last basic wage (Article 51(5)) and defines it without allowances or benefits in kind (Article 1). That is why a package with a low basic wage and high allowances gives a smaller gratuity. The total wage is only used for notice pay.' },
    { q: 'What if I have worked less than a year?', a: 'There is no gratuity (Article 51(2)). You still receive pay for unused annual leave, which accrues at 2 days a month between 6 months and a year (Article 29), and payment in lieu of notice if the company does not honour it.' },
    { q: 'When must I be paid?', a: 'Within 14 days of the end of the contract (Article 53). If you are not paid, you can file a complaint with the Ministry of Human Resources and Emiratisation (MOHRE).' },
    { q: 'Do open-ended contracts still exist?', a: 'No. Since 2022 every contract has an end date, and open-ended contracts under the 1980 law had to be converted. If the contract is not renewed when it ends, you receive your gratuity as in any other case. If you keep working without signing anything, the contract is extended on the same terms (Article 8).' },
  ],
};

const ar: CountryContent = {
  intro: 'عند انتهاء عقد عملك في دولة الإمارات العربية المتحدة، يلتزم صاحب العمل بأن يدفع لك خلال 14 يوماً مكافأة نهاية الخدمة، وبدل أيام الإجازة السنوية غير المستخدمة، وبدل مهلة الإنذار إذا لم يُلتزم بها (المادة 53 من المرسوم بقانون اتحادي رقم 33 لسنة 2021). تحسب هذه الحاسبة كل بند على حدة، وتبيّن لك المعادلة والمادة القانونية التي يستند إليها. والنتيجة تقدير وفق القانون الاتحادي المطبق على العمال الوافدين في القطاع الخاص.',
  sections: [
    { h: 'ما تشمله مستحقات نهاية الخدمة في الإمارات', ul: [
      'مكافأة نهاية الخدمة، إذا أمضيت سنة على الأقل في خدمة متصلة (المادة 51).',
      'أيام الإجازة السنوية غير المستخدمة: 30 يوماً عن كل سنة خدمة، ويومان عن كل شهر إذا كانت مدة خدمتك بين 6 أشهر وسنة، إضافة إلى الحصة النسبية من السنة الأخيرة. ويُدفع بدلها على أساس الأجر الأساسي (المادة 29).',
      'بدل مهلة الإنذار إذا أنهى صاحب العمل العقد دون مراعاة مهلة الإنذار المتفق عليها، وهي من 30 إلى 90 يوماً. ويُدفع على أساس الأجر الإجمالي (المادة 43).',
      'تُستحق أيضاً الأجور المتأخرة وأي مبالغ أخرى ينص عليها عقدك، لكنها لا تدخل في هذا الحساب.',
    ] },
    { h: 'كيف تُحسب مكافأة نهاية الخدمة', ul: [
      'أجر 21 يوماً من الأجر الأساسي عن كل سنة من سنوات الخدمة الخمس الأولى، وأجر 30 يوماً عن كل سنة تزيد على ذلك (البند 2 من المادة 51).',
      'بعد إتمام سنة في الخدمة، تُحتسب كسور السنة بنسبة ما قضيته منها في العمل؛ وإذا كانت مدة خدمتك أقل من سنة فلا تستحق مكافأة (البند 3 من المادة 51).',
      'لا تدخل أيام الغياب عن العمل دون أجر في حساب مدة الخدمة (البند 4 من المادة 51).',
      'لا يجوز أن يزيد مجموع المكافأة على أجر سنتين (البند 6 من المادة 51). ويُطبَّق هذا الحد على الأجر الأساسي كما تفعل المحاكم، فيُبلغ الحد الأقصى بعد نحو 25 سنة ونصف من الخدمة.',
      'منذ 2 فبراير 2022 لا يهم سبب انتهاء العقد: الاستقالة، أو انتهاء مدته، أو الاتفاق، أو الفصل، بما في ذلك الفصل دون إنذار وفق المادة 44. كان قانون 1980 يُنقص المكافأة عند الاستقالة من عقد غير محدد المدة قبل إتمام 5 سنوات، أما القانون الحالي فلا يفعل ذلك. وإذا بدأت العمل بعقد غير محدد المدة في ظل قانون 1980، فإن البند 3 من المادة 68 يتيح لصاحب العمل حساب المكافأة وفق قواعد ذلك القانون، وليس واضحاً ما إذا كان ذلك لا يزال يسري على مدة الخدمة السابقة لتحويل العقد.',
    ] },
    { h: 'الأجر الأساسي والأجر اليومي', p: [
      'تُحسب المكافأة وبدل الإجازة على أساس آخر أجر أساسي منصوص عليه في العقد، دون بدلات السكن أو المواصلات أو غيرها (المادة 1 والبند 5 من المادة 51). أما بدل مهلة الإنذار فيُدفع على أساس الأجر الإجمالي الذي يشمل هذه البدلات (المادة 43).',
      'الأجر اليومي هو الأجر الشهري مقسوماً على 30، لأن القانون يحسب الشهر 30 يوماً والسنة 365 يوماً (المادة 67). فإذا كان أجرك الأساسي 10,000 درهم، فإن كل سنة من السنوات الخمس الأولى تساوي 7,000 درهم، وكل سنة بعدها تساوي 10,000 درهم.',
    ] },
    { h: 'الضرائب والاشتراكات والحالات الخاصة', p: [
      'لا تفرض دولة الإمارات ضريبة على دخل الأفراد، ولا يدفع العمال الوافدون اشتراكات في الضمان الاجتماعي، فما تتقاضاه هو المبلغ الإجمالي.',
      'يحصل المواطنون الإماراتيون على مستحقات نهاية الخدمة وفق قانون المعاشات، وعادةً ما يشترك مواطنو دول مجلس التعاون الخليجي الأخرى في نظام بلدهم عن طريق الهيئة العامة للمعاشات والتأمينات الاجتماعية. وتطبق المناطق الحرة المالية (مركز دبي المالي العالمي وسوق أبوظبي العالمي) قوانين عمل خاصة بها. وفي العمل الجزئي، تكون المكافأة بنسبة ساعات عملك. وإذا سجّلك صاحب العمل في نظام الادخار البديل، فإنك تحصل اعتباراً من تاريخ التسجيل على رصيدك في الصندوق بدلاً من المكافأة.',
    ] },
  ],
  faqTitle: 'الأسئلة الشائعة',
  faq: [
    { q: 'هل أفقد مكافأة نهاية الخدمة إذا قدّمت استقالتي؟', a: 'لا. منذ 2 فبراير 2022 لم تعد الاستقالة تُنقص المكافأة: فتحصل على المبلغ نفسه كما لو أنهى صاحب العمل العقد، بشرط أن تكون قد أمضيت سنة على الأقل في الخدمة. وعليك الالتزام بمهلة الإنذار المحددة في عقدك؛ وإذا لم تلتزم بها، تدين لصاحب العمل بأجرك الإجمالي عن تلك الأيام (المادة 43). والحالة غير المحسومة هي حالة من بدأ العمل بعقد غير محدد المدة في ظل قانون 1980: إذ يتيح البند 3 من المادة 68 لصاحب العمل تطبيق قواعد ذلك القانون، التي كانت تُنقص المكافأة عند الاستقالة قبل إتمام 5 سنوات.' },
    { q: 'وماذا لو فُصلت دون إنذار وفق المادة 44؟', a: 'تبقى المكافأة مستحقة: فالقانون ينص على الفصل التأديبي مع الاحتفاظ بهذا الحق (المادة 39)، ولا تتضمن المادة 51 أي استثناء. غير أنه يجوز لصاحب العمل أن يقتطع ما تدين به له بموجب القانون أو حكم قضائي (البند 7 من المادة 51). ولا توجد في هذا الفصل مهلة إنذار ولا بدل عنها.' },
    { q: 'لماذا يُستخدم الأجر الأساسي لا الأجر الإجمالي؟', a: 'لأن القانون يحسب المكافأة على أساس آخر أجر أساسي (البند 5 من المادة 51)، ويعرّفه بأنه لا يشمل البدلات ولا المزايا العينية (المادة 1). ولهذا فإن حزمة الأجر التي يكون فيها الأجر الأساسي منخفضاً والبدلات مرتفعة تعطي مكافأة أقل. أما الأجر الإجمالي فلا يُستخدم إلا لحساب بدل مهلة الإنذار.' },
    { q: 'ماذا لو كانت مدة خدمتي أقل من سنة؟', a: 'لا تستحق مكافأة (البند 2 من المادة 51). لكنك تحصل على بدل أيام الإجازة السنوية غير المستخدمة، التي تُستحق بمعدل يومين عن كل شهر إذا كانت مدة خدمتك بين 6 أشهر وسنة (المادة 29)، وعلى بدل مهلة الإنذار إذا لم يلتزم بها صاحب العمل.' },
    { q: 'متى يجب أن أتقاضى مستحقاتي؟', a: 'خلال 14 يوماً من تاريخ انتهاء العقد (المادة 53). وإذا لم تُدفع لك، يمكنك تقديم شكوى إلى وزارة الموارد البشرية والتوطين.' },
    { q: 'هل لا تزال العقود غير محددة المدة قائمة؟', a: 'لا. منذ عام 2022 أصبح لكل عقد تاريخ انتهاء، وكان لا بد من تحويل العقود غير محددة المدة المبرمة في ظل قانون 1980. وإذا لم يُجدَّد العقد عند انتهاء مدته، تحصل على مكافأتك كما في أي حالة أخرى. وإذا واصلت العمل دون توقيع أي شيء، يُمدَّد العقد بالشروط نفسها (المادة 8).' },
  ],
};

export const AE_CONTENT: Partial<Record<Lang, CountryContent>> = { es, en, ar };
