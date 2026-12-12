import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// Fills the empty `<div id="root"></div>` SPA shell with a real server-rendered
// snapshot of each locale, so crawlers (and anyone without JS) see actual content
// instead of an empty page. The client bundle still re-renders over this on load —
// see src/main.tsx, which uses createRoot rather than hydrateRoot.
//
// Imports the output of `vite build --ssr src/entry-server.tsx` (run before this
// script, see package.json's "build" script) rather than running the TSX directly:
// a plain SSR module import (vite-node, ts-node, etc.) resolves asset imports the
// way a dev server would (bare `/src/...` paths), not to the hashed `/assets/...`
// URLs the client build already produced — those would 404 once deployed. Going
// through `vite build --ssr` runs asset imports through the same production
// pipeline as the client build, so the hashes match.

const DIST_DIR = fileURLToPath(new URL('../dist', import.meta.url));
const SSR_ENTRY = fileURLToPath(new URL('../dist-ssr/entry-server.js', import.meta.url));

const PT_DESCRIPTION =
  'Portefólio de Alexandre Benkendorf, um Senior Frontend Engineer & UI/UX Designer com mais de 20 anos de experiência em arquitetura frontend, design UI/UX e liderança técnica.';

function injectRoot(template, bodyHtml) {
  return template.replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`);
}

async function main() {
  const { render } = await import(SSR_ENTRY);
  const template = readFileSync(`${DIST_DIR}/index.html`, 'utf-8');

  const enHtml = injectRoot(template, await render('en'));
  writeFileSync(`${DIST_DIR}/index.html`, enHtml);

  const ptHtml = injectRoot(template, await render('pt'))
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
