import { renderImageToBlob } from './canvas';
import type { OutputImageFormat } from './formats';

export type CompressImageOptions = {
  format: OutputImageFormat;
  quality: number;
  maxWidth?: number;
  maxHeight?: number;
};

export function compressImage(file: File, options: CompressImageOptions) {
  return renderImageToBlob(file, options);
}

