export type OutputImageFormat = 'image/jpeg' | 'image/png' | 'image/webp' | 'image/avif';

export type ImageFormatOption = {
  label: string;
  mime: OutputImageFormat;
  extension: string;
};

export const outputImageFormats: ImageFormatOption[] = [
  { label: 'JPG', mime: 'image/jpeg', extension: 'jpg' },
  { label: 'PNG', mime: 'image/png', extension: 'png' },
  { label: 'WebP', mime: 'image/webp', extension: 'webp' },
  { label: 'AVIF', mime: 'image/avif', extension: 'avif' },
];

export const supportedInputMimeTypes = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
];

export function isSupportedInputFile(file: File): boolean {
  return supportedInputMimeTypes.includes(file.type);
}

export function getFormatByMime(mime: OutputImageFormat): ImageFormatOption {
  return outputImageFormats.find((format) => format.mime === mime) || outputImageFormats[0];
}

export function browserSupportsExport(mime: OutputImageFormat): boolean {
  if (mime === 'image/png') {
    return true;
  }

  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const dataUrl = canvas.toDataURL(mime);
  return dataUrl.startsWith(`data:${mime}`);
}

export function safeOutputFilename(originalName: string, extension: string, suffix: string): string {
  const base = originalName.replace(/\.[^.]+$/, '').replace(/[^a-z0-9-_]+/gi, '-').replace(/^-+|-+$/g, '');
  return `${base || 'image'}-${suffix}.${extension}`;
}

