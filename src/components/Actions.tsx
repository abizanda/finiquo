/* Acciones del resultado: descargar PDF (impresión) y compartir/copiar el enlace con el estado en el #.
   `compact` muestra solo iconos (barra fija en móvil). */
import { useState } from 'preact/hooks';
import type { Lang } from '@/engine/types';
import { dict } from '@/i18n';
import { I } from './icons';

interface Props { lang: Lang; shareUrl: string; compact?: boolean; }

export function Actions({ lang, shareUrl, compact = false }: Props) {
  const d = dict(lang);
  const [copied, setCopied] = useState<null | 'ok' | 'fail'>(null);

  const share = async () => {
    try {
      if (navigator.share && /Mobi|Android/i.test(navigator.userAgent)) { await navigator.share({ title: d.result.shareTitle, url: shareUrl }); return; }
      await navigator.clipboard.writeText(shareUrl);
      setCopied('ok');
    } catch { setCopied('fail'); }
    setTimeout(() => setCopied(null), 2500);
  };

  const shareLabel = copied === 'ok' ? d.result.copied : copied === 'fail' ? d.result.copyFail : d.result.share;
  return (
    <div class={`actions${compact ? ' compact' : ''}`} role="group" aria-label={d.result.saveTitle}>
      <button type="button" class="btn dark" onClick={() => window.print()} title={compact ? d.result.pdf : undefined} aria-label={compact ? d.result.pdf : undefined}>
        <I.download />{!compact && d.result.pdf}
      </button>
      <button type="button" class={`btn outline${copied === 'ok' ? ' ok' : ''}`} onClick={share} title={compact ? shareLabel : undefined} aria-label={compact ? shareLabel : undefined}>
        {copied === 'ok' ? <I.check /> : <I.link />}{!compact && shareLabel}
      </button>
      <span class="sr" aria-live="polite">{copied ? shareLabel : ''}</span>
    </div>
  );
}
