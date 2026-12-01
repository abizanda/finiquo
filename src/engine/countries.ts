/* Catálogo de países: metadatos para la interfaz y módulos de cálculo disponibles. */
import type { CountryCode, CountryModule, Lang } from './types';
import { ES } from './countries/es/module';
import { MX } from './countries/mx/module';
import { BR } from './countries/br/module';
import { AR } from './countries/ar/module';
import { CO } from './countries/co/module';
import { CL } from './countries/cl/module';
import { TR } from './countries/tr/module';
import { AE } from './countries/ae/module';
import { SA } from './countries/sa/module';
import { IN } from './countries/in/module';

export interface CountryMeta {
  code: CountryCode;
  currency: string;
  /** Idioma por defecto al elegir el país. */
  lang: Lang;
  /** Nombre local del pago. */
  paymentName: string;
  /** Slug de la URL por idioma (solo los idiomas publicados). */
  slug: Partial<Record<Lang, string>>;
  /** Locale para formatear importes (es-ES, en-IN...). */
  locale: string;
  available: boolean;
}

export const COUNTRIES: CountryMeta[] = [
  { code: 'ES', currency: 'EUR', lang: 'es', paymentName: 'Finiquito', slug: { es: 'espana', en: 'spain' }, locale: 'es-ES', available: true },
  { code: 'MX', currency: 'MXN', lang: 'es', paymentName: 'Finiquito y liquidación', slug: { es: 'mexico', en: 'mexico' }, locale: 'es-MX', available: true },
  { code: 'BR', currency: 'BRL', lang: 'pt', paymentName: 'Rescisão', slug: { es: 'brasil', en: 'brazil', pt: 'brasil' }, locale: 'pt-BR', available: true },
  { code: 'AR', currency: 'ARS', lang: 'es', paymentName: 'Liquidación final', slug: { es: 'argentina', en: 'argentina' }, locale: 'es-AR', available: true },
  { code: 'CO', currency: 'COP', lang: 'es', paymentName: 'Liquidación', slug: { es: 'colombia', en: 'colombia' }, locale: 'es-CO', available: true },
  { code: 'CL', currency: 'CLP', lang: 'es', paymentName: 'Finiquito', slug: { es: 'chile', en: 'chile' }, locale: 'es-CL', available: true },
  { code: 'TR', currency: 'TRY', lang: 'tr', paymentName: 'Kıdem tazminatı', slug: { es: 'turquia', en: 'turkey', tr: 'turkiye' }, locale: 'tr-TR', available: true },
  // Árabe con cifras latinas y calendario gregoriano (ar-SA usa por defecto el calendario de la hégira).
  { code: 'AE', currency: 'AED', lang: 'ar', paymentName: 'End-of-service gratuity', slug: { es: 'emiratos', en: 'uae', ar: 'uae' }, locale: 'ar-AE-u-ca-gregory-nu-latn', available: true },
  { code: 'SA', currency: 'SAR', lang: 'ar', paymentName: 'End-of-service award', slug: { es: 'arabia-saudi', en: 'saudi-arabia', ar: 'saudi-arabia' }, locale: 'ar-SA-u-ca-gregory-nu-latn', available: true },
  { code: 'IN', currency: 'INR', lang: 'en', paymentName: 'Gratuity', slug: { es: 'india', en: 'india' }, locale: 'en-IN', available: true },
];

export const MODULES: Partial<Record<CountryCode, CountryModule>> = { ES, MX, BR, AR, CO, CL, TR, AE, SA, IN };

export const countryMeta = (code: CountryCode): CountryMeta => COUNTRIES.find((c) => c.code === code)!;
export const getModule = (code: CountryCode): CountryModule => {
  const m = MODULES[code];
  if (!m) throw new Error(`País sin módulo de cálculo: ${code}`);
  return m;
};
export const isCountryCode = (s: string): s is CountryCode => COUNTRIES.some((c) => c.code === s);
export const countryBySlug = (lang: Lang, slug: string): CountryMeta | undefined => COUNTRIES.find((c) => c.slug[lang] === slug);
