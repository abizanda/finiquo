/* Enlace compartible: el estado viaja en el fragmento (#) como JSON compacto en base64url.
   El fragmento no se envía al servidor. Al leerlo se valida como cualquier dato del usuario. */
import type { CalcInput, CountryCode } from './types';
import { isCountryCode } from './countries';
import { isISODate } from './dates';
import { isDecimal } from './money';

interface Packed { c: CountryCode; t: string; s: string; e: string; w: string; u: 'm' | 'y'; a?: Record<string, string>; }

const b64 = (s: string): string => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = (s: string): string => {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
};

export function encodeShare(input: CalcInput): string {
  const adv = Object.fromEntries(Object.entries(input.advanced).filter(([, v]) => v !== ''));
  const p: Packed = { c: input.country, t: input.type, s: input.start, e: input.end, w: input.salary, u: input.salaryUnit === 'year' ? 'y' : 'm', ...(Object.keys(adv).length ? { a: adv } : {}) };
  return b64(JSON.stringify(p));
}

export function decodeShare(hash: string): CalcInput | null {
  try {
    const raw = hash.replace(/^#/, '');
    if (!raw || raw.length > 2000) return null;
    const p = JSON.parse(unb64(raw)) as Partial<Packed>;
    if (!p || typeof p !== 'object') return null;
    if (typeof p.c !== 'string' || !isCountryCode(p.c)) return null;
    if (typeof p.t !== 'string' || !/^[a-zA-Z0-9_-]{1,40}$/.test(p.t)) return null;
    if (typeof p.s !== 'string' || !isISODate(p.s) || typeof p.e !== 'string' || !isISODate(p.e)) return null;
    if (typeof p.w !== 'string' || !isDecimal(p.w) || p.w.length > 20) return null;
    const advanced: Record<string, string> = {};
    if (p.a && typeof p.a === 'object') {
      for (const [k, v] of Object.entries(p.a)) {
        if (/^[a-zA-Z0-9_]{1,40}$/.test(k) && typeof v === 'string' && v.length <= 40) advanced[k] = v;
      }
    }
    return { country: p.c, type: p.t, start: p.s, end: p.e, salary: p.w, salaryUnit: p.u === 'y' ? 'year' : 'month', advanced };
  } catch {
    return null;
  }
}
