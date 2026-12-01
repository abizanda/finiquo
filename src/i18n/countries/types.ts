/* Textos propios de un país, por idioma. Se fusionan con el diccionario base en i18n/index.ts (ver core.ts → mergeCountry).
   Todas las secciones son clave → texto. Las claves de fórmulas, razones, avisos, etc. llevan el prefijo del país
   en minúsculas: f: { 'mx.aguinaldo': '...' } se busca como 'f.mx.aguinaldo'. */
export interface CountryDict {
  /** Nombre del pago en una frase ("finiquito y liquidación", "severance and final pay"). Se usa en el título. */
  payment?: string;
  /** Ayuda bajo el campo de salario: qué cifra debe poner el usuario en este país. */
  salaryHint?: string;
  /** Texto en la tarjeta del total cuando no se puede estimar el neto ("Neto: indica tu % de ISR en opciones avanzadas"). */
  netUnavailable?: string;
  /** Etiquetas fiscales propias (taxable/exempt/partial/conditional/taxedOnly → texto); las que falten usan las genéricas. */
  taxLabel?: Record<string, string>;
  /** Nombres de los tipos de terminación (id → nombre), descripción de una línea y regla resumida para la tarjeta. */
  type?: Record<string, string>;
  typeDesc?: Record<string, string>;
  typeChip?: Record<string, string>;
  /** Nombres de los conceptos (id → nombre). */
  concept?: Record<string, string>;
  /** Opciones avanzadas: etiqueta, ayuda y opciones de selects ('campo.opcion'). */
  field?: Record<string, string>;
  fieldHint?: Record<string, string>;
  opt?: Record<string, string>;
  /** Plantillas de fórmula, razones de "no corresponde", topes, notas fiscales, avisos, nota de neto. */
  f?: Record<string, string>;
  r?: Record<string, string>;
  cap?: Record<string, string>;
  taxNote?: Record<string, string>;
  w?: Record<string, string>;
  net?: Record<string, string>;
  /** Nombres legibles de las fuentes y parámetros (para la lista de fuentes y los avisos de pendiente). */
  param?: Record<string, string>;
  /** Errores de validación propios. */
  e?: Record<string, string>;
}

/** es y en siempre; pt, tr y ar solo en los países donde se publica ese idioma (Brasil, Turquía, EAU y Arabia Saudí). */
export interface CountryI18n { es: CountryDict; en: CountryDict; pt?: CountryDict; tr?: CountryDict; ar?: CountryDict; }
