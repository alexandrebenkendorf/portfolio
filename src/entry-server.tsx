import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

import { App } from './App';
import i18n, { type Language } from './shared/i18n';

export async function render(locale: Language): Promise<string> {
  await i18n.changeLanguage(locale);
  return renderToStaticMarkup(createElement(App));
}
