import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');
const templatePath = path.resolve(distDir, 'index.html');

type AppRoute = 'home' | 'insights' | 'privacy' | 'not-found';

async function prerender() {
  const template = fs.readFileSync(templatePath, 'utf-8');

  const vite = await createServer({
    root: rootDir,
    server: { middlewareMode: true, watch: null, hmr: false },
    appType: 'custom',
  });

  try {
    const { renderPage } = (await vite.ssrLoadModule('/src/entry-server.tsx')) as {
      renderPage: (route: AppRoute, initialHash?: string) => string;
    };
    const { applySeoMetaToHtml, SITE_URL } = (await vite.ssrLoadModule('/src/data/seoMeta.ts')) as {
      applySeoMetaToHtml: (html: string, route: AppRoute) => string;
      SITE_URL: string;
    };

    const renderFullRoute = (route: AppRoute) => {
      const withSeo = applySeoMetaToHtml(template, route);
      const appHtml = renderPage(route);
      return withSeo.replace(
        '<div id="root"><!--app-html--></div>',
        `<div id="root">${appHtml}</div>`
      );
    };

    // 1. Home route (/) -> dist/index.html
    fs.writeFileSync(templatePath, renderFullRoute('home'), 'utf-8');

    // 2. Insights route (/insights) -> dist/insights/index.html & dist/insights.html
    const insightsHtml = renderFullRoute('insights');
    const insightsDir = path.resolve(distDir, 'insights');
    fs.mkdirSync(insightsDir, { recursive: true });
    fs.writeFileSync(path.resolve(insightsDir, 'index.html'), insightsHtml, 'utf-8');
    fs.writeFileSync(path.resolve(distDir, 'insights.html'), insightsHtml, 'utf-8');

    // 3. Privacy notice route (/privacy) -> dist/privacy/index.html & dist/privacy.html
    const privacyHtml = renderFullRoute('privacy');
    const privacyDir = path.resolve(distDir, 'privacy');
    fs.mkdirSync(privacyDir, { recursive: true });
    fs.writeFileSync(path.resolve(privacyDir, 'index.html'), privacyHtml, 'utf-8');
    fs.writeFileSync(path.resolve(distDir, 'privacy.html'), privacyHtml, 'utf-8');

    // 4. Styled 404 route -> dist/404.html
    fs.writeFileSync(path.resolve(distDir, '404.html'), renderFullRoute('not-found'), 'utf-8');

    for (const filename of ['robots.txt', 'sitemap.xml']) {
      const outputPath = path.resolve(distDir, filename);
      const contents = fs.readFileSync(outputPath, 'utf-8');
      fs.writeFileSync(outputPath, contents.replace(/__SITE_URL__/g, SITE_URL), 'utf-8');
    }
  } finally {
    await vite.close();
  }
}

prerender().catch((err) => {
  console.error('Pre-render failed:', err);
  process.exit(1);
});
