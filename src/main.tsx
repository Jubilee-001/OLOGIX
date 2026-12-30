import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Prevent failed script/image/prefetch errors from replacing pre-rendered content with an error screen
window.addEventListener('error', (event) => {
  if (event.target instanceof HTMLImageElement || event.target instanceof HTMLLinkElement) {
    event.preventDefault();
  }
}, true);

window.addEventListener('unhandledrejection', (event) => {
  event.preventDefault();
});

const rootEl = document.getElementById('root');

if (rootEl) {
  try {
    const hasPrerendered =
      rootEl.firstElementChild !== null &&
      rootEl.innerHTML.trim() !== '<!--app-html-->';

    if (hasPrerendered) {
      hydrateRoot(rootEl, <App />, {
        onRecoverableError: () => {
          // Keep hydrated content intact rather than replacing the screen
        },
      });
    } else {
      createRoot(rootEl).render(<App />);
    }
  } catch {
    // Keep pre-rendered HTML intact if client hydration fails on degraded connections
  }
}
