import { useMemo, useState } from 'react';
import { getYoutubeThumbnails } from '@lib/youtube/getYoutubeThumbnails';
import { parseYoutubeVideoId } from '@lib/youtube/parseYoutubeUrl';
import type { Locale } from '../../i18n';

type YoutubeThumbnailDownloaderProps = {
  locale?: Locale;
};

const buttonClass = 'inline-flex min-h-11 items-center justify-center rounded-full bg-ink px-5 py-3 text-sm font-bold text-paper transition hover:-translate-y-0.5 dark:bg-stone-100 dark:text-night';
const secondaryButtonClass = 'inline-flex min-h-11 items-center justify-center rounded-full border border-ink/12 bg-white/50 px-5 py-3 text-sm font-bold text-ink transition hover:-translate-y-0.5 dark:border-stone-100/12 dark:bg-white/5 dark:text-stone-100';

const copy = {
  en: {
    initial: 'Paste a YouTube URL or 11-character video ID.',
    invalid: 'Could not find a valid YouTube video ID. Paste a watch, short, embed, youtu.be URL or the raw ID.',
    videoId: 'Video ID',
    copied: 'Thumbnail URL copied.',
    unavailable: 'This thumbnail variant is not available for the video.',
    inputTitle: 'Video input',
    inputLabel: 'YouTube URL or video ID',
    getThumbnails: 'Get thumbnails',
    disclaimer: 'Please make sure you have the right to use any thumbnail you download.',
    available: 'Available thumbnails',
    empty: 'Thumbnail variants appear here after a valid video is parsed.',
    view: 'View',
    copyUrl: 'Copy URL',
    saveHint: 'Open the image and use your browser save action if you need a local copy.',
  },
  ru: {
    initial: 'Вставьте ссылку на YouTube или идентификатор видео из 11 символов.',
    invalid: 'Не удалось найти корректный идентификатор видео. Вставьте обычную ссылку YouTube, Shorts, embed, youtu.be или сам идентификатор.',
    videoId: 'Идентификатор видео',
    copied: 'Ссылка на превью скопирована.',
    unavailable: 'Этот вариант превью недоступен для видео.',
    inputTitle: 'Видео',
    inputLabel: 'Ссылка на YouTube или идентификатор видео',
    getThumbnails: 'Получить превью',
    disclaimer: 'Убедитесь, что у вас есть право использовать скачанное превью.',
    available: 'Варианты превью',
    empty: 'Варианты превью появятся после распознавания видео.',
    view: 'Открыть',
    copyUrl: 'Копировать ссылку',
    saveHint: 'Откройте изображение и сохраните его средствами браузера, если нужен локальный файл.',
  },
} satisfies Record<Locale, Record<string, string>>;

const variantLabelsRu: Record<string, string> = {
  maxresdefault: 'Максимальное разрешение',
  sddefault: 'Стандартное качество',
  hqdefault: 'Высокое качество',
  mqdefault: 'Среднее качество',
  default: 'Базовое качество',
};

export default function YoutubeThumbnailDownloader({ locale = 'en' }: YoutubeThumbnailDownloaderProps) {
  const t = copy[locale];
  const [input, setInput] = useState('');
  const [videoId, setVideoId] = useState('');
  const [message, setMessage] = useState(t.initial);
  const [error, setError] = useState('');

  const thumbnails = useMemo(() => (videoId ? getYoutubeThumbnails(videoId) : []), [videoId]);

  const parse = () => {
    setError('');
    const id = parseYoutubeVideoId(input);

    if (!id) {
      setVideoId('');
      setError(t.invalid);
      return;
    }

    setVideoId(id);
    setMessage(`${t.videoId}: ${id}`);
  };

  const copyUrl = async (url: string) => {
    await navigator.clipboard.writeText(url);
    setMessage(t.copied);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
      <section className="surface rounded-[1.7rem] p-5 sm:p-6">
        <h2 className="text-lg font-bold">{t.inputTitle}</h2>
        <label className="mt-4 grid gap-2 text-sm font-bold">
          {t.inputLabel}
          <input
            className="field"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="https://www.youtube.com/watch?v=VIDEO_ID"
          />
        </label>
        <button type="button" className={`${buttonClass} mt-5 w-full`} onClick={parse}>
          {t.getThumbnails}
        </button>
        {error ? (
          <div role="alert" className="mt-5 rounded-2xl border border-clay/30 bg-clay/10 p-4 text-sm font-semibold text-clay">
            {error}
          </div>
        ) : (
          <p className="mt-5 text-sm font-semibold text-ink/65 dark:text-stone-200/70">{message}</p>
        )}
        <p className="mt-6 rounded-2xl bg-white/45 p-4 text-sm leading-6 text-ink/68 dark:bg-white/5 dark:text-stone-200/70">
          {t.disclaimer}
        </p>
        <p className="mt-3 text-sm leading-6 text-ink/60 dark:text-stone-200/62">
          {t.saveHint}
        </p>
      </section>

      <section className="surface rounded-[1.7rem] p-5 sm:p-6">
        <h2 className="text-lg font-bold">{t.available}</h2>
        {!videoId && <p className="mt-4 text-sm text-ink/68 dark:text-stone-200/70">{t.empty}</p>}
        <div className="mt-5 grid gap-4">
          {thumbnails.map((thumbnail) => (
            <article key={thumbnail.key} className="rounded-3xl border border-ink/10 bg-white/42 p-4 dark:border-stone-100/10 dark:bg-white/5">
              <img
                className="aspect-video w-full rounded-2xl bg-ink/5 object-cover dark:bg-white/5"
                src={thumbnail.url}
                alt={locale === 'ru' ? `${variantLabelsRu[thumbnail.key]} YouTube` : `${thumbnail.label} YouTube thumbnail`}
                loading="lazy"
                onError={(event) => {
                  event.currentTarget.style.opacity = '0.35';
                }}
              />
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold">{thumbnail.key}</h3>
                  <p className="text-sm text-ink/62 dark:text-stone-200/65">{locale === 'ru' ? variantLabelsRu[thumbnail.key] : thumbnail.label}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a className={secondaryButtonClass} href={thumbnail.url} target="_blank" rel="noreferrer">
                    {t.view}
                  </a>
                  <button type="button" className={secondaryButtonClass} onClick={() => void copyUrl(thumbnail.url)}>
                    {t.copyUrl}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
