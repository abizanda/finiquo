/* Tus datos: fechas del contrato (selector de calendario propio) → salario → opciones avanzadas.
   El tipo de terminación se elige arriba, en TypePicker. */
import type { CalcInput, CountryModule, FieldDef, Lang, Warning } from '@/engine/types';
import { daysInMonth, iso, parse, today } from '@/engine/dates';
import { GROSS_ONLY } from '@/engine/grossOnly';
import { dict, t, currencySymbol } from '@/i18n';
import { I } from './icons';
import { DatePicker } from './DatePicker';
import { Timeline } from './Timeline';

interface Props {
  mod: CountryModule;
  lang: Lang;
  locale: string;
  input: CalcInput;
  salaryText: string;
  errors: Warning[];
  onChange: (patch: Partial<CalcInput>) => void;
  onSalaryText: (s: string) => void;
  onAdvanced: (id: string, value: string) => void;
}

export function Inputs({ mod, lang, locale, input, salaryText, errors, onChange, onSalaryText, onAdvanced }: Props) {
  const d = dict(lang);
  const err = (k: string) => errors.find((e) => e.key === k);
  const cur = currencySymbol(mod.currency, lang);
  const now = today();
  const tp = parse(now);
  const endOfMonth = iso({ ...tp, d: daysInMonth(tp.y, tp.m) });
  const range: [string, string] = [input.start, input.end];
  const units = mod.salaryUnits ?? ['month', 'year'];
  // En modo «solo bruto» se ocultan las opciones que solo sirven para impuestos o cotizaciones (ver grossOnly.ts).
  const taxOnly = GROSS_ONLY[mod.code]?.fields ?? [];
  const fields = mod.fields.filter((f) => !taxOnly.includes(f.id) && (!f.showIf || f.showIf(input)));

  return (
    <div class="inputs">
      <fieldset class="group">
        <legend><i>2</i>{d.form.datesTitle}</legend>
        <div class="drange">
          <DatePicker id="start" label={d.form.start} short={d.form.startShort} value={input.start} onChange={(v) => onChange({ start: v })}
            max={input.end || undefined} range={range} fallback={input.end || now} emptyView="years" tone="start" lang={lang} locale={locale}
            invalid={!!err('e.start') || !!err('e.endBeforeStart')} />
          <span class="drange-arrow" aria-hidden="true"><I.arrowRight /></span>
          <DatePicker id="end" label={d.form.end} short={d.form.endShort} value={input.end} onChange={(v) => onChange({ end: v })}
            min={input.start || undefined} range={range} fallback={now} tone="end" lang={lang} locale={locale}
            quick={[{ label: d.dp.today, value: now }, { label: d.dp.endOfMonth, value: endOfMonth }]}
            invalid={!!err('e.end') || !!err('e.endBeforeStart')} />
        </div>
        {err('e.endBeforeStart') && <p class="err" role="alert">{d.e.endBeforeStart}</p>}
        <Timeline start={input.start} end={input.end} lang={lang} />
      </fieldset>

      <fieldset class="group">
        <legend><i>3</i><label for="salary">{d.form.salary}</label></legend>
        <div class="salary">
          <div class="big">
            <input id="salary" class="input" inputMode="decimal" autocomplete="off" placeholder="0" value={salaryText} aria-invalid={!!err('e.salary') || !!err('e.salaryImplausible')} aria-describedby="salaryHint" onInput={(e) => onSalaryText((e.currentTarget as HTMLInputElement).value)} />
            <span class="cur" aria-hidden="true">{cur}</span>
          </div>
          {units.length > 1 ? (
            <div class="seg" role="radiogroup" aria-label={d.form.salary}>
              {units.includes('month') && <button type="button" role="radio" aria-checked={input.salaryUnit === 'month'} class={input.salaryUnit === 'month' ? 'on' : ''} onClick={() => onChange({ salaryUnit: 'month' })}>{d.form.perMonth}</button>}
              {units.includes('year') && <button type="button" role="radio" aria-checked={input.salaryUnit === 'year'} class={input.salaryUnit === 'year' ? 'on' : ''} onClick={() => onChange({ salaryUnit: 'year' })}>{d.form.perYear}</button>}
            </div>
          ) : (
            <span class="seg single"><span>{units[0] === 'year' ? d.form.perYear : d.form.perMonth}</span></span>
          )}
        </div>
        {err('e.salaryImplausible') ? <p class="err" role="alert">{d.e.salaryImplausible}</p> : <p class="hint" id="salaryHint">{d.salaryHintBy[mod.code] ?? d.form.salaryHint}</p>}
      </fieldset>

      {fields.length > 0 && (
        <details class="adv">
          <summary>{d.form.advanced}</summary>
          <div class="body">
            <p class="hint" style={{ marginTop: 0 }}>{d.form.advancedHint}</p>
            {fields.map((f) => (
              <Field key={f.id} f={f} lang={lang} value={input.advanced[f.id] ?? ''} invalid={!!errors.find((e) => e.key === 'e.field' && e.vars?.field === f.id)} onChange={(v) => onAdvanced(f.id, v)} />
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

function Field({ f, lang, value, invalid, onChange }: { f: FieldDef; lang: Lang; value: string; invalid: boolean; onChange: (v: string) => void }) {
  const d = dict(lang);
  const id = `f-${f.id}`;
  const label = d.field[f.id] ?? f.id;
  const hint = d.fieldHint[f.id];
  const unit = f.unit === 'percent' ? '%' : f.unit === 'days' ? t(lang, 'unit.day.other', { n: '' }).trim() : f.unit === 'months' ? t(lang, 'unit.month.other', { n: '' }).trim() : '';
  if (f.kind === 'boolean') {
    const on = (value || f.default) === 'true';
    return (
      <div class="field">
        <label class="switch">
          <input type="checkbox" checked={on} onChange={(e) => onChange((e.currentTarget as HTMLInputElement).checked ? 'true' : 'false')} />
          <i /><span style={{ fontWeight: 700, fontSize: '.84rem' }}>{label}</span>
        </label>
        {hint && <p class="hint">{hint}</p>}
      </div>
    );
  }
  if (f.kind === 'select') {
    return (
      <div class="field">
        <label for={id}>{label}</label>
        <select id={id} class="input" value={value || f.default} onChange={(e) => onChange((e.currentTarget as HTMLSelectElement).value)}>
          {f.options!.map((o) => <option key={o} value={o}>{d.opt[`${f.id}.${o}`] ?? o}</option>)}
        </select>
        {hint && <p class="hint">{hint}</p>}
      </div>
    );
  }
  return (
    <div class="field">
      <label for={id}>{label}</label>
      <div class="row2">
        <input id={id} class="input" type="number" inputMode={f.kind === 'integer' ? 'numeric' : 'decimal'} min={f.min} max={f.max} step={f.step ?? (f.kind === 'integer' ? 1 : 'any')} value={value} placeholder={f.default} aria-invalid={invalid} onInput={(e) => onChange((e.currentTarget as HTMLInputElement).value)} />
        {unit && <span class="unit">{unit}</span>}
      </div>
      {invalid ? <p class="err">{t(lang, 'e.field', { field: label })}</p> : hint && <p class="hint">{hint}</p>}
    </div>
  );
}
