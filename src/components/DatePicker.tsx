/* Selector de fecha propio.
   · Botón con forma de hoja de calendario (mes en la franja, día grande, año y día de la semana).
   · Calendario emergente con tres vistas (años → meses → días) para llegar rápido a fechas antiguas,
     rango inicio–fin resaltado, atajos ("Hoy", "Fin de mes") y campo para escribir la fecha.
   · Teclado: flechas, RePág/AvPág (mes), Inicio/Fin (semana), Intro, Esc. En móvil se abre como hoja inferior.
   Se pinta en <body> con un portal para que no lo recorten los paneles con overflow o backdrop-filter. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { createPortal } from 'preact/compat';
import type { RefObject } from 'preact';
import type { Lang } from '@/engine/types';
import { addDays, daysInMonth, iso, isISODate, parse, today } from '@/engine/dates';
import { dict } from '@/i18n';
import { I } from './icons';

type View = 'days' | 'months' | 'years';
interface Quick { label: string; value: string; }

interface Props {
  id: string;
  /** Nombre completo para lectores de pantalla ("Fecha de inicio"). */
  label: string;
  /** Texto corto de la franja ("Inicio"). */
  short: string;
  value: string;
  onChange: (iso: string) => void;
  min?: string;
  max?: string;
  /** Inicio y fin actuales, para resaltar el rango en el calendario. */
  range: [string, string];
  /** Fecha que se muestra al abrir si no hay valor. */
  fallback: string;
  /** Vista inicial cuando no hay valor (para el inicio conviene empezar eligiendo el año). */
  emptyView?: View;
  tone: 'start' | 'end';
  lang: Lang;
  locale: string;
  quick?: Quick[];
  invalid?: boolean;
}

const utc = (s: string) => { const p = parse(s); return new Date(Date.UTC(p.y, p.m - 1, p.d)); };
const ym = (y: number, m: number) => new Date(Date.UTC(y, m - 1, 1));

function useFormats(locale: string) {
  return useMemo(() => {
    const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...o });
    return {
      month: f({ month: 'long' }), monthShort: f({ month: 'short' }), weekday: f({ weekday: 'long' }), wdNarrow: f({ weekday: 'narrow' }),
      full: f({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), numeric: f({ day: '2-digit', month: '2-digit', year: 'numeric' }),
    };
  }, [locale]);
}

export function DatePicker(props: Props) {
  const { id, label, short, value, lang, locale, tone, invalid } = props;
  const d = dict(lang);
  const F = useFormats(locale);
  const [open, setOpen] = useState(false);
  const tile = useRef<HTMLButtonElement>(null);
  const has = isISODate(value);
  const p = has ? parse(value) : null;

  const close = (refocus: boolean) => { setOpen(false); if (refocus) tile.current?.focus(); };

  return (
    <div class={`dpick tone-${tone}`}>
      <button ref={tile} id={id} type="button" class={`dtile${has ? '' : ' empty'}${open ? ' open' : ''}`}
        aria-haspopup="dialog" aria-expanded={open} aria-invalid={invalid || undefined}
        aria-label={`${label}: ${has ? F.full.format(utc(value)) : d.dp.notSet}`} onClick={() => setOpen((o) => !o)}>
        <span class="dt-band" aria-hidden="true"><i /><i /><span>{short}</span></span>
        <span class="dt-day" aria-hidden="true">{p ? p.d : <I.calendar />}</span>
        <span class="dt-sub" aria-hidden="true">
          {p ? <><b>{F.month.format(ym(p.y, p.m))} {p.y}</b><small>{F.weekday.format(utc(value))}</small></> : <><b>{d.dp.choose}</b><small>{d.dp.pattern}</small></>}
        </span>
      </button>
      {open && typeof document !== 'undefined' && createPortal(
        <Calendar {...props} anchor={tile} F={F} onPick={(v) => { props.onChange(v); close(true); }} onClose={close} />,
        document.body,
      )}
    </div>
  );
}

interface CalProps extends Props { anchor: RefObject<HTMLButtonElement | null>; F: ReturnType<typeof useFormats>; onPick: (v: string) => void; onClose: (refocus: boolean) => void; }

function Calendar({ label, value, min, max, range, fallback, emptyView = 'days', lang, locale, quick = [], anchor, F, onPick, onClose }: CalProps) {
  const d = dict(lang);
  const now = today();
  const init = isISODate(value) ? value : isISODate(fallback) ? fallback : now;
  const ip = parse(init);
  const lastYear = max ? parse(max).y : parse(now).y + 5;
  const firstYear = min ? parse(min).y : 1950;
  const pageFor = (y: number) => Math.max(firstYear, Math.min(y - 8, lastYear - 15));

  const [view, setView] = useState<View>(isISODate(value) ? 'days' : emptyView);
  const [vy, setVy] = useState(ip.y);
  const [vm, setVm] = useState(ip.m);
  const [yp, setYp] = useState(pageFor(ip.y));
  const [focus, setFocus] = useState(init);
  const [txt, setTxt] = useState(isISODate(value) ? F.numeric.format(utc(value)) : '');
  const [bad, setBad] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const wantFocus = useRef(true);
  const sheet = useMemo(() => matchMedia('(max-width: 640px)').matches, []);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  const ok = (c: string) => (!min || c >= min) && (!max || c <= max);
  const [rs, re] = range;
  const hasRange = isISODate(rs) && isISODate(re) && rs < re;

  // Colocación junto al botón (o hoja inferior en móvil); se recalcula al desplazar y al cambiar de vista.
  useLayoutEffect(() => {
    if (sheet) return;
    const place = () => {
      const a = anchor.current, el = box.current;
      if (!a || !el) return;
      const r = a.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
      let top = r.bottom + 10;
      if (top + h > innerHeight - 8 && r.top - h - 10 > 8) top = r.top - h - 10;
      top = Math.max(8, Math.min(top, innerHeight - h - 8));
      const left = Math.max(8, Math.min(r.left, innerWidth - w - 8));
      setPos({ top, left });
    };
    place();
    addEventListener('resize', place);
    addEventListener('scroll', place, true);
    return () => { removeEventListener('resize', place); removeEventListener('scroll', place, true); };
  }, [view, sheet]);

  // Cerrar con Esc o al pulsar fuera.
  useEffect(() => {
    const down = (e: PointerEvent) => {
      const t = e.target as Node;
      if (box.current?.contains(t) || anchor.current?.contains(t)) return;
      onClose(false);
    };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); onClose(true); } };
    document.addEventListener('pointerdown', down);
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('pointerdown', down); document.removeEventListener('keydown', key); };
  }, []);

  // Mover el foco al elemento activo al abrir y al navegar con teclado (no al usar las flechas del encabezado).
  useEffect(() => {
    // Mientras se mide la posición el calendario está oculto y no admite foco: se espera al siguiente render.
    if (!wantFocus.current || (!sheet && !pos)) return;
    wantFocus.current = false;
    box.current?.querySelector<HTMLButtonElement>('[data-focus="1"]')?.focus({ preventScroll: true });
  });

  const goMonth = (delta: number) => {
    const t = vm - 1 + delta, y = vy + Math.floor(t / 12), m = ((t % 12) + 12) % 12 + 1;
    setVy(y); setVm(m);
  };
  const moveFocus = (c: string) => {
    const p = parse(c);
    setFocus(c); setVy(p.y); setVm(p.m);
    wantFocus.current = true;
  };

  const onDaysKey = (e: KeyboardEvent) => {
    const p = parse(focus);
    const wd = (utc(focus).getUTCDay() + 6) % 7;
    const shiftMonth = (k: number) => {
      const t = p.m - 1 + k, y = p.y + Math.floor(t / 12), m = ((t % 12) + 12) % 12 + 1;
      return iso({ y, m, d: Math.min(p.d, daysInMonth(y, m)) });
    };
    const rtl = document.documentElement.dir === 'rtl' ? -1 : 1;
    const map: Record<string, () => string> = {
      ArrowLeft: () => addDays(focus, -1 * rtl), ArrowRight: () => addDays(focus, 1 * rtl),
      ArrowUp: () => addDays(focus, -7), ArrowDown: () => addDays(focus, 7),
      PageUp: () => shiftMonth(e.shiftKey ? -12 : -1), PageDown: () => shiftMonth(e.shiftKey ? 12 : 1),
      Home: () => addDays(focus, -wd), End: () => addDays(focus, 6 - wd),
    };
    const fn = map[e.key];
    if (fn) { e.preventDefault(); moveFocus(fn()); }
  };
  const onGridKey = (e: KeyboardEvent, cols: number, cur: number, set: (n: number) => void) => {
    const rtl = document.documentElement.dir === 'rtl' ? -1 : 1;
    const step: Record<string, number> = { ArrowLeft: -rtl, ArrowRight: rtl, ArrowUp: -cols, ArrowDown: cols };
    const s = step[e.key];
    if (s === undefined) return;
    e.preventDefault();
    set(cur + s);
    wantFocus.current = true;
  };

  // Escribir la fecha en el orden del idioma (dd/mm/aaaa en español e inglés británico).
  const order = useMemo(() => new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' })
    .formatToParts(new Date(Date.UTC(2020, 10, 25))).map((x) => x.type).filter((t) => t === 'day' || t === 'month' || t === 'year'), [locale]);
  const parseTyped = (s: string): string | null => {
    const n = s.match(/\d+/g);
    if (!n || n.length !== 3) return null;
    const o: Record<string, number> = {};
    order.forEach((k, i) => { o[k] = Number(n[i]); });
    if (!o.year || o.year < 1900) return null;
    const v = iso({ y: o.year, m: o.month ?? 0, d: o.day ?? 0 });
    return isISODate(v) && ok(v) ? v : null;
  };
  const submitTyped = () => { const v = parseTyped(txt); if (v) onPick(v); else setBad(true); };

  const head = (() => {
    if (view === 'days') return (
      <>
        <button type="button" class="dp-nav" aria-label={d.dp.prev} onClick={() => goMonth(-1)}><I.back /></button>
        <span class="dp-title">
          <button type="button" class="dp-tbtn" aria-label={d.dp.pickMonth} onClick={() => { setView('months'); wantFocus.current = true; }}>{F.month.format(ym(vy, vm))}<I.chevron /></button>
          <button type="button" class="dp-tbtn" aria-label={d.dp.pickYear} onClick={() => { setYp(pageFor(vy)); setView('years'); wantFocus.current = true; }}>{vy}<I.chevron /></button>
        </span>
        <button type="button" class="dp-nav" aria-label={d.dp.next} onClick={() => goMonth(1)}><I.forward /></button>
      </>
    );
    if (view === 'months') return (
      <>
        <button type="button" class="dp-nav" aria-label={d.dp.prevYear} onClick={() => setVy(vy - 1)} disabled={vy <= firstYear}><I.back /></button>
        <span class="dp-title"><button type="button" class="dp-tbtn" aria-label={d.dp.pickYear} onClick={() => { setYp(pageFor(vy)); setView('years'); wantFocus.current = true; }}>{vy}<I.chevron /></button></span>
        <button type="button" class="dp-nav" aria-label={d.dp.nextYear} onClick={() => setVy(vy + 1)} disabled={vy >= lastYear}><I.forward /></button>
      </>
    );
    return (
      <>
        <button type="button" class="dp-nav" aria-label={d.dp.prevYears} onClick={() => setYp(Math.max(firstYear, yp - 16))} disabled={yp <= firstYear}><I.back /></button>
        <span class="dp-title"><span class="dp-range">{yp} – {yp + 15}</span></span>
        <button type="button" class="dp-nav" aria-label={d.dp.nextYears} onClick={() => setYp(Math.min(lastYear - 15, yp + 16))} disabled={yp + 15 >= lastYear}><I.forward /></button>
      </>
    );
  })();

  const body = (() => {
    if (view === 'years') {
      const years = Array.from({ length: 16 }, (_, i) => yp + i);
      const sel = isISODate(value) ? parse(value).y : null;
      return (
        <div class="dp-grid cols4" role="group" aria-label={d.dp.pickYear}>
          {years.map((y) => (
            <button key={y} type="button" class={`dp-cell${y === sel ? ' sel' : ''}${y === parse(now).y ? ' now' : ''}`} disabled={y < firstYear || y > lastYear}
              data-focus={y === vy ? '1' : undefined} tabIndex={y === vy ? 0 : -1}
              onKeyDown={(e) => onGridKey(e, 4, y, (n) => { const c = Math.max(firstYear, Math.min(lastYear, n)); setVy(c); if (c < yp || c > yp + 15) setYp(pageFor(c)); })}
              onClick={() => { setVy(y); setView('months'); wantFocus.current = true; }}>{y}</button>
          ))}
        </div>
      );
    }
    if (view === 'months') {
      const sel = isISODate(value) ? parse(value) : null;
      return (
        <div class="dp-grid cols3" role="group" aria-label={d.dp.pickMonth}>
          {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => {
            const first = iso({ y: vy, m, d: 1 }), last = iso({ y: vy, m, d: daysInMonth(vy, m) });
            const off = (min && last < min) || (max && first > max);
            return (
              <button key={m} type="button" class={`dp-cell${sel && sel.y === vy && sel.m === m ? ' sel' : ''}`} disabled={!!off}
                data-focus={m === vm ? '1' : undefined} tabIndex={m === vm ? 0 : -1}
                onKeyDown={(e) => onGridKey(e, 3, m, (n) => setVm(Math.max(1, Math.min(12, n))))}
                onClick={() => { setVm(m); setView('days'); const f = iso({ y: vy, m, d: Math.min(parse(focus).d, daysInMonth(vy, m)) }); setFocus(f); wantFocus.current = true; }}>
                {F.monthShort.format(ym(vy, m)).replace('.', '')}
              </button>
            );
          })}
        </div>
      );
    }
    const first = iso({ y: vy, m: vm, d: 1 });
    const off = (utc(first).getUTCDay() + 6) % 7;
    const cells = Array.from({ length: 42 }, (_, i) => addDays(first, i - off));
    const weekdays = Array.from({ length: 7 }, (_, i) => new Date(Date.UTC(2024, 0, 1 + i))); // 1-ene-2024 fue lunes
    // Si el foco está fuera del mes visible (tras usar las flechas del encabezado), se usa el día 1.
    const focusDay = focus.slice(0, 7) === first.slice(0, 7) ? focus : first;
    return (
      <div class="dp-days" role="grid" aria-label={`${F.month.format(ym(vy, vm))} ${vy}`} onKeyDown={onDaysKey}>
        <div class="dp-row dp-wd" role="row">
          {weekdays.map((w, i) => <span key={i} role="columnheader" title={F.weekday.format(w)}>{F.wdNarrow.format(w)}</span>)}
        </div>
        {Array.from({ length: 6 }, (_, r) => (
          <div key={r} class="dp-row" role="row">
            {cells.slice(r * 7, r * 7 + 7).map((c) => {
              const inMonth = c.slice(0, 7) === first.slice(0, 7);
              const isS = hasRange && c === rs, isE = hasRange && c === re, inR = hasRange && c > rs && c < re;
              return (
                <span key={c} role="gridcell" aria-selected={c === value} class={`dp-c${inR ? ' in' : ''}${isS ? ' rs' : ''}${isE ? ' re' : ''}`}>
                  <button type="button" class={`dp-day${inMonth ? '' : ' out'}${c === value ? ' sel' : ''}${isS || isE ? ' edge' : ''}${c === now ? ' now' : ''}`}
                    disabled={!ok(c)} tabIndex={c === focusDay ? 0 : -1} data-focus={c === focusDay ? '1' : undefined}
                    aria-label={F.full.format(utc(c))} aria-current={c === now ? 'date' : undefined}
                    onClick={() => onPick(c)}>{parse(c).d}</button>
                </span>
              );
            })}
          </div>
        ))}
      </div>
    );
  })();

  const style = sheet ? undefined : pos ? { top: `${pos.top}px`, left: `${pos.left}px` } : { top: '0px', left: '0px', visibility: 'hidden' };
  return (
    <>
      {sheet && <div class="dp-backdrop" aria-hidden="true" />}
      <div ref={box} class={`dp${sheet ? ' sheet' : ''}`} role="dialog" aria-modal={sheet || undefined} aria-label={label} style={style}>
        <div class="dp-top">
          <b>{label}</b>
          <button type="button" class="dp-x" aria-label={d.dp.close} onClick={() => onClose(true)}><I.x /></button>
        </div>
        <div class="dp-head">{head}</div>
        <div class={`dp-body v-${view}`} key={view}>{body}</div>
        <div class="dp-foot">
          {quick.filter((q) => ok(q.value)).map((q) => <button key={q.label} type="button" class="dp-chip" onClick={() => onPick(q.value)}>{q.label}</button>)}
          <label class={`dp-type${bad ? ' bad' : ''}`}>
            <span class="sr">{d.dp.type}</span>
            <I.calendar />
            <input inputMode="numeric" autocomplete="off" placeholder={d.dp.pattern} value={txt} aria-invalid={bad || undefined}
              onInput={(e) => { setTxt((e.currentTarget as HTMLInputElement).value); setBad(false); }}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); submitTyped(); } }} />
            <button type="button" class="dp-go" aria-label={d.dp.apply} onClick={submitTyped}><I.check /></button>
          </label>
        </div>
        {bad && <p class="dp-err" role="alert">{d.dp.invalid}</p>}
      </div>
    </>
  );
}
