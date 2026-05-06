import { useEffect, useMemo, useRef, useState } from 'react';
import { downloadBlob } from '@lib/files/downloadBlob';
import { formatFileSize, formatSavings } from '@lib/files/formatFileSize';
import { getImageDimensions, renderImageToBlob, type ImageDimensions } from '@lib/image/canvas';
import {
  browserSupportsExport,
  getFormatByMime,
  isSupportedInputFile,
  outputImageFormats,
  safeOutputFilename,
  type OutputImageFormat,
} from '@lib/image/formats';
import type { Locale } from '../../i18n';

type ImageCompressorProps = {
  locale?: Locale;
};

const MAX_FILE_BYTES = 25 * 1024 * 1024;

const panelClass = 'surface rounded-[1.7rem] p-5 sm:p-6';
const buttonClass =
  'inline-flex min-h-11 items-center justify-center rounded-full bg-ink px-5 py-3 text-sm font-bold text-paper transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-55 dark:bg-stone-100 dark:text-night';
const secondaryButtonClass =
  'inline-flex min-h-11 items-center justify-center rounded-full border border-ink/12 bg-white/50 px-5 py-3 text-sm font-bold text-ink transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-55 dark:border-stone-100/12 dark:bg-white/5 dark:text-stone-100';

const copy = {
  en: {
    unsupportedInput: 'This file format is not supported. Please upload JPG, PNG, WebP or AVIF.',
    tooLarge: 'The image is too large for this browser tool. Please choose a file under 25 MB.',
    readFallback: 'Unable to read the selected image.',
    unsupportedExport: 'Your browser does not support this export format. Try WebP or JPG instead.',
    processFallback: 'Something went wrong while processing the image. Your file was not uploaded anywhere.',
    dropTitle: 'Drop an image here',
    dropDesc: 'JPG, PNG, WebP and AVIF files stay on your device.',
    chooseImage: 'Choose image',
    quality: 'Quality',
    outputFormat: 'Output format',
    maxWidth: 'Max width',
    maxHeight: 'Max height',
    optional: 'Optional',
    processing: 'Processing...',
    compress: 'Compress',
    autoSettings: 'Auto settings',
    reset: 'Reset',
    emptyPreview: 'Upload an image to preview the original and compressed result.',
    original: 'Original',
    size: 'Size',
    dimensions: 'Dimensions',
    reading: 'Reading',
    result: 'Result',
    newSize: 'New size',
    saved: 'Saved',
    download: 'Download result',
    unsupportedSuffix: ' - unsupported',
  },
  ru: {
    unsupportedInput: 'Этот формат не поддерживается. Загрузите JPG, PNG, WebP или AVIF.',
    tooLarge: 'Изображение слишком большое для браузерной обработки. Выберите файл до 25 МБ.',
    readFallback: 'Не удалось прочитать выбранное изображение.',
    unsupportedExport: 'Браузер не поддерживает экспорт в этот формат. Выберите WebP или JPG.',
    processFallback: 'При обработке изображения произошла ошибка. Ваш файл никуда не загружался.',
    dropTitle: 'Перетащите изображение сюда',
    dropDesc: 'JPG, PNG, WebP и AVIF остаются на вашем устройстве.',
    chooseImage: 'Выбрать изображение',
    quality: 'Качество',
    outputFormat: 'Формат результата',
    maxWidth: 'Максимальная ширина',
    maxHeight: 'Максимальная высота',
    optional: 'Необязательно',
    processing: 'Обработка...',
    compress: 'Сжать',
    autoSettings: 'Рекомендуемые настройки',
    reset: 'Сбросить',
    emptyPreview: 'Загрузите изображение, чтобы увидеть оригинал и сжатый результат.',
    original: 'Оригинал',
    size: 'Размер',
    dimensions: 'Разрешение',
    reading: 'Чтение',
    result: 'Результат',
    newSize: 'Новый размер',
    saved: 'Экономия',
    download: 'Скачать результат',
    unsupportedSuffix: ' - не поддерживается',
  },
} satisfies Record<Locale, Record<string, string>>;

export default function ImageCompressor({ locale = 'en' }: ImageCompressorProps) {
  const t = copy[locale];
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dimensions, setDimensions] = useState<ImageDimensions | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [resultUrl, setResultUrl] = useState('');
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [quality, setQuality] = useState(78);
  const [format, setFormat] = useState<OutputImageFormat>('image/webp');
  const [maxWidth, setMaxWidth] = useState('1920');
  const [maxHeight, setMaxHeight] = useState('');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [supportedFormats, setSupportedFormats] = useState<Record<OutputImageFormat, boolean>>({
    'image/jpeg': true,
    'image/png': true,
    'image/webp': true,
    'image/avif': false,
  });

  useEffect(() => {
    setSupportedFormats({
      'image/jpeg': browserSupportsExport('image/jpeg'),
      'image/png': browserSupportsExport('image/png'),
      'image/webp': browserSupportsExport('image/webp'),
      'image/avif': browserSupportsExport('image/avif'),
    });
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [previewUrl, resultUrl]);

  const resultSize = resultBlob?.size || 0;
  const canProcess = Boolean(file && !processing);

  const outputName = useMemo(() => {
    if (!file) return 'compressed-image.webp';
    const extension = getFormatByMime(format).extension;
    return safeOutputFilename(file.name, extension, 'compressed');
  }, [file, format]);

  const resetResult = () => {
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    setResultUrl('');
    setResultBlob(null);
  };

  const acceptFile = async (nextFile: File | undefined) => {
    setError('');
    resetResult();

    if (!nextFile) return;

    if (!isSupportedInputFile(nextFile)) {
      setError(t.unsupportedInput);
      return;
    }

    if (nextFile.size > MAX_FILE_BYTES) {
      setError(t.tooLarge);
      return;
    }

    try {
      const nextDimensions = await getImageDimensions(nextFile);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setFile(nextFile);
      setDimensions(nextDimensions);
      setPreviewUrl(URL.createObjectURL(nextFile));
      setMaxWidth(String(Math.min(nextDimensions.width, 1920)));
      setMaxHeight('');
    } catch (readError) {
      setError(readError instanceof Error ? readError.message : t.readFallback);
    }
  };

  const runCompression = async () => {
    if (!file) return;

    setError('');
    resetResult();

    if (!supportedFormats[format]) {
      setError(t.unsupportedExport);
      return;
    }

    try {
      setProcessing(true);
      const output = await renderImageToBlob(file, {
        format,
        quality: quality / 100,
        maxWidth: maxWidth ? Number(maxWidth) : undefined,
        maxHeight: maxHeight ? Number(maxHeight) : undefined,
      });
      setResultBlob(output.blob);
      setResultUrl(URL.createObjectURL(output.blob));
    } catch (processError) {
      setError(processError instanceof Error ? processError.message : t.processFallback);
    } finally {
      setProcessing(false);
    }
  };

  const resetAll = () => {
    setError('');
    setFile(null);
    setDimensions(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    setPreviewUrl('');
    setResultUrl('');
    setResultBlob(null);
    setQuality(78);
    setFormat('image/webp');
    setMaxWidth('1920');
    setMaxHeight('');
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="tool-shell">
      <section className={panelClass}>
        <div
          className="rounded-[1.4rem] border-2 border-dashed border-ink/18 bg-white/45 p-6 text-center transition hover:border-clay dark:border-stone-100/18 dark:bg-white/5"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            void acceptFile(event.dataTransfer.files[0]);
          }}
        >
          <input
            ref={inputRef}
            id="compress-file"
            className="sr-only"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={(event) => void acceptFile(event.target.files?.[0])}
          />
          <p className="text-lg font-bold">{t.dropTitle}</p>
          <p className="mt-2 text-sm text-ink/62 dark:text-stone-200/65">{t.dropDesc}</p>
          <button type="button" className={`${secondaryButtonClass} mt-5`} onClick={() => inputRef.current?.click()}>
            {t.chooseImage}
          </button>
        </div>

        {error && (
          <div role="alert" className="mt-5 rounded-2xl border border-clay/30 bg-clay/10 p-4 text-sm font-semibold text-clay">
            {error}
          </div>
        )}

        {file && (
          <div className="mt-6 grid gap-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2 text-sm font-bold">
                {t.quality}: {quality}%
                <input className="accent-clay" type="range" min="35" max="100" value={quality} onChange={(event) => setQuality(Number(event.target.value))} />
              </label>
              <label className="grid gap-2 text-sm font-bold">
                {t.outputFormat}
                <select className="field" value={format} onChange={(event) => setFormat(event.target.value as OutputImageFormat)}>
                  {outputImageFormats.map((option) => (
                    <option key={option.mime} value={option.mime} disabled={!supportedFormats[option.mime]}>
                      {option.label}{!supportedFormats[option.mime] ? t.unsupportedSuffix : ''}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-2 text-sm font-bold">
                {t.maxWidth}
                <input className="field" inputMode="numeric" value={maxWidth} onChange={(event) => setMaxWidth(event.target.value)} placeholder="1920" />
              </label>
              <label className="grid gap-2 text-sm font-bold">
                {t.maxHeight}
                <input className="field" inputMode="numeric" value={maxHeight} onChange={(event) => setMaxHeight(event.target.value)} placeholder={t.optional} />
              </label>
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="button" className={buttonClass} disabled={!canProcess} onClick={() => void runCompression()}>
                {processing ? t.processing : t.compress}
              </button>
              <button type="button" className={secondaryButtonClass} onClick={() => {
                setQuality(78);
                setFormat(supportedFormats['image/webp'] ? 'image/webp' : 'image/jpeg');
                setMaxWidth(dimensions ? String(Math.min(dimensions.width, 1920)) : '1920');
                setMaxHeight('');
              }}>
                {t.autoSettings}
              </button>
              <button type="button" className={secondaryButtonClass} onClick={resetAll}>
                {t.reset}
              </button>
            </div>
          </div>
        )}
      </section>

      <aside className={panelClass}>
        {!file && <p className="text-sm leading-6 text-ink/68 dark:text-stone-200/70">{t.emptyPreview}</p>}

        {file && (
          <div className="grid gap-5">
            <div>
              <h2 className="text-lg font-bold">{t.original}</h2>
              <img className="mt-3 max-h-72 w-full rounded-2xl object-contain bg-ink/5 dark:bg-white/5" src={previewUrl} alt="Original image preview" />
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl bg-white/45 p-3 dark:bg-white/5">
                  <dt className="text-ink/55 dark:text-stone-200/55">{t.size}</dt>
                  <dd className="font-bold">{formatFileSize(file.size)}</dd>
                </div>
                <div className="rounded-2xl bg-white/45 p-3 dark:bg-white/5">
                  <dt className="text-ink/55 dark:text-stone-200/55">{t.dimensions}</dt>
                  <dd className="font-bold">{dimensions ? `${dimensions.width} x ${dimensions.height}` : t.reading}</dd>
                </div>
              </dl>
            </div>

            {resultBlob && resultUrl && (
              <div>
                <h2 className="text-lg font-bold">{t.result}</h2>
                <img className="mt-3 max-h-72 w-full rounded-2xl object-contain bg-ink/5 dark:bg-white/5" src={resultUrl} alt="Compressed image preview" />
                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-2xl bg-white/45 p-3 dark:bg-white/5">
                    <dt className="text-ink/55 dark:text-stone-200/55">{t.newSize}</dt>
                    <dd className="font-bold">{formatFileSize(resultSize)}</dd>
                  </div>
                  <div className="rounded-2xl bg-white/45 p-3 dark:bg-white/5">
                    <dt className="text-ink/55 dark:text-stone-200/55">{t.saved}</dt>
                    <dd className="font-bold">{formatSavings(file.size, resultSize)}</dd>
                  </div>
                </dl>
                <button type="button" className={`${buttonClass} mt-4 w-full`} onClick={() => downloadBlob(resultBlob, outputName)}>
                  {t.download}
                </button>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
