/* Ilustraciones duotono (48×48) de los tipos de terminación. Relleno suave + trazo, color con currentColor. */
import type { JSX } from 'preact';
import type { TypeArt } from '@/engine/types';

const S = { fill: 'none', stroke: 'currentColor', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', viewBox: '0 0 48 48', 'aria-hidden': 'true' } as const;
const soft = { fill: 'currentColor', 'fill-opacity': 0.2 } as const;

export const ART: Record<TypeArt, () => JSX.Element> = {
  // Balanza: reclamas y el juez te da la razón
  scales: () => (
    <svg {...S}>
      <path d="M24 9v29M15 40h18M8 14h32" />
      <circle cx="24" cy="9" r="2.6" fill="currentColor" />
      <path d="M9 14 4 27M9 14l5 13M39 14l-5 13M39 14l5 13" />
      <path d="M3 27h12a6 5 0 0 1-12 0z" {...soft} />
      <path d="M33 27h12a6 5 0 0 1-12 0z" {...soft} />
    </svg>
  ),
  // Gráfica a la baja: causas económicas, técnicas, organizativas o de producción
  chart: () => (
    <svg {...S}>
      <rect x="5" y="7" width="38" height="29" rx="5" {...soft} />
      <path d="M11 15l9 8 6-5 11 10" />
      <path d="M30 28h7v-7" />
      <path d="M17 42h14M24 36v6" />
    </svg>
  ),
  // Reloj de arena: el contrato llega a su fecha
  hourglass: () => (
    <svg {...S}>
      <path d="M13 5h22M13 43h22" />
      <path d="M16 5h16v5c0 6-8 9-8 14 0-5-8-8-8-14z" {...soft} />
      <path d="M16 43h16v-5c0-6-8-9-8-14 0 5-8 8-8 14z" {...soft} />
      <path d="M20 39h8l-4-5z" fill="currentColor" stroke="none" />
    </svg>
  ),
  // Mazo: falta grave confirmada
  gavel: () => (
    <svg {...S}>
      <rect x="18" y="6" width="20" height="11" rx="3" transform="rotate(45 28 11.5)" {...soft} />
      <path d="M24.5 15 10 29.5" stroke-width="3.6" />
      <rect x="24" y="35" width="19" height="7" rx="2.5" {...soft} />
      <path d="M6 42h14" />
    </svg>
  ),
  // Puerta y flecha: te vas tú
  door: () => (
    <svg {...S}>
      <rect x="7" y="5" width="22" height="38" rx="3" {...soft} />
      <circle cx="23" cy="25" r="2" fill="currentColor" stroke="none" />
      <path d="M30 24h13M37 18l6 6-6 6" />
    </svg>
  ),
  // Documento firmado: acuerdo entre las dos partes
  signature: () => (
    <svg {...S}>
      <path d="M10 5h19l9 9v29H10z" {...soft} />
      <path d="M29 5v9h9M16 19h14M16 25h10" />
      <path d="M15 36c3-5 5 2 7-1.5s3-3.5 5 0 3 1.5 6-1" />
    </svg>
  ),
};

export const ART_COLOR: Record<TypeArt, string> = {
  scales: 'var(--c-severance)', chart: 'var(--c-salary)', hourglass: 'var(--c-bonus)', gavel: 'var(--err)', door: 'var(--c-vacation)', signature: 'var(--c-notice)',
};
