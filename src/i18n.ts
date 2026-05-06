export type Locale = 'en' | 'ru';

export const locales: Locale[] = ['en', 'ru'];
export const defaultLocale: Locale = 'en';

export const languageLabels: Record<Locale, string> = {
  en: 'English',
  ru: 'Русский',
};

export function getLocaleFromPath(pathname: string): Locale {
  return pathname === '/ru' || pathname.startsWith('/ru/') ? 'ru' : 'en';
}

export function stripLocale(pathname: string): string {
  if (pathname === '/ru') {
    return '/';
  }

  if (pathname.startsWith('/ru/')) {
    return pathname.slice(3) || '/';
  }

  return pathname || '/';
}

export function withLocale(pathname: string, locale: Locale): string {
  const cleanPath = stripLocale(pathname);

  if (locale === 'en') {
    return cleanPath;
  }

  return cleanPath === '/' ? '/ru' : `/ru${cleanPath}`;
}

export function switchLocalePath(pathname: string, locale: Locale): string {
  return withLocale(pathname, locale);
}

export const commonText = {
  en: {
    nav: {
      tools: 'Tools',
      about: 'About',
      privacy: 'Privacy',
      contact: 'Contact',
      terms: 'Terms',
      compressCta: 'Compress image',
      skip: 'Skip to content',
      footerText:
        'Browser-based image and utility tools. Files stay on your device unless you choose to download or share them yourself.',
      language: 'Language',
    },
    toolCardCta: 'Open tool',
    privacyNoteTitle: 'Privacy note',
    faqTitle: 'FAQ',
  },
  ru: {
    nav: {
      tools: 'Инструменты',
      about: 'О проекте',
      privacy: 'Конфиденциальность',
      contact: 'Контакты',
      terms: 'Условия',
      compressCta: 'Сжать изображение',
      skip: 'Перейти к содержимому',
      footerText:
        'Инструменты для изображений и повседневных задач прямо в браузере. Файлы остаются на вашем устройстве.',
      language: 'Язык',
    },
    toolCardCta: 'Открыть инструмент',
    privacyNoteTitle: 'О файлах',
    faqTitle: 'Вопросы и ответы',
  },
} satisfies Record<Locale, unknown>;

export function getCommonText(locale: Locale) {
  return commonText[locale];
}
