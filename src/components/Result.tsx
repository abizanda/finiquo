/* Resultado: total animado, neto, acciones, donut, tarjetas por concepto, deducciones, comparador, avisos y fuentes. */
import { useEffect, useRef, useState } from 'preact/hooks';
import type { CalcInput, Lang, Result as CalcResult } from '@/engine/types';
import type { Comparison } from '@/engine/calculate';
import { dict, fmtDate, fmtMoney, listUnits, plural, t } from '@/i18n';
import { ConceptCard } from './ConceptCard';
import { DonutChart } from './DonutChart';
import { Comparator } from './Comparator';
import { Actions } from './Actions';
import { I } from './icons';

interface Props {
  r: CalcResult;
  input: CalcInput;
  rows: Comparison[];
  locale: string;
  lang: Lang;
  officialLang: Lang;
  shareUrl: string;
  onPickType: (type: string) => void;
}

/** Contador animado: interpola desde el valor anterior (respeta prefers-reduced-motion). */
function useCounter(target: number, ms = 650): number {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { from.current = target; setV(target); return; }
    const start = performance.now(), a = from.current, b = target;
    let raf = 0;
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / ms), e = 1 - Math.pow(1 - p, 3);
      setV(a + (b - a) * e);
      if (p < 1) raf = requestAnimationFrame(step); else from.current = b;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

export function Result({ r, input, rows, locale, lang, officialLang, shareUrl, onPickType }: Props) {
  const d = dict(lang);

  /* Al imprimir (PDF) se despliegan todas las tarjetas para que salgan fórmula y artículo; después se restauran. */
  useEffect(() => {
    const cards = () => Array.from(document.querySelectorAll<HTMLDetailsElement>('details.concept'));
    const open = () => cards().forEach((el) => { el.dataset.wasOpen = el.open ? '1' : '0'; el.open = true; });
    const restore = () => cards().forEach((el) => { el.open = el.dataset.wasOpen === '1'; delete el.dataset.wasOpen; });
    addEventListener('beforeprint', open);
    addEventListener('afterprint', restore);
    return () => { removeEventListener('beforeprint', open); removeEventListener('afterprint', restore); };
  }, []);
  const gross = useCounter(Number(r.gross));
  const net = useCounter(r.net !== null ? Number(r.net) : 0);
  const money = (v: string | number) => fmtMoney(v, r.currency, lang, locale);
  const s = r.seniority;
  const senParts = [s.years && plural(lang, 'year', s.years), s.months && plural(lang, 'month', s.months), (s.days || (!s.years && !s.months)) && plural(lang, 'day', s.days)].filter((x): x is string => Boolean(x));
  const sen = listUnits(lang, senParts);

  return (
    <div class="result" id="resultado">
      <div class="print-only print-head">
        <p>{d.result.printTitle} · {t(lang, 'result.printDate', { date: fmtDate(new Date().toISOString().slice(0, 10), lang) })}</p>
        <p>
          <b>{d.country.names[r.country]}</b> · {d.type[r.country]?.[r.type] ?? r.type} · {d.form.start}: {fmtDate(input.start, lang)} · {d.form.end}: {fmtDate(input.end, lang)} · {d.form.salary}: <bdi>{money(input.salary)}</bdi> {input.salaryUnit === 'year' ? d.form.perYear : d.form.perMonth}
        </p>
      </div>
      <section class="total" aria-live="polite" aria-atomic="true">
        <span class="k">{d.result.total}</span>
        <div class="amt"><bdi>{money(gross)}</bdi></div>
        <div class="net">
          {r.grossOnly
            ? r.net !== null ? <><span>{d.result.netBeforeTax}</span><b><bdi>{money(net)}</bdi></b></> : <span>{d.result.grossOnly}</span>
            : r.net !== null ? <><span>{d.result.net}</span><b><bdi>{money(net)}</bdi></b></> : <span>{d.netUnavailableBy[r.country] ?? d.result.netUnavailable}</span>}
        </div>
        <div class="meta">
          <span><bdi>{d.type[r.country]?.[r.type] ?? r.type}</bdi></span>
          <span><bdi>{d.form.seniority}: {sen}</bdi></span>
          <span><bdi>{t(lang, 'result.params', { version: r.params.version, from: fmtDate(r.params.validFrom, lang) })}</bdi></span>
        </div>
      </section>

      <div class="legal-box">
        <p><I.warn /><span>{d.result.legal}</span></p>
        <p><I.lock /><span>{d.result.privacy}</span></p>
      </div>

      <section class="panel">
        <h2><i>1</i>{d.result.breakdown}</h2>
        <div class="grid2">
          <DonutChart concepts={r.concepts} total={r.gross} currency={r.currency} lang={lang} locale={locale} />
          <div class="concepts">
            {r.concepts.map((c, i) => <ConceptCard key={c.id} c={c} country={r.country} lang={lang} currency={r.currency} locale={locale} officialLang={officialLang} index={i} />)}
          </div>
        </div>
        {r.deductions.length > 0 && (
          <div class="deducts">
            <h2 style={{ fontSize: '.95rem' }}><i>−</i>{r.grossOnly ? d.result.settlementDeductions : d.result.deductions}</h2>
            <div class="concepts">
              {r.deductions.map((c, i) => <ConceptCard key={c.id} c={c} country={r.country} lang={lang} currency={r.currency} locale={locale} officialLang={officialLang} index={i} />)}
            </div>
            {r.netNote && <p class="hint">{t(lang, r.netNote.key, r.netNote.vars, r.currency)}</p>}
          </div>
        )}
        {r.grossOnly && <p class="hint">{d.result.grossOnlyNote}</p>}
      </section>

      <section class="panel compare-panel">
        <h2><i>2</i>{d.result.compare}</h2>
        <p class="hint" style={{ marginTop: -6, marginBottom: 12 }}>{d.result.compareHint} <b>{d.result.compareTap}</b></p>
        <Comparator rows={rows} selected={r.type} country={r.country} currency={r.currency} lang={lang} locale={locale} onPick={onPickType} />
      </section>

      {(r.warnings.length > 0 || r.params.pending?.length) && (
        <section class="panel">
          <h2><i>!</i>{d.result.warnings}</h2>
          <div class="warnings">
            {r.warnings.map((w, i) => (
              <div key={i} class={`warning ${w.level}`}>{w.level === 'info' ? <I.info /> : <I.warn />}<span><bdi>{t(lang, w.key, w.key === 'w.paramsPending' ? { list: (r.params.pending ?? []).map((k) => d.param[k] ?? k).join(', ') } : w.vars, r.currency)}</bdi></span></div>
            ))}
          </div>
        </section>
      )}

      <section class="panel actions-panel">
        <div>
          <h2 style={{ marginBottom: 2 }}>{d.result.saveTitle}</h2>
          <p class="hint" style={{ marginTop: 0 }}>{d.result.saveHint}</p>
        </div>
        <Actions lang={lang} shareUrl={shareUrl} />
      </section>

      <div class="params">
        <span><bdi>{t(lang, 'result.params', { version: r.params.version, from: fmtDate(r.params.validFrom, lang) })}</bdi> · {r.rules.law}</span>
        <span class="srcs">{d.result.sources}: {Object.entries(r.params.sources).map(([k, u]) => <a key={k} href={u} target="_blank" rel="noopener noreferrer">{d.param[k] ?? k}</a>)}</span>
      </div>
    </div>
  );
}
