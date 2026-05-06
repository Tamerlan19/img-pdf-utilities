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

type ImageResizerProps = {
  locale?: Locale;
};

const MAX_FILE_BYTES = 25 * 1024 * 1024;
const panelClass = 'surface rounded-[1.7rem] p-5 sm:p-6';
const buttonClass = 'inline-flex min-h-11 items-center justify-center rounded-full bg-ink px-5 py-3 text-sm font-bold text-paper transition hover:-translate-y-0.5 disabled:opacity-55 dark:bg-stone-100 dark:text-night';
const secondaryButtonClass = 'inline-flex min-h-11 items-center justify-center rounded-full border border-ink/12 bg-white/50 px-5 py-3 text-sm font-bold text-ink transition hover:-translate-y-0.5 dark:border-stone-100/12 dark:bg-white/5 dark:text-stone-100';

type Preset = {
  label: Record<Locale, string>;
  width: number;
  height?: number;
};

const presets: Preset[] = [
  { label: { en: 'Instagram Post', ru: 'Пост Instagram' }, width: 1080, height: 1080 },
  { label: { en: 'Instagram Story', ru: 'История Instagram' }, width: 1080, height: 1920 },
  { label: { en: 'YouTube Thumbnail', ru: 'Обложка YouTube' }, width: 1280, height: 720 },
  { label: { en: 'Telegram Sticker', ru: 'Стикер Telegram' }, width: 512, height: 512 },
  { label: { en: 'Avatar', ru: 'Аватар' }, width: 512, height: 512 },
  { label: { en: 'Website Large', ru: 'Сайт большой' }, width: 1920 },
  { label: { en: 'Website Medium', ru: 'Сайт средний' }, width: 1280 },
];

const copy = {
  en: {
    unsupportedInput: 'This file format is not supported. Please upload JPG, PNG, WebP or AVIF.',
    tooLarge: 'The image is too large for this browser tool. Please choose a file under 25 MB.',
    readFallback: 'Unable to read the selected image.',
    invalidSize: 'Please enter valid width and height values.',
    unsupportedExport: 'Your browser does not support this export format. Try WebP or JPG instead.',
    processFallback: 'Something went wrong while resizing the image. Your file was not uploaded anywhere.',
    dropTitle: 'Drop an image to resize',
    dropDesc: 'Use exact pixels, percentages or presets.',
    chooseImage: 'Choose image',
    width: 'Width px',
    height: 'Height px',
    percent: 'Percent',
    preserveAspect: 'Preserve aspect ratio',
    presets: 'Presets',
    outputFormat: 'Output format',
    quality: 'Quality',
    processing: 'Processing...',
    resize: 'Resize image',
    emptyPreview: 'Upload an image to preview it and create a resized version.',
    original: 'Original',
    resized: 'Resized',
    download: 'Download result',
    unsupportedSuffix: ' - unsupported',
  },
  ru: {
    unsupportedInput: 'Этот формат не поддерживается. Загрузите JPG, PNG, WebP или AVIF.',
    tooLarge: 'Изображение слишком большое для браузерной обработки. Выберите файл до 25 МБ.',
    readFallback: 'Не удалось прочитать выбранное изображение.',
    invalidSize: 'Введите корректную ширину и высоту.',
    unsupportedExport: 'Браузер не поддерживает экспорт в этот формат. Выберите WebP или JPG.',
    processFallback: 'При изменении размера произошла ошибка. Ваш файл никуда не загружался.',
    dropTitle: 'Перетащите изображение для изменения размера',
    dropDesc: 'Используйте пиксели, проценты или готовые размеры.',
    chooseImage: 'Выбрать изображение',
    width: 'Ширина, px',
    height: 'Высота, px',
    percent: 'Процент',
    preserveAspect: 'Сохранять пропорции',
    presets: 'Готовые размеры',
    outputFormat: 'Формат результата',
    quality: 'Качество',
    processing: 'Обработка...',
    resize: 'Изменить размер',
    emptyPreview: 'Загрузите изображение, чтобы создать версию с новым размером.',
    original: 'Оригинал',
    resized: 'Результат',
    download: 'Скачать результат',
    unsupportedSuffix: ' - не поддерживается',
  },
} satisfies Record<Locale, Record<string, string>>;

export default function ImageResizer({ locale = 'en' }: ImageResizerProps) {
  const t = copy[locale];
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dimensions, setDimensions] = useState<ImageDimensions | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [resultUrl, setResultUrl] = useState('');
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultDimensions, setResultDimensions] = useState<ImageDimensions | null>(null);
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [percent, setPercent] = useState('100');
  const [lockAspect, setLockAspect] = useState(true);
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
    if (!file) return 'resized-image.webp';
    return safeOutputFilename(file.name, getFormatByMime(format).extension, 'resized');
  }, [file, format]);

  const resetResult = () => {
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    setResultUrl('');
    setResultBlob(null);
    setResultDimensions(null);
  };

  const applyWidth = (value: string) => {
    setWidth(value);
    if (lockAspect && dimensions && Number(value) > 0) {
      setHeight(String(Math.round(Number(value) / (dimensions.width / dimensions.height))));
    }
  };

  const applyHeight = (value: string) => {
    setHeight(value);
    if (lockAspect && dimensions && Number(value) > 0) {
      setWidth(String(Math.round(Number(value) * (dimensions.width / dimensions.height))));
    }
  };

  const applyPercent = (value: string) => {
    setPercent(value);
    if (!dimensions || Number(value) <= 0) return;
    const multiplier = Number(value) / 100;
    setWidth(String(Math.round(dimensions.width * multiplier)));
    setHeight(String(Math.round(dimensions.height * multiplier)));
  };

  const applyPreset = (preset: Preset) => {
    if (!dimensions) return;
    setWidth(String(preset.width));
    setHeight(String(preset.height || Math.round(preset.width / (dimensions.width / dimensions.height))));
    setPercent('');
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
      setWidth(String(nextDimensions.width));
      setHeight(String(nextDimensions.height));
      setPercent('100');
    } catch (readError) {
      setError(readError instanceof Error ? readError.message : t.readFallback);
    }
  };

  const resize = async () => {
    if (!file) return;
    setError('');
    resetResult();

    const targetWidth = Math.round(Number(width));
    const targetHeight = Math.round(Number(height));

    if (!targetWidth || !targetHeight || targetWidth < 1 || targetHeight < 1) {
      setError(t.invalidSize);
      return;
    }

    if (!supportedFormats[format]) {
      setError(t.unsupportedExport);
      return;
    }

    try {
      setProcessing(true);
      const output = await renderImageToBlob(file, {
        width: targetWidth,
        height: targetHeight,
        format,
        quality: quality / 100,
      });
      setResultBlob(output.blob);
      setResultDimensions(output.dimensions);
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
          <input ref={inputRef} id="resize-file" className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(event) => void acceptFile(event.target.files?.[0])} />
          <p className="text-lg font-bold">{t.dropTitle}</p>
          <p className="mt-2 text-sm text-ink/62 dark:text-stone-200/65">{t.dropDesc}</p>
          <button type="button" className={`${secondaryButtonClass} mt-5`} onClick={() => inputRef.current?.click()}>
            {t.chooseImage}
          </button>
        </div>

        {error && <div role="alert" className="mt-5 rounded-2xl border border-clay/30 bg-clay/10 p-4 text-sm font-semibold text-clay">{error}</div>}

        {file && (
          <div className="mt-6 grid gap-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="grid gap-2 text-sm font-bold">
                {t.width}
                <input className="field" inputMode="numeric" value={width} onChange={(event) => applyWidth(event.target.value)} />
              </label>
              <label className="grid gap-2 text-sm font-bold">
                {t.height}
                <input className="field" inputMode="numeric" value={height} onChange={(event) => applyHeight(event.target.value)} />
              </label>
              <label className="grid gap-2 text-sm font-bold">
                {t.percent}
                <input className="field" inputMode="numeric" value={percent} onChange={(event) => applyPercent(event.target.value)} placeholder="100" />
              </label>
              <label className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-white/40 p-4 text-sm font-bold dark:border-stone-100/10 dark:bg-white/5">
                <input type="checkbox" checked={lockAspect} onChange={(event) => setLockAspect(event.target.checked)} />
                {t.preserveAspect}
              </label>
            </div>

            <div>
              <p className="mb-3 text-sm font-bold">{t.presets}</p>
              <div className="flex flex-wrap gap-2">
                {presets.map((preset) => (
                  <button key={preset.label.en} type="button" className="rounded-full border border-ink/12 px-3 py-2 text-xs font-bold hover:border-clay dark:border-stone-100/12" onClick={() => applyPreset(preset)}>
                    {preset.label[locale]}
                  </button>
                ))}
              </div>
            </div>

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

            <button type="button" className={buttonClass} disabled={processing} onClick={() => void resize()}>
              {processing ? t.processing : t.resize}
            </button>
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
                <h2 className="text-lg font-bold">{t.resized}</h2>
                <img className="mt-3 max-h-72 w-full rounded-2xl object-contain bg-ink/5 dark:bg-white/5" src={resultUrl} alt="Resized image preview" />
                <p className="mt-3 text-sm font-bold">
                  {formatFileSize(resultBlob.size)} {resultDimensions ? `- ${resultDimensions.width} x ${resultDimensions.height}` : ''}
                </p>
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
