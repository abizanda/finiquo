/* Brasil: parámetros versionados por fecha. Cada valor lleva su fuente oficial.
   Importes y porcentajes como texto decimal. Cobertura continua desde el 1-1-2025.

   Notas de verificación (8-11-2026):
   · planalto.gov.br bloquea el acceso automático: las leyes se han leído en la publicación original del Portal de la
     Cámara (legin). Las URL del Planalto quedan como referencia canónica de la CLT y de la Lei 8.036 (texto consolidado).
   · INSS 2026: tabla publicada por el INSS (Portaria Interministerial MPS/MF nº 13, de 9-1-2026, DOU 12-1-2026).
   · INSS 2025: tabla publicada por el eSocial (Portaria Interministerial MPS/MF nº 6, de 10-1-2025, DOU 13-1-2025);
     cuadra al céntimo con los ejemplos oficiales de la Receita Federal (R$ 4.000 → 373,41; R$ 6.000 → 649,60).
   · IRRF: tablas de la Receita Federal (Lei 14.848/2024 hasta abril de 2025; Lei 15.191/2025 desde mayo de 2025;
     reducción de la Lei 15.270, de 26-11-2025, desde enero de 2026, también para el 13º).
   · Salario mínimo: Decreto 12.342, de 30-12-2024 (R$ 1.518) y Decreto 12.797, de 23-12-2025 (DOU 24-12-2025, R$ 1.621). */
import type { ParamSet } from '../../types';

const CLT = 'https://www.planalto.gov.br/ccivil_03/decreto-lei/del5452.htm'; // Decreto-Lei 5.452/1943 (CLT)
const FGTS = 'https://www.planalto.gov.br/ccivil_03/leis/l8036consol.htm'; // Lei 8.036/1990, arts. 15, 18 y 20
const L12506 = 'https://www2.camara.leg.br/legin/fed/lei/2011/lei-12506-11-outubro-2011-611572-publicacaooriginal-133781-pl.html'; // aviso prévio proporcional
const L13467 = 'https://www2.camara.leg.br/legin/fed/lei/2017/lei-13467-13-julho-2017-785204-publicacaooriginal-153369-pl.html'; // reforma laboral: art. 484-A CLT
const D10854 = 'https://www2.camara.leg.br/legin/fed/decret/2021/decreto-10854-10-novembro-2021-791950-publicacaooriginal-163808-pe.html'; // 13º salário: arts. 76-82 (texto)
const FGTS_BASE = 'https://www.gov.br/trabalho-e-emprego/pt-br/servicos/empregador/fgtsdigital/comunicados/informando-o-valor-base-para-fins-rescisorios-no-fgts-digital'; // MTE: la base de la multa incluye el FGTS de la rescisión
const INSS_INCIDENCE = 'https://www.gov.br/receitafederal/pt-br/assuntos/orientacao-tributaria/pagamentos-e-parcelamentos/emissao-e-pagamento-de-darf-das-gps-e-dae/calculo-de-contribuicoes-previdenciarias-e-emissao-de-gps/tabela-de-incidencia-de-contribuicao'; // RFB: aviso indenizado y férias indenizadas sin INSS
const IN1500 = 'http://normas.receita.fazenda.gov.br/sijut2consulta/link.action?idAto=57670'; // IN RFB 1.500/2014: art. 7º III (aviso y FGTS) y art. 62 (férias en la rescisión) exentos de IRRF
const L9430 = 'https://www2.camara.leg.br/legin/fed/lei/1996/lei-9430-27-dezembro-1996-367738-publicacaooriginal-1-pl.html'; // art. 67: el IRRF ≤ R$ 10 no se retiene
const L14663 = 'https://www2.camara.leg.br/legin/fed/lei/2023/lei-14663-28-agosto-2023-794625-publicacaooriginal-169014-pl.html'; // art. 4º §2º Lei 9.250: desconto simplificado mensal
const L15270 = 'https://www2.camara.leg.br/legin/fed/lei/2025/lei-15270-26-novembro-2025-798354-publicacaooriginal-177117-pl.html'; // art. 3º-A Lei 9.250: reducción mensual y del 13º
const TST = 'https://www.tst.jus.br/livro-de-sumulas-ojs-e-pns'; // Súmulas 171, 261, 276, 305, 328, 441 y OJ 82 SDI-1

/* Valores comunes a todas las versiones (reglas legales que no cambian con la tabla anual). */
const LEGAL = {
  fgtsRate: '8', // Lei 8.036/1990, art. 15
  fgtsFine: '40', // Lei 8.036/1990, art. 18 §1º
  fgtsFineAgreement: '20', // CLT art. 484-A, I, b
  irrfMinWithholding: '10.00', // Lei 9.430/1996, art. 67 (no se aplica al 13º, de tributación exclusiva)
};

/* Tabla progresiva del INSS (empregado): límite superior de cada tramo y su tipo. */
const INSS_2025 = { inss1: '1518.00', inss2: '2793.88', inss3: '4190.83', inss4: '8157.41', inssRate1: '7.5', inssRate2: '9', inssRate3: '12', inssRate4: '14' };
const INSS_2026 = { inss1: '1621.00', inss2: '2902.84', inss3: '4354.27', inss4: '8475.55', inssRate1: '7.5', inssRate2: '9', inssRate3: '12', inssRate4: '14' };

/* Tabla progresiva mensual del IRRF desde mayo de 2025 (Lei 15.191/2025), sin cambios en 2026.
   irrfN = límite superior del tramo N; irrfDedN = parcela a deduzir del tramo N (tipos 0 / 7,5 / 15 / 22,5 / 27,5 %). */
const IRRF_RATES = { irrfRate2: '7.5', irrfRate3: '15', irrfRate4: '22.5', irrfRate5: '27.5' };
const IRRF_MAY2025 = {
  ...IRRF_RATES,
  irrf1: '2428.80', irrf2: '2826.65', irrf3: '3751.05', irrf4: '4664.68',
  irrfDed2: '182.16', irrfDed3: '394.16', irrfDed4: '675.49', irrfDed5: '908.73',
  irrfDependent: '189.59', irrfSimplified: '607.20',
};

const COMMON_SOURCES = {
  'br.clt': CLT, 'br.aviso': L12506, 'br.acordo': L13467, 'br.thirteenth': D10854, 'br.fgts': FGTS, 'br.fgtsBase': FGTS_BASE,
  'br.inssIncidence': INSS_INCIDENCE, 'br.irrfExempt': IN1500, 'br.irrfMin': L9430, 'br.irrfSimplified': L14663, 'br.tst': TST,
};
const SM_2025 = 'https://portal.trt3.jus.br/internet/servicos/valores/salario-minimo'; // TRT-3 recoge el Decreto 12.342/2024 (DOU 31-12-2024)
const INSS_2025_URL = 'https://www.gov.br/esocial/pt-br/noticias/liberado-o-envio-de-eventos-de-folha-para-o-esocial-apos-publicacao-de-portaria-que-reajusta-valores-previdenciarios-em-2025';
const IRRF_2025_URL = 'https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2025';

export const BR_PARAMS: ParamSet[] = [
  {
    version: 'BR-2025.1',
    validFrom: '2025-01-01',
    validTo: '2025-04-30',
    nextReview: '2025-05-01',
    sources: { 'br.minWage': SM_2025, 'br.inss': INSS_2025_URL, 'br.irrf': IRRF_2025_URL, ...COMMON_SOURCES },
    values: {
      ...LEGAL, ...INSS_2025,
      minWage: '1518.00',
      // Tabla de enero a abril de 2025 (Lei 14.848/2024)
      ...IRRF_RATES,
      irrf1: '2259.20', irrf2: '2826.65', irrf3: '3751.05', irrf4: '4664.68',
      irrfDed2: '169.44', irrfDed3: '381.44', irrfDed4: '662.77', irrfDed5: '896.00',
      irrfDependent: '189.59', irrfSimplified: '564.80',
    },
  },
  {
    version: 'BR-2025.2',
    validFrom: '2025-05-01',
    validTo: '2025-12-31',
    nextReview: '2026-01-15',
    sources: { 'br.minWage': SM_2025, 'br.inss': INSS_2025_URL, 'br.irrf': IRRF_2025_URL, ...COMMON_SOURCES },
    values: { ...LEGAL, ...INSS_2025, ...IRRF_MAY2025, minWage: '1518.00' },
  },
  {
    version: 'BR-2026.1',
    validFrom: '2026-01-01',
    nextReview: '2027-01-15', // nueva portaria del INSS y nuevo salario mínimo en enero
    sources: {
      'br.minWage': 'https://www2.camara.leg.br/legin/fed/decret/2025/decreto-12797-23-dezembro-2025-798569-publicacaooriginal-177587-pe.html', // Decreto 12.797/2025
      'br.inss': 'https://www.gov.br/inss/pt-br/direitos-e-deveres/inscricao-e-contribuicao/tabela-de-contribuicao-mensal', // Portaria Interministerial MPS/MF nº 13/2026
      'br.irrf': 'https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026',
      'br.irrfReduction': L15270,
      ...COMMON_SOURCES,
    },
    values: {
      ...LEGAL, ...INSS_2026, ...IRRF_MAY2025,
      minWage: '1621.00',
      // Reducción del art. 3º-A de la Lei 9.250/1995 (Lei 15.270/2025), calculada sobre el rendimiento tributable bruto:
      irrfRedFullUpTo: '5000.00', // hasta R$ 5.000: reducción de hasta R$ 312,89 (impuesto cero)
      irrfRedFullMax: '312.89',
      irrfRedUpTo: '7350.00', // de R$ 5.000,01 a R$ 7.350: 978,62 − 0,133145 × rendimiento
      irrfRedA: '978.62',
      irrfRedB: '0.133145',
    },
  },
];
