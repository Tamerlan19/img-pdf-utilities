import type { Locale } from '../i18n';

export type ToolCategory = string;

export type Tool = {
  title: string;
  slug: string;
  category: ToolCategory;
  description: string;
  href: string;
  icon: string;
  priority: 'P0' | 'P1';
};

export const toolCategoriesByLocale: Record<Locale, ToolCategory[]> = {
  en: ['Image Tools', 'Developer Tools', 'YouTube Tools', 'Utilities'],
  ru: ['Изображения', 'Для разработчиков', 'YouTube', 'Утилиты'],
};

export const toolsByLocale: Record<Locale, Tool[]> = {
  en: [
    {
      title: 'Image Compressor',
      slug: 'compress',
      category: 'Image Tools',
      description: 'Compress JPG, PNG, WebP and AVIF images directly in your browser.',
      href: '/tools/compress',
      icon: 'compress',
      priority: 'P0',
    },
    {
      title: 'Image Resizer',
      slug: 'resize',
      category: 'Image Tools',
      description: 'Resize images by pixels, percentages or social media presets.',
      href: '/tools/resize',
      icon: 'resize',
      priority: 'P0',
    },
    {
      title: 'Image Converter',
      slug: 'convert',
      category: 'Image Tools',
      description: 'Convert images between JPG, PNG, WebP and AVIF where supported.',
      href: '/tools/convert',
      icon: 'convert',
      priority: 'P0',
    },
    {
      title: 'JSON Formatter',
      slug: 'json-formatter',
      category: 'Developer Tools',
      description: 'Format, validate and minify JSON locally in your browser.',
      href: '/tools/json-formatter',
      icon: 'json',
      priority: 'P0',
    },
    {
      title: 'YouTube Thumbnail Downloader',
      slug: 'youtube-thumbnail',
      category: 'YouTube Tools',
      description: 'Extract public YouTube thumbnail URLs from watch, Shorts, embed or ID input.',
      href: '/tools/youtube-thumbnail',
      icon: 'youtube',
      priority: 'P1',
    },
  ],
  ru: [
    {
      title: 'Сжатие изображений',
      slug: 'compress',
      category: 'Изображения',
      description: 'Сжимайте JPG, PNG, WebP и AVIF прямо в браузере.',
      href: '/ru/tools/compress',
      icon: 'compress',
      priority: 'P0',
    },
    {
      title: 'Изменение размера изображений',
      slug: 'resize',
      category: 'Изображения',
      description: 'Меняйте размер в пикселях, процентах или через готовые размеры.',
      href: '/ru/tools/resize',
      icon: 'resize',
      priority: 'P0',
    },
    {
      title: 'Конвертер изображений',
      slug: 'convert',
      category: 'Изображения',
      description: 'Конвертируйте изображения между JPG, PNG, WebP и AVIF, если формат поддерживает браузер.',
      href: '/ru/tools/convert',
      icon: 'convert',
      priority: 'P0',
    },
    {
      title: 'Форматирование JSON',
      slug: 'json-formatter',
      category: 'Для разработчиков',
      description: 'Форматируйте, проверяйте и сжимайте JSON локально в браузере.',
      href: '/ru/tools/json-formatter',
      icon: 'json',
      priority: 'P0',
    },
    {
      title: 'Превью YouTube',
      slug: 'youtube-thumbnail',
      category: 'YouTube',
      description: 'Получайте ссылки на превью YouTube из обычных ссылок, Shorts, embed или идентификатора видео.',
      href: '/ru/tools/youtube-thumbnail',
      icon: 'youtube',
      priority: 'P1',
    },
  ],
};

export function getTools(locale: Locale = 'en') {
  return toolsByLocale[locale];
}

export function getToolCategories(locale: Locale = 'en') {
  return toolCategoriesByLocale[locale];
}

export const tools = toolsByLocale.en;
export const popularTools = toolsByLocale.en;
