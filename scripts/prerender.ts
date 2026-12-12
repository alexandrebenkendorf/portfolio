import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { App } from '@/App';
import i18n, { type Language } from '@/shared/i18n';

// Fills the empty `<div id="root"></div>` SPA shell with a real server-rendered
// snapshot of each locale, so crawlers (and anyone without JS) see actual content
// instead of an empty page. The client bundle still re-renders over this on load —
// see src/main.tsx, which uses createRoot rather than hydrateRoot.

const DIST_DIR = fileURLToPath(new URL('../dist', import.meta.url));

const PT_DESCRIPTION =
  'Portefólio de Alexandre Benkendorf, um Senior Frontend Engineer & UI/UX Designer com mais de 20 anos de experiência em arquitetura frontend, design UI/UX e liderança técnica.';

async function renderLocale(locale: Language): Promise<string> {
  await i18n.changeLanguage(locale);
  return renderToStaticMarkup(createElement(App));
}

function injectRoot(template: string, bodyHtml: string): string {
  return template.replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`);
}

async function main() {
  const template = readFileSync(`${DIST_DIR}/index.html`, 'utf-8');

  const enHtml = injectRoot(template, await renderLocale('en'));
  writeFileSync(`${DIST_DIR}/index.html`, enHtml);

  const ptHtml = injectRoot(template, await renderLocale('pt'))
    .replace('<html lang="en">', '<html lang="pt">')
    .replace(
      'name="description"\n      content="Portfolio of Alexandre Benkendorf, a Senior Frontend Engineer & UI/UX Designer with 20+ years of experience in frontend architecture, UI/UX design, and technical leadership."',
      `name="description"\n      content="${PT_DESCRIPTION}"`
    )
    .replace(
      'rel="canonical"\n      href="https://alexandrebenkendorf.com/"',
      'rel="canonical"\n      href="https://alexandrebenkendorf.com/pt/"'
    );

  mkdirSync(`${DIST_DIR}/pt`, { recursive: true });
  writeFileSync(`${DIST_DIR}/pt/index.html`, ptHtml);
}

await main();
