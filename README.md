# Image Tools + Utilities

Static Astro website with private browser-based image tools and everyday utilities.

## Tech Stack

- Astro 5
- TypeScript
- Tailwind CSS
- React islands for interactive tools
- Browser File API, Canvas API and Blob downloads

## Tools

- Image Compressor
- Image Resizer
- Image Format Converter
- JSON Formatter, Validator and Minifier
- YouTube Thumbnail Downloader

## Languages

- English: `/`
- Russian: `/ru`

The English version keeps the original root URLs. The Russian version mirrors the same pages under `/ru/...`.

## Install

```bash
npm install
```

## Run Locally

```bash
npm run dev
```

## Build

```bash
npm run build
```

## Preview Build

```bash
npm run preview
```

## Deploy

The project builds as a static site and can be deployed to Vercel, Netlify, Cloudflare Pages or any static host.

For production, update these values first:

- `siteConfig.url` in `src/data/site.ts`
- `contactEmail` in `src/data/site.ts`
- sitemap and robots host in `public/sitemap.xml` and `public/robots.txt`
- language-specific copy in `src/pages` and localized data in `src/data/tools.ts` if product naming changes

## Project Structure

```txt
src/
  components/
    common/
    seo/
    tools/
  data/
  layouts/
  lib/
    files/
    image/
    json/
    youtube/
  pages/
    tools/
  styles/
public/
```

Localized routing is implemented with regular Astro pages:

```txt
src/pages/
src/pages/ru/
```

## Privacy Note

Image files are processed locally in the browser. The site does not upload, store, view or share selected image files.

The JSON formatter also runs locally in the browser. The theme preference may be stored in localStorage.

## Known Limitations

- AVIF export depends on browser support.
- Very large images can fail because browsers limit Canvas memory.
- PNG quality settings are browser-dependent and may not reduce file size much.
- YouTube thumbnail availability depends on YouTube's public thumbnail URLs.
- Background removal is not part of the MVP because it requires a client-side ML model and heavier runtime assets.

## Future Improvements

- Web Worker offloading for larger image operations.
- Batch image processing.
- Crop and fit modes.
- Optional PWA/offline support.
- Client-side background remover using a lazy-loaded model.
