/* Iconos SVG de trazo (24×24). El color se hereda con currentColor. */
import type { JSX } from 'preact';
import type { Category } from '@/engine/types';

const S = { fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', viewBox: '0 0 24 24', 'aria-hidden': 'true' } as const;

export const I = {
  calendar: () => <svg {...S}><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>,
  sun: () => <svg {...S}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>,
  gift: () => <svg {...S}><rect x="3" y="8" width="18" height="13" rx="2" /><path d="M12 8v13M3 13h18M12 8c-2-3-5-4-6-2s1 3 6 2zm0 0c2-3 5-4 6-2s-1 3-6 2z" /></svg>,
  clock: () => <svg {...S}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>,
  shield: () => <svg {...S}><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M9 12l2 2 4-4" /></svg>,
  minus: () => <svg {...S}><circle cx="12" cy="12" r="9" /><path d="M8 12h8" /></svg>,
  briefcase: () => <svg {...S}><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2M3 12h18" /></svg>,
  door: () => <svg {...S}><path d="M13 3H5v18h8M13 3l6 2v16l-6 2" /><circle cx="10" cy="12" r="1" /></svg>,
  handshake: () => <svg {...S}><path d="M4 11l4-4 4 3 3-3 5 5-3 3-3-3M4 11l-2 2 5 5 3-1 2 2 3-3" /></svg>,
  gavel: () => <svg {...S}><path d="M14 4l6 6-3 3-6-6zM4 20l8-8M11 7l-3 3M17 13l-3 3" /></svg>,
  flagEnd: () => <svg {...S}><path d="M5 21V4M5 4h11l-2 4 2 4H5" /></svg>,
  warn: () => <svg {...S}><path d="M12 3l10 18H2z" /><path d="M12 10v4M12 18h.01" /></svg>,
  info: () => <svg {...S}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>,
  lock: () => <svg {...S}><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 018 0v4" /></svg>,
  download: () => <svg {...S}><path d="M12 3v12M7 10l5 5 5-5M4 21h16" /></svg>,
  link: () => <svg {...S}><path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1" /></svg>,
  check: () => <svg {...S}><path d="M5 12l5 5L20 7" /></svg>,
  back: () => <svg {...S}><path d="M15 6l-6 6 6 6" /></svg>,
  forward: () => <svg {...S}><path d="M9 6l6 6-6 6" /></svg>,
  chevron: () => <svg {...S}><path d="M6 9l6 6 6-6" /></svg>,
  x: () => <svg {...S}><path d="M6 6l12 12M18 6L6 18" /></svg>,
  arrowRight: () => <svg {...S}><path d="M4 12h15M13 6l6 6-6 6" /></svg>,
};

export const CAT_ICON: Record<Category, () => JSX.Element> = {
  salary: I.calendar, vacation: I.sun, bonus: I.gift, notice: I.clock, severance: I.shield, deduction: I.minus,
};
export const CAT_COLOR: Record<Category, string> = {
  salary: 'var(--c-salary)', vacation: 'var(--c-vacation)', bonus: 'var(--c-bonus)', notice: 'var(--c-notice)', severance: 'var(--c-severance)', deduction: 'var(--c-deduction)',
};
export const INITIATOR_ICON = { employer: I.briefcase, employee: I.door, mutual: I.handshake, expiry: I.flagEnd } as const;
export const INITIATOR_COLOR = { employer: 'var(--c-severance)', employee: 'var(--c-vacation)', mutual: 'var(--c-notice)', expiry: 'var(--c-bonus)' } as const;
