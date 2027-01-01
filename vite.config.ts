import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {SITE_URL} from './src/data/seoMeta.ts';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  const rootDir = import.meta.dirname;

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'site-url-template',
        transformIndexHtml(html) {
          return html.replace(/__SITE_URL__/g, SITE_URL);
        },
      },
      {
        name: 'stylesheet-before-scripts',
        transformIndexHtml: {
          order: 'post',
          handler(html) {
            const headMatch = html.match(/<head\b[^>]*>[\s\S]*?<\/head>/i);
            if (!headMatch || headMatch.index === undefined) return html;

            const head = headMatch[0];
            const stylesheetTags = head.match(/<link\b[^>]*\brel=["']stylesheet["'][^>]*\/?>/gi);
            if (!stylesheetTags?.length) return html;

            let reorderedHead = head;
            for (const tag of stylesheetTags) {
              reorderedHead = reorderedHead.replace(tag, '');
            }

            const firstScript = reorderedHead.search(/<script\b/i);
            const insertionIndex =
              firstScript >= 0 ? firstScript : reorderedHead.toLowerCase().lastIndexOf('</head>');
            reorderedHead =
              reorderedHead.slice(0, insertionIndex) +
              `${stylesheetTags.join('\n')}\n` +
              reorderedHead.slice(insertionIndex);

            return (
              html.slice(0, headMatch.index) +
              reorderedHead +
              html.slice(headMatch.index + head.length)
            );
          },
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(rootDir, 'dist');
          const srcAssets = path.resolve(rootDir, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(rootDir, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
