import type { OutputImageFormat } from './formats';

export type ImageDimensions = {
  width: number;
  height: number;
};

export type RenderImageOptions = {
  width?: number;
  height?: number;
  maxWidth?: number;
  maxHeight?: number;
  format: OutputImageFormat;
  quality: number;
  background?: string;
};

const MAX_PIXELS = 40_000_000;

export function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('This image could not be decoded by your browser.'));
    };
    image.src = url;
  });
}

export async function getImageDimensions(file: File): Promise<ImageDimensions> {
  const image = await loadImageFromFile(file);
  return {
    width: image.naturalWidth,
    height: image.naturalHeight,
  };
}

function resolveDimensions(source: ImageDimensions, options: RenderImageOptions): ImageDimensions {
  if (options.width && options.height) {
    return {
      width: Math.round(options.width),
      height: Math.round(options.height),
    };
  }

  let width = source.width;
  let height = source.height;
  const maxWidth = options.maxWidth || source.width;
  const maxHeight = options.maxHeight || source.height;
  const ratio = Math.min(maxWidth / source.width, maxHeight / source.height, 1);

  width = Math.round(source.width * ratio);
  height = Math.round(source.height * ratio);

  return { width, height };
}

function canvasToBlob(canvas: HTMLCanvasElement, format: OutputImageFormat, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Your browser could not export the selected image format.'));
          return;
        }

        resolve(blob);
      },
      format,
      format === 'image/png' ? undefined : quality,
    );
  });
}

export async function renderImageToBlob(file: File, options: RenderImageOptions): Promise<{ blob: Blob; dimensions: ImageDimensions }> {
  const image = await loadImageFromFile(file);
  const dimensions = resolveDimensions(
    {
      width: image.naturalWidth,
      height: image.naturalHeight,
    },
    options,
  );

  if (dimensions.width < 1 || dimensions.height < 1) {
    throw new Error('Please choose a valid output size.');
  }

  if (dimensions.width * dimensions.height > MAX_PIXELS) {
    throw new Error('The image is too large for this device. Try smaller dimensions.');
  }

  const canvas = document.createElement('canvas');
  canvas.width = dimensions.width;
  canvas.height = dimensions.height;
  const context = canvas.getContext('2d', { alpha: options.format !== 'image/jpeg' });

  if (!context) {
    throw new Error('Canvas is not available in this browser.');
  }

  if (options.format === 'image/jpeg') {
    context.fillStyle = options.background || '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
  }

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, 0, 0, dimensions.width, dimensions.height);

  return {
    blob: await canvasToBlob(canvas, options.format, options.quality),
    dimensions,
  };
}

