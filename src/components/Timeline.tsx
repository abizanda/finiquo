/* Antigüedad en vivo: "7 años, 8 meses, 8 días", barra con una marca por año y los años de inicio y fin. */
import type { Lang } from '@/engine/types';
import { diffYMD, daysInclusive, isISODate, year } from '@/engine/dates';
import { dict, listUnits, plural } from '@/i18n';

export function Timeline({ start, end, lang }: { start: string; end: string; lang: Lang }) {
  const d = dict(lang);
  const ok = isISODate(start) && isISODate(end) && end >= start;
  const ymd = ok ? diffYMD(start, end) : null;
  const total = ok ? daysInclusive(start, end) : 0;
  const ticks = ok ? Math.min(40, Math.max(1, Math.ceil(total / 365.25))) : 0;
  const parts = ymd ? [ymd.years && plural(lang, 'year', ymd.years), ymd.months && plural(lang, 'month', ymd.months), (ymd.days || (!ymd.years && !ymd.months)) && plural(lang, 'day', ymd.days)].filter((x): x is string => Boolean(x)) : [];
  return (
    <div class={`timeline${ok ? '' : ' idle'}`} aria-live="polite">
      <div class="sen">
        <span class="k">{d.form.seniority}</span>
        {ok ? <b><bdi>{listUnits(lang, parts)}</bdi></b> : <b>—</b>}
        {ok && <small>{plural(lang, 'day', total)}</small>}
      </div>
      <div class="track" role="presentation">
        <i style={{ width: ok ? '100%' : '0%' }} />
        <span class="ticks">{Array.from({ length: ticks + 1 }, (_, i) => <i key={i} />)}</span>
      </div>
      {ok && <div class="row"><span>{year(start)}</span><span>{year(end)}</span></div>}
    </div>
  );
}
