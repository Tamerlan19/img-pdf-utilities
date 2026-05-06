import { useEffect, useMemo, useRef, useState } from 'react';
import { downloadBlob } from '@lib/files/downloadBlob';
import { formatFileSize } from '@lib/files/formatFileSize';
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

type ImageConverterProps = {
  locale?: Locale;
};

const MAX_FILE_BYTES = 25 * 1024 * 1024;
const panelClass = 'surface rounded-[1.7rem] p-5 sm:p-6';
const buttonClass = 'inline-flex min-h-11 items-center justify-center rounded-full bg-ink px-5 py-3 text-sm font-bold text-paper transition hover:-translate-y-0.5 disabled:opacity-55 dark:bg-stone-100 dark:text-night';
const secondaryButtonClass = 'inline-flex min-h-11 items-center justify-center rounded-full border border-ink/12 bg-white/50 px-5 py-3 text-sm font-bold text-ink transition hover:-translate-y-0.5 dark:border-stone-100/12 dark:bg-white/5 dark:text-stone-100';

const copy = {
  en: {
    unsupportedInput: 'This file format is not supported. Please upload JPG, PNG, WebP or AVIF.',
    tooLarge: 'The image is too large for this browser tool. Please choose a file under 25 MB.',
    readFallback: 'Unable to read the selected image.',
    unsupportedExport: 'Your browser does not support AVIF export. Please choose WebP or JPG instead.',
    processFallback: 'Something went wrong while converting the image. Your file was not uploaded anywhere.',
    dropTitle: 'Drop an image to convert',
    dropDesc: 'Input and output stay inside your browser.',
    chooseImage: 'Choose image',
    outputFormat: 'Output format',
    quality: 'Quality',
    converting: 'Converting...',
    convert: 'Convert image',
    reset: 'Reset',
    emptyPreview: 'Upload a supported image to choose an output format and export it locally.',
    original: 'Original',
    converted: 'Converted',
    download: 'Download result',
    unsupportedSuffix: ' - unsupported',
  },
  ru: {
    unsupportedInput: 'Этот формат не поддерживается. Загрузите JPG, PNG, WebP или AVIF.',
    tooLarge: 'Изображение слишком большое для браузерной обработки. Выберите файл до 25 МБ.',
    readFallback: 'Не удалось прочитать выбранное изображение.',
    unsupportedExport: 'Браузер не поддерживает экспорт AVIF. Выберите WebP или JPG.',
    processFallback: 'При конвертации изображения произошла ошибка. Ваш файл никуда не загружался.',
    dropTitle: 'Перетащите изображение для конвертации',
    dropDesc: 'Исходный файл и результат остаются в браузере.',
    chooseImage: 'Выбрать изображение',
    outputFormat: 'Формат результата',
    quality: 'Качество',
    converting: 'Конвертация...',
    convert: 'Конвертировать',
    reset: 'Сбросить',
    emptyPreview: 'Загрузите поддерживаемое изображение, чтобы выбрать формат и экспортировать результат локально.',
    original: 'Оригинал',
    converted: 'Результат',
    download: 'Скачать результат',
    unsupportedSuffix: ' - не поддерживается',
  },
} satisfies Record<Locale, Record<string, string>>;

export default function ImageConverter({ locale = 'en' }: ImageConverterProps) {
  const t = copy[locale];
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dimensions, setDimensions] = useState<ImageDimensions | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [resultUrl, setResultUrl] = useState('');
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [format, setFormat] = useState<OutputImageFormat>('image/webp');
  const [quality, setQuality] = useState(84);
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

  const outputName = useMemo(() => {
    if (!file) return 'converted-image.webp';
    return safeOutputFilename(file.name, getFormatByMime(format).extension, 'converted');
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
    } catch (readError) {
      setError(readError instanceof Error ? readError.message : t.readFallback);
    }
  };

  const convert = async () => {
    if (!file || !dimensions) return;
    setError('');
    resetResult();

    if (!supportedFormats[format]) {
      setError(t.unsupportedExport);
      return;
    }

    try {
      setProcessing(true);
      const output = await renderImageToBlob(file, {
        width: dimensions.width,
        height: dimensions.height,
        format,
        quality: quality / 100,
      });
      setResultBlob(output.blob);
      setResultUrl(URL.createObjectURL(output.blob));
    } catch (processError) {
      setError(processError instanceof Error ? processError.message : t.processFallback);
    } finally {
      setProcessing(false);
    }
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
          <input ref={inputRef} id="convert-file" className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(event) => void acceptFile(event.target.files?.[0])} />
          <p className="text-lg font-bold">{t.dropTitle}</p>
          <p className="mt-2 text-sm text-ink/62 dark:text-stone-200/65">{t.dropDesc}</p>
          <button type="button" className={`${secondaryButtonClass} mt-5`} onClick={() => inputRef.current?.click()}>
            {t.chooseImage}
          </button>
        </div>

        {error && <div role="alert" className="mt-5 rounded-2xl border border-clay/30 bg-clay/10 p-4 text-sm font-semibold text-clay">{error}</div>}

        {file && (
          <div className="mt-6 grid gap-5">
            <div className="grid gap-4 sm:grid-cols-2">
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
                {t.quality}: {quality}%
                <input className="accent-clay" type="range" min="35" max="100" value={quality} onChange={(event) => setQuality(Number(event.target.value))} />
              </label>
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="button" className={buttonClass} disabled={processing} onClick={() => void convert()}>
                {processing ? t.converting : t.convert}
              </button>
              <button
                type="button"
                className={secondaryButtonClass}
                onClick={() => {
                  setFile(null);
                  setDimensions(null);
                  if (previewUrl) URL.revokeObjectURL(previewUrl);
                  resetResult();
                  setPreviewUrl('');
                  if (inputRef.current) inputRef.current.value = '';
                }}
              >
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
              <p className="mt-3 text-sm text-ink/68 dark:text-stone-200/70">
                {formatFileSize(file.size)} {dimensions ? `- ${dimensions.width} x ${dimensions.height}` : ''}
              </p>
            </div>
            {resultBlob && resultUrl && (
              <div>
                <h2 className="text-lg font-bold">{t.converted}</h2>
                <img className="mt-3 max-h-72 w-full rounded-2xl object-contain bg-ink/5 dark:bg-white/5" src={resultUrl} alt="Converted image preview" />
                <p className="mt-3 text-sm font-bold">{formatFileSize(resultBlob.size)}</p>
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
