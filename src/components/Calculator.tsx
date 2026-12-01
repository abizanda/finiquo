/* Isla interactiva: estado del formulario, cálculo en vivo, enlace compartible en el # y barra fija en móvil. */
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { CalcInput, CountryCode, Lang } from '@/engine/types';
import { calculate, compareTypes, validate } from '@/engine/calculate';
import { countryMeta, getModule } from '@/engine/countries';
import { decodeShare, encodeShare } from '@/engine/share';
import { today } from '@/engine/dates';
import { parseUserNumber } from '@/engine/money';
import { decimalSep, dict, fmtMoney, LOCALE } from '@/i18n';
import { Inputs } from './Inputs';
import { Result } from './Result';
import { Actions } from './Actions';
import { TypePicker } from './TypePicker';
import { I } from './icons';

interface Props { country: CountryCode; lang: Lang; }

export function Calculator({ country, lang }: Props) {
  const d = dict(lang);
  const mod = getModule(country);
  const meta = countryMeta(country);
  // Importes con el formato del idioma de la interfaz; con el idioma del país se usa su locale (p. ej. en-IN con lakhs).
  const locale = lang === meta.lang ? meta.locale : LOCALE[lang];
  const defaultType = mod.terminationTypes.find((ty) => ty.severance)?.id ?? mod.terminationTypes[0]!.id;
  const [input, setInput] = useState<CalcInput>({ country, type: defaultType, start: '', end: today(), salary: '', salaryUnit: 'month', advanced: {} });
  const [salaryText, setSalaryText] = useState('');
  const [hydrated, setHydrated] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  // Estado compartido en el fragmento de la URL (no se envía al servidor). Se valida como cualquier entrada.
  useEffect(() => {
    const shared = decodeShare(location.hash);
    if (shared && shared.country === country && validate(shared).ok) {
      setInput(shared);
      setSalaryText(shared.salary.replace('.', decimalSep(lang)));
    }
    setHydrated(true);
  }, []);

  const validation = useMemo(() => (input.start && input.end ? validate(input) : { ok: false, errors: [] }), [input]);
  const result = useMemo(() => (validation.ok ? calculate(input) : null), [validation, input]);
  const rows = useMemo(() => (validation.ok ? compareTypes(input) : []), [validation, input]);

  useEffect(() => {
    if (!hydrated) return;
    const hash = validation.ok ? '#' + encodeShare(input) : '';
    if (location.hash !== hash) history.replaceState(null, '', location.pathname + location.search + hash);
  }, [input, validation, hydrated]);

  const onChange = (patch: Partial<CalcInput>) => setInput((i) => ({ ...i, ...patch }));
  const onSalaryText = (s: string) => { setSalaryText(s); setInput((i) => ({ ...i, salary: parseUserNumber(s) ?? '' })); };
  const onAdvanced = (id: string, value: string) => setInput((i) => ({ ...i, advanced: { ...i.advanced, [id]: value } }));
  const shareUrl = typeof location !== 'undefined' ? location.origin + location.pathname + (validation.ok ? '#' + encodeShare(input) : '') : '';

  // Barra fija en móvil: aparece cuando la tarjeta del total no está en pantalla.
  // 'below' → el usuario sigue en el formulario (botón "Ver resultado"); 'above' → está leyendo el desglose (PDF y enlace).
  const [sticky, setSticky] = useState<null | 'below' | 'above'>(null);
  useEffect(() => {
    const total = resultRef.current?.querySelector('.total');
    if (!result || !total) { setSticky(null); return; }
    let raf = 0;
    const update = () => {
      raf = 0;
      const b = total.getBoundingClientRect();
      setSticky(b.bottom <= 0 ? 'above' : b.top >= innerHeight ? 'below' : null);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    return () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); cancelAnimationFrame(raf); };
  }, [result === null]);
  useEffect(() => { document.body.classList.toggle('has-sticky', !!result); }, [result === null]);

  return (
    <>
    <section class="pick" aria-labelledby="pickTitle">
      <h2 class="pick-title" id="pickTitle"><i>1</i>{d.form.type}</h2>
      <TypePicker mod={mod} lang={lang} locale={locale} value={input.type} rows={rows} onPick={(type) => onChange({ type })} />
    </section>

    <div class="calc">
      <section class="panel form" aria-label={d.form.dataTitle}>
        <Inputs mod={mod} lang={lang} locale={locale} input={input} salaryText={salaryText} errors={validation.errors} onChange={onChange} onSalaryText={onSalaryText} onAdvanced={onAdvanced} />
      </section>

      <div ref={resultRef}>
        {result ? (
          <Result r={result} input={input} rows={rows} locale={locale} lang={lang} officialLang={lang === meta.lang ? lang : mod.officialLanguage} shareUrl={shareUrl} onPickType={(type) => onChange({ type })} />
        ) : (
          <div class="result">
            <div class="empty">
              <I.calendar />
              <p>{d.form.fillIn}</p>
              {validation.errors.filter((e) => e.key !== 'e.field').map((e) => <p key={e.key} class="err">{d.e[e.key.replace(/^e\./, '')]}</p>)}
            </div>
          </div>
        )}
      </div>

      <div class={`sticky-total${sticky && result ? ' show' : ''}`} aria-hidden={!sticky || !result}>
        <div><span class="k">{d.result.total}</span><b><bdi>{result ? fmtMoney(result.gross, result.currency, lang, locale) : ''}</bdi></b></div>
        {sticky === 'above' ? <Actions lang={lang} shareUrl={shareUrl} compact /> : <a class="btn light small" href="#resultado">{d.result.view} ↓</a>}
      </div>
    </div>
    </>
  );
}
