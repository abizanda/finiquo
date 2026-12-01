/* Comparador: barras horizontales con el bruto de cada tipo de terminación y la diferencia respecto al elegido. */
import type { Lang } from '@/engine/types';
import type { Comparison } from '@/engine/calculate';
import { dict, fmtMoney } from '@/i18n';
import { I } from './icons';

interface Props { rows: Comparison[]; selected: string; country: string; currency: string; lang: Lang; locale: string; onPick: (type: string) => void; }

export function Comparator({ rows, selected, country, currency, lang, locale, onPick }: Props) {
  const d = dict(lang);
  const max = Math.max(...rows.map((r) => Number(r.gross)), 1);
  return (
    <div class="compare">
      {rows.map((r) => {
        const on = r.type === selected;
        const diff = Number(r.diff);
        return (
          <button key={r.type} type="button" class={`row${on ? ' on' : ''}`} onClick={() => onPick(r.type)} aria-pressed={on}>
            <span>{d.type[country]?.[r.type] ?? r.type}{on && <small style={{ display: 'block', color: 'var(--muted)', fontSize: '.7rem' }}>{d.result.selected}</small>}</span>
            <span class="bar"><i style={{ width: `${Math.max(1.5, (Number(r.gross) / max) * 100)}%` }} /></span>
            <span class="val">
              <bdi>{fmtMoney(r.gross, currency, lang, locale)}</bdi>
              {!on && <small class={diff > 0 ? 'up' : diff < 0 ? 'down' : ''}><bdi>{diff > 0 ? '+' : ''}{fmtMoney(r.diff, currency, lang, locale)}</bdi></small>}
            </span>
            <span class="go" aria-hidden="true">{on ? <I.check /> : <I.forward />}</span>
          </button>
        );
      })}
    </div>
  );
}
