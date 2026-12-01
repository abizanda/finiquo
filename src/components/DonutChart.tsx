/* Donut SVG hecho a mano con tabla equivalente para lectores de pantalla. Se espeja solo en RTL. */
import type { Concept, Lang } from '@/engine/types';
import { CAT_COLOR } from './icons';
import { dict, fmtMoney } from '@/i18n';

export function DonutChart({ concepts, total, currency, lang, locale }: { concepts: Concept[]; total: string; currency: string; lang: Lang; locale: string }) {
  const d = dict(lang);
  const items = concepts.filter((c) => c.applies && Number(c.amount) > 0);
  const sum = items.reduce((a, c) => a + Number(c.amount), 0) || 1;
  const R = 44, C = 2 * Math.PI * R;
  let offset = 0;
  const arcs = items.map((c) => {
    const frac = Number(c.amount) / sum;
    const a = { c, dash: `${(frac * C).toFixed(2)} ${(C - frac * C).toFixed(2)}`, off: (-offset * C).toFixed(2) };
    offset += frac;
    return a;
  });
  return (
    <div class="donut">
      <svg viewBox="0 0 120 120" role="img" aria-labelledby="donutTitle">
        <title id="donutTitle">{d.result.composition}</title>
        <circle cx="60" cy="60" r={R} fill="none" stroke="var(--line)" stroke-width="14" />
        <g transform="rotate(-90 60 60)">
          {arcs.map((a) => (
            <circle key={a.c.id} class="arc" cx="60" cy="60" r={R} fill="none" stroke={CAT_COLOR[a.c.category]} stroke-width="14" stroke-dasharray={a.dash} stroke-dashoffset={a.off} />
          ))}
        </g>
        {arcs.length > 0 && (() => { const top = arcs.reduce((a, b) => (Number(a.c.amount) > Number(b.c.amount) ? a : b)); return <>
          <text x="60" y="58" text-anchor="middle" font-size="13" font-weight="800" fill={CAT_COLOR[top.c.category]} style={{ fontVariantNumeric: 'tabular-nums' }}>{Math.round((Number(top.c.amount) / sum) * 100)} %</text>
          <text x="60" y="68" text-anchor="middle" font-size="5.2" fill="var(--muted)" font-weight="700">{d.cat[top.c.category]}</text>
        </>; })()}
      </svg>
      <ul class="legend">
        {items.map((c) => (
          <li key={c.id} style={{ '--cc': CAT_COLOR[c.category] }}>
            <i /><span>{(d.concept as Record<string, string>)[c.id] ?? c.id}</span><b><bdi>{Math.round((Number(c.amount) / sum) * 100)} %</bdi></b>
          </li>
        ))}
      </ul>
      <table>
        <caption>{d.result.composition}</caption>
        <thead><tr><th>{d.result.breakdown}</th><th>{d.result.total}</th></tr></thead>
        <tbody>{items.map((c) => <tr key={c.id}><td>{(d.concept as Record<string, string>)[c.id] ?? c.id}</td><td>{fmtMoney(c.amount, currency, lang, locale)}</td></tr>)}</tbody>
        <tfoot><tr><td>{d.result.total}</td><td>{fmtMoney(total, currency, lang, locale)}</td></tr></tfoot>
      </table>
    </div>
  );
}
