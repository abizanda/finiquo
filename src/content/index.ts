/* Registro del texto explicativo por país. */
import type { CountryCode, Lang } from '@/engine/types';
import type { CountryContent } from './types';
import { ES_CONTENT } from './ES';
import { MX_CONTENT } from './MX';
import { BR_CONTENT } from './BR';
import { AR_CONTENT } from './AR';
import { CO_CONTENT } from './CO';
import { CL_CONTENT } from './CL';
import { TR_CONTENT } from './TR';
import { AE_CONTENT } from './AE';
import { SA_CONTENT } from './SA';
import { IN_CONTENT } from './IN';

export const CONTENT: Record<CountryCode, Partial<Record<Lang, CountryContent>>> = {
  ES: ES_CONTENT, MX: MX_CONTENT, BR: BR_CONTENT, AR: AR_CONTENT, CO: CO_CONTENT, CL: CL_CONTENT, TR: TR_CONTENT, AE: AE_CONTENT, SA: SA_CONTENT, IN: IN_CONTENT,
};
