import { renderToString } from 'react-dom/server';
import App, { type AppRoute } from './App';

export function renderPage(route: AppRoute, initialHash = ''): string {
  return renderToString(<App initialRoute={route} initialHash={initialHash} />);
}
