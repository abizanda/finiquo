/* Tipos del motor de cálculo. TypeScript puro, sin dependencias de interfaz.
   Los importes viajan siempre como texto decimal ("1234.56") para no perder precisión. */

export type Lang = 'es' | 'en' | 'pt' | 'tr' | 'ar';
export type CountryCode = 'BR' | 'MX' | 'ES' | 'AR' | 'CO' | 'CL' | 'TR' | 'AE' | 'SA' | 'IN';
export type ISODate = string; // 'YYYY-MM-DD', sin hora ni zona horaria
export type Decimal = string; // '1234.56'

/** Categoría visual de cada concepto (color + icono en la interfaz). */
export type Category = 'salary' | 'vacation' | 'bonus' | 'notice' | 'severance' | 'deduction';

/** Tratamiento fiscal de un concepto. */
export type Tax = 'taxable' | 'exempt' | 'partial' | 'conditional' | 'taxedOnly' | 'none';

/** Quién pone fin a la relación. */
export type Initiator = 'employer' | 'employee' | 'mutual' | 'expiry';

export interface TerminationType {
  id: string;
  initiator: Initiator;
  /** Nombre legal en el idioma del país (se muestra debajo de la traducción). */
  legalName: string;
  /** Artículo que lo regula. */
  law: string;
  /** Si este tipo genera indemnización en el país. Sirve para ordenar y para el comparador. */
  severance: boolean;
  /** Ilustración de la tarjeta (solo presentación). */
  art?: TypeArt;
}

export type TypeArt = 'scales' | 'chart' | 'hourglass' | 'gavel' | 'door' | 'signature';

export type FieldKind = 'number' | 'integer' | 'percent' | 'select' | 'boolean' | 'date';

export interface FieldDef {
  id: string;
  kind: FieldKind;
  /** Valor por defecto como texto. */
  default: string;
  min?: number;
  max?: number;
  step?: number;
  /** Opciones de un `select`: ids que la interfaz traduce. */
  options?: string[];
  /** Solo se muestra si esta función devuelve `true` para la entrada actual. */
  showIf?: (input: CalcInput) => boolean;
  /** Unidad para mostrar junto al campo: 'days' | 'percent' | 'currency' | 'months'. */
  unit?: 'days' | 'percent' | 'currency' | 'months';
}

export type SalaryUnit = 'month' | 'year';

export interface CalcInput {
  country: CountryCode;
  type: string;
  start: ISODate;
  end: ISODate;
  /** Salario bruto como texto decimal. */
  salary: Decimal;
  salaryUnit: SalaryUnit;
  /** Opciones avanzadas: id del campo -> valor como texto. */
  advanced: Record<string, string>;
}

/** Fórmula con los números reales ya sustituidos; la interfaz traduce la plantilla. */
export interface Formula {
  key: string;
  vars: Record<string, string | number>;
}

export interface Cap {
  /** Descripción del tope (clave i18n). */
  key: string;
  vars?: Record<string, string | number>;
  /** Importe que habría salido sin tope. */
  uncapped: Decimal;
}

export interface Concept {
  id: string;
  category: Category;
  amount: Decimal;
  /** `false` cuando el concepto no corresponde en este caso; entonces `reason` explica por qué. */
  applies: boolean;
  reason?: { key: string; vars?: Record<string, string | number> };
  formula?: Formula;
  law: string;
  tax: Tax;
  taxNote?: { key: string; vars?: Record<string, string | number> };
  cap?: Cap;
  /** Nombre legal original (p. ej. "13º salário"). */
  legalName?: string;
}

export type WarningLevel = 'info' | 'warn' | 'error';

export interface Warning {
  level: WarningLevel;
  key: string;
  vars?: Record<string, string | number>;
}

export interface Seniority {
  years: number;
  months: number;
  days: number;
  totalDays: number;
}

export interface Result {
  country: CountryCode;
  type: string;
  currency: string;
  seniority: Seniority;
  concepts: Concept[];
  deductions: Concept[];
  gross: Decimal;
  /** Suma de deducciones (positiva). */
  deducted: Decimal;
  /** Neto estimado o `null` cuando el país o los datos no permiten estimarlo. */
  net: Decimal | null;
  netNote?: { key: string; vars?: Record<string, string | number> };
  /** Solo bruto: el país no resta impuestos ni cotizaciones (ver grossOnly.ts). */
  grossOnly?: boolean;
  warnings: Warning[];
  params: ParamSet;
  rules: RuleVersion;
}

export interface ParamSet {
  version: string; // 'ES-2026.1'
  validFrom: ISODate;
  validTo?: ISODate;
  /** Fecha en la que hay que revisar los valores; si la fecha de fin la supera, se avisa. */
  nextReview: ISODate;
  /** parámetro -> URL de la publicación oficial */
  sources: Record<string, string>;
  /** importes y porcentajes como texto decimal */
  values: Record<string, Decimal>;
  /** Parámetros que no se han podido confirmar en la fuente oficial. */
  pending?: string[];
}

export interface RuleVersion {
  id: string;
  validFrom: ISODate;
  validTo?: ISODate;
  /** Norma que introduce esta versión. */
  law: string;
}

export interface CountryModule {
  code: CountryCode;
  currency: string;
  officialLanguage: Lang;
  /** Nombre local del pago ("Finiquito", "Rescisão"). */
  paymentName: string;
  /** Unidades de salario que acepta el país (por defecto mes y año). Si solo hay una, la interfaz oculta el selector. */
  salaryUnits?: SalaryUnit[];
  terminationTypes: TerminationType[];
  fields: FieldDef[];
  params: ParamSet[];
  ruleVersions: RuleVersion[];
  calculate(input: CalcInput, params: ParamSet, rules: RuleVersion): Result;
}
