/* Selector visual del tipo de terminación: tarjetas con ilustración, la regla resumida y,
   cuando ya hay fechas y salario, el importe bruto que daría cada opción. Grupo de radio accesible con flechas. */
import type { Comparison } from '@/engine/calculate';
import type { CountryModule, Lang } from '@/engine/types';
import { countryMeta } from '@/engine/countries';
import { dict, fmtMoneyInt } from '@/i18n';
import { ART, ART_COLOR } from './TypeArt';
import { I, INITIATOR_COLOR, INITIATOR_ICON } from './icons';

interface Props { mod: CountryModule; lang: Lang; locale: string; value: string; rows: Comparison[]; onPick: (type: string) => void; }

export function TypePicker({ mod, lang, locale, value, rows, onPick }: Props) {
  const d = dict(lang);
  const types = [...mod.terminationTypes].sort((a, b) => Number(b.severance) - Number(a.severance));
  const byType = new Map(rows.map((r) => [r.type, r]));
  const max = Math.max(1, ...rows.map((r) => Number(r.gross)));
  const sel = types.find((t) => t.id === value);
  const cols = types.length <= 6 ? types.length : Math.ceil(types.length / 2);
  // El nombre legal original solo se añade si la interfaz no está en el idioma del país (en árabe no se repite el inglés).
  const showLegal = lang !== mod.officialLanguage && lang !== countryMeta(mod.code).lang;

  const onKey = (e: KeyboardEvent) => {
    const step: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    let k = step[e.key];
    if (!k) return;
    if (document.documentElement.dir === 'rtl' && e.key.startsWith('Arrow') && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) k = -k;
    e.preventDefault();
    const i = Math.max(0, types.findIndex((t) => t.id === value));
    const next = types[(i + k + types.length) % types.length]!;
    onPick(next.id);
    requestAnimationFrame(() => document.getElementById(`type-${next.id}`)?.focus());
  };

  return (
    <>
      <div class="tiles" style={{ '--cols': cols }} role="radiogroup" aria-labelledby="pickTitle" onKeyDown={onKey}>
        {types.map((ty, i) => {
          const on = ty.id === value;
          const Art = ty.art ? ART[ty.art] : INITIATOR_ICON[ty.initiator];
          const color = ty.art ? ART_COLOR[ty.art] : INITIATOR_COLOR[ty.initiator];
          const row = byType.get(ty.id);
          return (
            <button key={ty.id} id={`type-${ty.id}`} type="button" role="radio" aria-checked={on} tabIndex={on || (!sel && i === 0) ? 0 : -1}
              class={`tile${on ? ' on' : ''}`} style={{ '--tc': color, animationDelay: `${i * 45}ms` }} onClick={() => onPick(ty.id)}>
              <span class="tile-top">
                <span class="tile-art"><Art /></span>
                <span class="tile-radio" aria-hidden="true"><I.check /></span>
              </span>
              <b class="tile-title">{d.type[mod.code]?.[ty.id] ?? ty.legalName}</b>
              <span class="tile-rule">{d.typeChip[mod.code]?.[ty.id]}</span>
              {row && (
                <span class="tile-amt">
                  <bdi>{fmtMoneyInt(row.gross, mod.currency, lang, locale)}</bdi>
                  <span class="tile-bar" aria-hidden="true"><i style={{ width: `${Math.max(3, (Number(row.gross) / max) * 100)}%` }} /></span>
                </span>
              )}
            </button>
          );
        })}
      </div>
      {sel && (
        <p class="pick-note" aria-live="polite">
          <I.info />
          <span>{d.typeDesc[mod.code]?.[sel.id]}<span class="law">{showLegal ? `${sel.legalName} · ` : ''}{sel.law}</span></span>
        </p>
      )}
    </>
  );
}
