# Image Tools + Utilities Project Plan

## Source

The project is based on `/home/tumbler/Code200/tz_formatted.md`.

## Working Directory

All project files are isolated in:

```txt
/home/tumbler/Code200/image-tools-utilities
```

## Goal

Build a formal but complete bilingual static utility website with browser-only tools:

- Image Compressor
- Image Resizer
- Image Format Converter
- JSON Formatter, Validator and Minifier
- Static pages: Home, Tools, About, Privacy, Terms, Contact
- SEO metadata, sitemap, robots, favicon, manifest
- Light, dark and system theme support
- English version on root URLs
- Russian version under `/ru`

## Technical Decisions

- Framework: Astro 5
- Language: TypeScript
- Styling: Tailwind CSS
- Interactive islands: React components loaded only on tool pages and theme toggle
- Deployment target: static hosting
- Image processing: browser File API + Canvas API only
- No backend, database, auth, accounts, payments or server-side file processing
- Background Remover is excluded from MVP and documented as a Phase 2 item because it requires a client-side ML model and adds risk for a formal MVP.
- i18n strategy: English remains the default root version, Russian mirrors pages under `/ru/...`.

## Directory Plan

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

## Iteration Log

### Iteration 1

Status: completed.

Completed so far:

- Create project scaffold.
- Add Astro, TypeScript and Tailwind config files.
- Add site/tool data config.
- Add base layout, SEO, header, footer, theme toggle and common UI components.
- Add all static pages.
- Add MVP interactive tools.
- Add README and static public assets.
- Add YouTube Thumbnail Downloader as a P1 tool because it is lightweight and does not require backend processing.

Remaining work:

- Replace `https://example.com` and `support@example.com` with production values before deployment.
- Consider dependency audit cleanup later. `npm install` reported 7 moderate vulnerabilities in transitive dependencies; `npm audit fix --force` was intentionally not run because it can introduce breaking version changes.

Verification results:

- `npm install` completed and created `package-lock.json`.
- First build attempt failed because Astro telemetry tried to write to `/home/tumbler/.config/astro` outside the writable sandbox.
- NPM scripts were updated to run with `ASTRO_TELEMETRY_DISABLED=1`.
- `npm run build` completed successfully.
- Astro check result: 55 files, 0 errors, 0 warnings, 0 hints.
- Static build result: 11 pages generated in `dist/`.
- `npm run preview -- --host 127.0.0.1` required elevated localhost bind permission due sandbox `listen EPERM`.
- Preview HTTP checks returned 200 for home, tools, image tool pages, JSON formatter, YouTube thumbnail and contact/privacy pages.
- Playwright check: JSON formatter hydrated and formatted sample JSON.
- Playwright check: Image Compressor uploaded a tiny PNG, processed it through Canvas, displayed result and download button.
- Browser console warning check was clean for tested JSON and compressor pages.
- Theme script was hardened with a fallback for browsers where `localStorage` is unavailable.
- Final `npm run build` after the theme fallback change completed successfully with 0 Astro check errors.

### Iteration 2

Status: completed.

User request:

- Add two language versions: English and Russian.

Completed so far:

- Added `src/i18n.ts` with locale helpers and common UI text.
- Added localized tool data in `src/data/tools.ts`.
- Updated `BaseLayout`, `SEO`, `Header`, `Footer`, `ToolLayout`, `FAQBlock` and `ToolCard` for locale-aware rendering.
- Added language switcher in the header.
- Added Russian routes under `/ru`.
- Passed `locale="ru"` into Russian React tool islands.
- Localized tool explorer and tool UI labels/errors for Russian.
- Updated `public/sitemap.xml` with Russian URLs.

Remaining work:

- Optional: review every Russian phrase with a native copywriter if this stops being a formal project.

Verification results:

- `npm run build` completed successfully after i18n changes.
- Astro check result: 67 files, 0 errors, 0 warnings, 0 hints.
- Static build result: 22 pages generated in `dist/`.
- Preview HTTP checks returned 200 for `/`, `/ru`, `/ru/tools` and `/ru/tools/json-formatter`.
- Playwright check: Russian JSON formatter hydrated, Russian labels rendered, and the "Форматировать" action updated the output.
- Browser console warning check was clean for the tested Russian JSON formatter page.

### Iteration 3

Status: completed.

User request:

- Remove unnecessary formal content from About.
- Remove the search/category panel from the tools catalog.
- Remove the contact-page sentence about the email being stored in config.

Completed:

- Removed the "Design principles" / "Принципы" section from English and Russian About pages.
- Replaced the interactive `/tools` and `/ru/tools` explorer with a static card grid.
- Removed the config-email explanatory sentence from English and Russian Contact pages.
- Rebuilt the project successfully.

Verification results:

- `npm run build` completed successfully.
- Astro check result: 67 files, 0 errors, 0 warnings, 0 hints.
- Static build result: 22 pages generated in `dist/`.

### Iteration 4

Status: completed.

User request:

- Remove the analytics paragraph from Privacy.
- Improve Russian localization so it does not read like a literal or technical translation.

Completed:

- Removed the analytics section from English and Russian Privacy pages.
- Reworked visible Russian copy across home, about, privacy, terms and tool pages.
- Replaced awkward Russian terms like `Client-side`, `thumbnail`, `video ID`, `пресеты`, `browser API`, `localStorage` in user-facing copy.
- Updated Russian labels and messages in JSON, image and YouTube interactive tools.

Verification results:

- `npm run build` completed successfully.
- Astro check result: 67 files, 0 errors, 0 warnings, 0 hints.
- Static build result: 22 pages generated in `dist/`.

### Iteration 5

Status: completed.

User request:

- Add mobile header navigation.
- Remove unreliable YouTube thumbnail download through `fetch`.
- Delete unused components after removing tool search.

Completed:

- Added compact mobile navigation below the header without additional JavaScript.
- Removed the YouTube thumbnail `fetch` download path and left reliable `Open` and `Copy link` actions.
- Added a short save hint for YouTube previews.
- Deleted unused components: `ToolExplorer`, `Dropzone`, `Input`, `Textarea`, `Select`, `ProgressBar`, `FilePreview`, `ResultCard`, `ErrorMessage`.

Verification results:

- `npm run build` completed successfully.
- Astro check result: 58 files, 0 errors, 0 warnings, 0 hints.
- Static build result: 22 pages generated in `dist/`.

## Acceptance Checklist

- [x] Project installs with `npm install`.
- [ ] Project runs locally with `npm run dev`.
- [x] Project builds with `npm run build`.
- [x] All MVP pages exist.
- [x] Tool pages use Astro islands.
- [x] Image files are processed client-side only.
- [x] JSON is processed client-side only.
- [x] Theme preference is stored in `localStorage`.
- [x] Static pages have SEO metadata.
- [x] Sitemap, robots, favicon and manifest exist.
- [x] README includes install, run, build, deploy, privacy and limitations.
- [x] English routes exist.
- [x] Russian routes exist under `/ru`.
- [x] Bilingual build verified.

Note: `npm run dev` was not kept running because preview/build verification was sufficient for this iteration and local bind requires elevated permission in the current sandbox.
