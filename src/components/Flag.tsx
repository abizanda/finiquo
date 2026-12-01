/* Banderas en SVG simplificado (sin emojis: en Windows no se ven). Proporción 3:2, 60×40. */
import type { JSX } from 'preact';
import type { CountryCode } from '@/engine/types';

const F: Record<CountryCode, () => JSX.Element> = {
  ES: () => (
    <svg viewBox="0 0 60 40" aria-hidden="true"><rect width="60" height="40" fill="#c60b1e" /><rect y="10" width="60" height="20" fill="#ffc400" /><rect x="14" y="16" width="7" height="9" rx="1" fill="#c60b1e" /><rect x="15.5" y="13.5" width="4" height="3" fill="#ad1519" /></svg>
  ),
  MX: () => (
    <svg viewBox="0 0 60 40" aria-hidden="true"><rect width="60" height="40" fill="#fff" /><rect width="20" height="40" fill="#006847" /><rect x="40" width="20" height="40" fill="#ce1126" /><circle cx="30" cy="20" r="5.5" fill="#a8742f" /><circle cx="30" cy="19" r="2.5" fill="#5c3a1a" /></svg>
  ),
  BR: () => (
    <svg viewBox="0 0 60 40" aria-hidden="true"><rect width="60" height="40" fill="#009c3b" /><path d="M30 5 55 20 30 35 5 20Z" fill="#ffdf00" /><circle cx="30" cy="20" r="9" fill="#002776" /><path d="M21.5 18.5c6-1.5 12 0 17 3" stroke="#fff" stroke-width="1.6" fill="none" /></svg>
  ),
  AR: () => (
    <svg viewBox="0 0 60 40" aria-hidden="true"><rect width="60" height="40" fill="#74acdf" /><rect y="13.3" width="60" height="13.4" fill="#fff" /><circle cx="30" cy="20" r="4.2" fill="#f6b40e" /></svg>
  ),
  CO: () => (
    <svg viewBox="0 0 60 40" aria-hidden="true"><rect width="60" height="40" fill="#fcd116" /><rect y="20" width="60" height="10" fill="#003893" /><rect y="30" width="60" height="10" fill="#ce1126" /></svg>
  ),
  CL: () => (
    <svg viewBox="0 0 60 40" aria-hidden="true"><rect width="60" height="40" fill="#fff" /><rect y="20" width="60" height="20" fill="#d52b1e" /><rect width="20" height="20" fill="#0039a6" /><path d="M10 4.5 11.6 9.2h5L12.6 12l1.5 4.8L10 13.9 5.9 16.8 7.4 12 3.4 9.2h5z" fill="#fff" /></svg>
  ),
  TR: () => (
    <svg viewBox="0 0 60 40" aria-hidden="true"><rect width="60" height="40" fill="#e30a17" /><circle cx="24" cy="20" r="10" fill="#fff" /><circle cx="26.5" cy="20" r="8" fill="#e30a17" /><path d="M36 20l-5.6 1.8 3.5-4.8v6l-3.5-4.8z" fill="#fff" /></svg>
  ),
  AE: () => (
    <svg viewBox="0 0 60 40" aria-hidden="true"><rect width="60" height="40" fill="#fff" /><rect width="60" height="13.4" fill="#00732f" /><rect y="26.6" width="60" height="13.4" fill="#000" /><rect width="15" height="40" fill="#ff0000" /></svg>
  ),
  SA: () => (
    <svg viewBox="0 0 60 40" aria-hidden="true"><rect width="60" height="40" fill="#006c35" /><path d="M16 15c5-2 10-2 14 0s9 2 14 0" stroke="#fff" stroke-width="2" fill="none" /><path d="M18 20c4-1 8-1 12 0s8 1 12 0" stroke="#fff" stroke-width="1.6" fill="none" /><rect x="17" y="26" width="26" height="2" rx="1" fill="#fff" /></svg>
  ),
  IN: () => (
    <svg viewBox="0 0 60 40" aria-hidden="true"><rect width="60" height="40" fill="#f93" /><rect y="13.3" width="60" height="13.4" fill="#fff" /><rect y="26.6" width="60" height="13.4" fill="#128807" /><circle cx="30" cy="20" r="4.6" fill="none" stroke="#008" stroke-width="1.2" /><circle cx="30" cy="20" r="1" fill="#008" /></svg>
  ),
};

export const Flag = ({ code }: { code: CountryCode }) => <span class="flag">{F[code]()}</span>;
