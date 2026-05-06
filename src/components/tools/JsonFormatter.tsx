import { useRef, useState } from 'react';
import { downloadText } from '@lib/files/downloadBlob';
import { readFileAsText } from '@lib/files/readFileAsDataUrl';
import { formatJson, minifyJson, validateJson } from '@lib/json/jsonTools';
import type { Locale } from '../../i18n';

type JsonFormatterProps = {
  locale?: Locale;
};

const buttonClass = 'inline-flex min-h-11 items-center justify-center rounded-full bg-ink px-5 py-3 text-sm font-bold text-paper transition hover:-translate-y-0.5 disabled:opacity-55 dark:bg-stone-100 dark:text-night';
const secondaryButtonClass = 'inline-flex min-h-11 items-center justify-center rounded-full border border-ink/12 bg-white/50 px-5 py-3 text-sm font-bold text-ink transition hover:-translate-y-0.5 dark:border-stone-100/12 dark:bg-white/5 dark:text-stone-100';

const sampleJson = `{
  "project": "Image Tools",
  "privacy": true,
  "tools": ["compress", "resize", "convert"]
}`;

const copy = {
  en: {
    initial: 'Paste JSON or load a .json file to begin.',
    validFormatted: 'JSON is valid and formatted.',
    validMinified: 'JSON is valid and minified.',
    valid: 'JSON is valid.',
    copied: 'Copied to clipboard.',
    cleared: 'Editor cleared.',
    uploadOnly: 'Please upload a .json file.',
    readFallback: 'Unable to read this JSON file.',
    loaded: 'Loaded',
    inputTitle: 'Input JSON',
    upload: 'Upload .json',
    inputLabel: 'JSON input editor',
    outputTitle: 'Output',
    copy: 'Copy',
    download: 'Download',
    outputPlaceholder: 'Formatted, minified or validated JSON appears here.',
    outputLabel: 'JSON output editor',
    format: 'Format',
    minify: 'Minify',
    validate: 'Validate',
    clear: 'Clear',
    line: 'Line',
    column: 'column',
  },
  ru: {
    initial: 'Вставьте JSON или загрузите .json файл.',
    validFormatted: 'JSON корректен и отформатирован.',
    validMinified: 'JSON корректен и сжат в одну строку.',
    valid: 'JSON корректен.',
    copied: 'Скопировано в буфер обмена.',
    cleared: 'Редактор очищен.',
    uploadOnly: 'Загрузите файл .json.',
    readFallback: 'Не удалось прочитать JSON файл.',
    loaded: 'Загружен файл',
    inputTitle: 'Исходный JSON',
    upload: 'Загрузить .json',
    inputLabel: 'Редактор исходного JSON',
    outputTitle: 'Результат',
    copy: 'Копировать',
    download: 'Скачать',
    outputPlaceholder: 'Здесь появится отформатированный, сжатый или проверенный JSON.',
    outputLabel: 'Редактор результата JSON',
    format: 'Форматировать',
    minify: 'Сжать',
    validate: 'Проверить',
    clear: 'Очистить',
    line: 'Строка',
    column: 'столбец',
  },
} satisfies Record<Locale, Record<string, string>>;

export default function JsonFormatter({ locale = 'en' }: JsonFormatterProps) {
  const t = copy[locale];
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [input, setInput] = useState(sampleJson);
  const [output, setOutput] = useState('');
  const [message, setMessage] = useState(t.initial);
  const [error, setError] = useState('');

  const handleFormat = () => {
    setError('');
    try {
      setOutput(formatJson(input));
      setMessage(t.validFormatted);
    } catch {
      const result = validateJson(input);
      if (!result.valid) {
        setError(formatError(result, locale));
      }
    }
  };

  const handleMinify = () => {
    setError('');
    try {
      setOutput(minifyJson(input));
      setMessage(t.validMinified);
    } catch {
      const result = validateJson(input);
      if (!result.valid) {
        setError(formatError(result, locale));
      }
    }
  };

  const handleValidate = () => {
    setError('');
    const result = validateJson(input);

    if (result.valid) {
      setMessage(t.valid);
      setOutput(formatJson(input));
      return;
    }

    setError(formatError(result, locale));
  };

  const copyOutput = async () => {
    const value = output || input;
    await navigator.clipboard.writeText(value);
    setMessage(t.copied);
  };

  const clear = () => {
    setInput('');
    setOutput('');
    setError('');
    setMessage(t.cleared);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const loadFile = async (file: File | undefined) => {
    setError('');

    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.json') && file.type !== 'application/json') {
      setError(t.uploadOnly);
      return;
    }

    try {
      const content = await readFileAsText(file);
      setInput(content);
      setOutput('');
      setMessage(`${t.loaded} ${file.name}.`);
    } catch (readError) {
      setError(readError instanceof Error ? readError.message : t.readFallback);
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="surface rounded-[1.7rem] p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold">{t.inputTitle}</h2>
          <div>
            <input ref={fileInputRef} className="sr-only" type="file" accept=".json,application/json" onChange={(event) => void loadFile(event.target.files?.[0])} />
            <button type="button" className={secondaryButtonClass} onClick={() => fileInputRef.current?.click()}>
              {t.upload}
            </button>
          </div>
        </div>
        <textarea
          className="field min-h-[28rem] font-mono text-sm leading-6"
          value={input}
          spellCheck={false}
          onChange={(event) => setInput(event.target.value)}
          aria-label={t.inputLabel}
        />
      </section>

      <section className="surface rounded-[1.7rem] p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold">{t.outputTitle}</h2>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={secondaryButtonClass} onClick={() => void copyOutput()}>
              {t.copy}
            </button>
            <button type="button" className={secondaryButtonClass} onClick={() => downloadText(output || input, 'formatted.json')}>
              {t.download}
            </button>
          </div>
        </div>
        <textarea
          className="field min-h-[28rem] font-mono text-sm leading-6"
          value={output}
          readOnly
          spellCheck={false}
          placeholder={t.outputPlaceholder}
          aria-label={t.outputLabel}
        />
      </section>

      <section className="surface rounded-[1.7rem] p-5 sm:col-span-2 sm:p-6">
        <div className="flex flex-wrap gap-3">
          <button type="button" className={buttonClass} onClick={handleFormat}>
            {t.format}
          </button>
          <button type="button" className={buttonClass} onClick={handleMinify}>
            {t.minify}
          </button>
          <button type="button" className={secondaryButtonClass} onClick={handleValidate}>
            {t.validate}
          </button>
          <button type="button" className={secondaryButtonClass} onClick={clear}>
            {t.clear}
          </button>
        </div>
        {error ? (
          <div role="alert" className="mt-5 rounded-2xl border border-clay/30 bg-clay/10 p-4 text-sm font-semibold text-clay">
            {error}
          </div>
        ) : (
          <p className="mt-5 text-sm font-semibold text-ink/65 dark:text-stone-200/70">{message}</p>
        )}
      </section>
    </div>
  );
}

function formatError(result: ReturnType<typeof validateJson>, locale: Locale): string {
  if (result.valid) {
    return copy[locale].valid;
  }

  if (result.line && result.column) {
    return `${result.message}. ${copy[locale].line} ${result.line}, ${copy[locale].column} ${result.column}.`;
  }

  return result.message;
}
