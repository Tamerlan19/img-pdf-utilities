import { renderImageToBlob } from './canvas';
import type { OutputImageFormat } from './formats';

export type ResizeImageOptions = {
  width: number;
  height: number;
  format: OutputImageFormat;
  quality: number;
};

export function resizeImage(file: File, options: ResizeImageOptions) {
  return renderImageToBlob(file, options);
}

