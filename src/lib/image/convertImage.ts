import { renderImageToBlob } from './canvas';
import type { ImageDimensions } from './canvas';
import type { OutputImageFormat } from './formats';

export type ConvertImageOptions = {
  dimensions: ImageDimensions;
  format: OutputImageFormat;
  quality: number;
};

export function convertImage(file: File, options: ConvertImageOptions) {
  return renderImageToBlob(file, {
    width: options.dimensions.width,
    height: options.dimensions.height,
    format: options.format,
    quality: options.quality,
  });
}

