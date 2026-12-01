/* Emiratos Árabes Unidos: parámetros de la ley federal de trabajo del sector privado.
   Son cifras fijadas por la propia ley (no se actualizan cada año), así que un único ParamSet cubre desde la entrada en vigor
   del Federal Decree-Law No. 33 of 2021 (2-2-2022) hasta hoy, incluidos 2025 y 2026. Reformas posteriores, ninguna toca estos
   valores: Federal Decree-Law No. 14 of 2022 (art. 8: quita el máximo de 3 años del contrato de duración determinada),
   No. 20 of 2023 (art. 54) y No. 9 of 2024 (arts. 54 y 60: reclamaciones y multas, en vigor desde el 31-8-2024).
   Comprobado el 8-11-2026. mohre.gov.ae no respondía desde nuestro entorno; el texto inglés del MOHRE se ha leído en la copia
   que publica el portal oficial u.ae (mismo fichero, md5 676fd4dd73d0916877f08e8020b020b9). */
import type { ParamSet } from '../../types';

// Plataforma oficial de legislación (texto vigente con sus reformas; árabe e inglés)
const LAW = 'https://uaelegislation.gov.ae/en/legislations/1541'; // Federal Decree-Law No. 33 of 2021 Regulating Labour Relations
const EXEC_REGS = 'https://uaelegislation.gov.ae/en/legislations/1547'; // Cabinet Resolution No. 1 of 2022 (Executive Regulations)
// Traducción inglesa del MOHRE (no oficial: prevalece el árabe), publicada en u.ae. Arts. 1, 9, 29, 39, 42-45, 47, 51, 53, 65, 67
// y 68. Releído en la auditoría del 8-11-2026 (mismo md5).
const LAW_TEXT = 'https://assets.u.ae/api/public/content/eb65a60bbff949fa912eddd566613014?v=7174ed78';
// Resumen de la Dubai Development Authority (Gobierno de Dubái): año de 365 días y mes de 30 (art. 67), contrato de duración
// determinada sin máximo, conversión de los indefinidos antes del 31-12-2023 y nota del art. 68.3 (la empresa puede calcular la
// gratificación de un contrato indefinido con la Ley 8/1980).
const DDA_SUMMARY = 'https://dda.gov.ae/-/media/A723B420E7B847B3B104C6AAB8CF937F.pdf';
// Portal oficial del Gobierno (u.ae): guías del art. 51 y del art. 30 del Reglamento, terminación (arts. 42-47) y vacaciones (art. 29)
const UAE_GRATUITY = 'https://u.ae/en/information-and-services/jobs/Sector-of-employment/employment-in-the-private-sector/end-of-service-benefits-for-employees-in-the-private-sector';
const UAE_TERMINATION = 'https://u.ae/en/information-and-services/jobs/sector-of-employment/employment-in-the-private-sector/terminating-employment-contracts';
const UAE_LEAVE = 'https://u.ae/en/information-and-services/jobs/Sector-of-employment/employment-in-the-private-sector/Types-of-leaves';
// MOHRE, nota de prensa del 13-8-2024 sobre el Federal Decree-Law No. 9 of 2024
const AMEND_2024 = 'https://mohre.gov.ae/en/media-center/news/13/8/2024/uae-government-issues-federal-decree-law-amending-regulation-of-employment-relationship-law';
// Impuestos: "The UAE does not levy income tax on individuals."
const INCOME_TAX = 'https://u.ae/en/information-and-services/finance-and-investment/taxation/other-taxes';
// Emiratíes: fin de servicio según la ley de pensiones (art. 51.1). Federal Decree-Law No. 57 of 2023 Concerning Pension and Social Security
const PENSIONS = 'https://uaelegislation.gov.ae/en/legislations/2254';
// Nacionales del CCG: ley unificada de extensión de la protección del seguro (Cabinet Resolution No. 18 of 2007)
const GCC = 'https://uaelegislation.gov.ae/en/legislations/3908';
// Zonas francas financieras con ley laboral propia
const DIFC = 'https://www.difc.com/business/laws-and-regulations/legal-database/difc-laws/employment-law-difc-law-no-2-of-2019'; // DIFC Law No. 2 of 2019
const ADGM = 'https://assets.adgm.com/download/assets/ADGM+EAO+-+FAQs+-+ER+2024+(Feb+2025).pdf/eed10768edbe11ef9eaee2d468ad6a26'; // "Federal Decree-Law No. 33 of 2021 does not apply in ADGM"

export const AE_PARAMS: ParamSet[] = [
  {
    version: 'AE-2022.1',
    validFrom: '2022-02-02',
    nextReview: '2027-06-30',
    sources: {
      'ae.law': LAW,
      'ae.lawText': LAW_TEXT,
      'ae.execRegs': EXEC_REGS,
      'ae.ddaSummary': DDA_SUMMARY,
      'ae.gratuityGuide': UAE_GRATUITY,
      'ae.terminationGuide': UAE_TERMINATION,
      'ae.leaveGuide': UAE_LEAVE,
      'ae.amend2024': AMEND_2024,
      'ae.incomeTax': INCOME_TAX,
      'ae.pensions': PENSIONS,
      'ae.gcc': GCC,
      'ae.difc': DIFC,
      'ae.adgm': ADGM,
    },
    values: {
      // Art. 51.2: días de salario base por año de servicio
      gratuityDaysFirst: '21', // a) cada uno de los 5 primeros años
      gratuityDaysAfter: '30', // b) cada año a partir del quinto
      gratuityTierYears: '5',
      gratuityMinYears: '1', // art. 51.2-3: un año de servicio continuo; después, fracciones a prorrata
      // Art. 51.6: la gratificación total no supera 2 años de salario (24 meses; se toma el salario base, ver module.ts)
      gratuityCapMonths: '24',
      // Art. 67: el año tiene 365 días y el mes 30 (salario diario = mensual / 30)
      daysPerMonth: '30',
      daysPerYear: '365',
      // Art. 43.1: preaviso pactado entre 30 y 90 días
      noticeMinDays: '30',
      noticeMaxDays: '90',
    },
  },
];
