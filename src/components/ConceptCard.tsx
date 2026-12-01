/* Tarjeta de concepto: color e icono por categoría; al desplegar, fórmula con los números reales, artículo y fiscalidad. */
import type { Concept, Lang } from '@/engine/types';
import { CAT_COLOR, CAT_ICON } from './icons';
import { dict, fmtMoney, t } from '@/i18n';

interface Props { c: Concept; country: string; lang: Lang; currency: string; locale: string; officialLang: Lang; index: number; }

export function ConceptCard({ c, country, lang, currency, locale, officialLang, index }: Props) {
  const d = dict(lang);
  const Icon = CAT_ICON[c.category];
  const title = (d.concept as Record<string, string>)[c.id] ?? c.id;
  const showLegal = c.legalName && lang !== officialLang;
  return (
    <details class={`concept${c.applies ? '' : ' off'}`} style={{ '--cc': CAT_COLOR[c.category], animationDelay: `${index * 50}ms` }}>
      <summary>
        <span class="ic"><Icon /></span>
        <span class="ttl">
          <b>{title}</b>
          <small>{c.applies ? d.cat[c.category] + (showLegal ? ` · ${c.legalName}` : '') : d.result.notApplicable}</small>
        </span>
        <span class="amt"><bdi>{fmtMoney(c.amount, currency, lang, locale)}</bdi>{c.cap && <small>{d.result.capApplied}</small>}</span>
      </summary>
      <div class="body">
        {!c.applies && c.reason && <p class="reason">{t(lang, c.reason.key, c.reason.vars, currency)}</p>}
        {c.applies && c.formula && (
          <div><span class="k">{d.result.formula}</span><div class="formula"><bdi>{t(lang, c.formula.key, c.formula.vars, currency)}</bdi></div></div>
        )}
        {c.cap && (
          <div class="capbox">
            <span class="k">{d.result.capApplied}</span>
            <bdi>{t(lang, c.cap.key, c.cap.vars, currency)}</bdi> · <bdi>{t(lang, 'result.uncapped', { amount: fmtMoney(c.cap.uncapped, currency, lang, locale) })}</bdi>
          </div>
        )}
        <div class="tags">
          <span class="tag law" title={d.result.law}><bdi>{c.law}</bdi></span>
          {c.tax !== 'none' && <span class="tag" title={d.result.tax}>{d.taxBy[country]?.[c.tax] ?? d.tax[c.tax]}</span>}
        </div>
        {c.taxNote && <p class="reason">{t(lang, `taxNote.${c.taxNote.key.replace(/^tax\./, '')}`, c.taxNote.vars, currency)}</p>}
      </div>
    </details>
  );
}
