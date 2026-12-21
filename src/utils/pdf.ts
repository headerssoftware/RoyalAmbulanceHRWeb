import type { ReactElement } from 'react';
import type { DocumentProps } from '@react-pdf/renderer';

/** Renders a react-pdf document and triggers a browser download. Loaded lazily to keep the main bundle small. */
export async function downloadPdf(document: ReactElement<DocumentProps>, fileName: string) {
  const { pdf } = await import('@react-pdf/renderer');
  const blob = await pdf(document).toBlob();
  const url = URL.createObjectURL(blob);
  const link = window.document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** react-pdf only embeds PNG/JPEG, so other formats (our logo is WebP) are redrawn as PNG. */
export function toPngDataUrl(src: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = window.document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      canvas.getContext('2d')?.drawImage(image, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    image.onerror = () => reject(new Error(`Could not load ${src}`));
    image.src = src;
  });
}
