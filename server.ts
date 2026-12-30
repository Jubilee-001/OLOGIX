import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isProduction = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT || 3000);
const DEFAULT_RECIPIENT = 'enquiries@ologixtechnologies.com';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^[+\d()\-\s]{7,24}$/;

const SERVICE_LABELS: Record<string, string> = {
  'general-assessment': 'Full assessment',
  'network-infrastructure': 'Networks',
  'hardware-software': 'Hardware and software',
  'application-development': 'Web and applications',
  'managed-technology': 'Managed IT',
};

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const rateBuckets = new Map<string, RateLimitEntry>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  if (rateBuckets.size > 500) {
    for (const [key, entry] of rateBuckets.entries()) {
      if (now >= entry.resetAt) rateBuckets.delete(key);
    }
  }
  const existing = rateBuckets.get(ip);
  if (!existing || now >= existing.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (existing.count >= RATE_LIMIT_MAX) {
    return false;
  }
  existing.count += 1;
  return true;
}

function stripHeaderControls(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function generateReferenceId(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const suffix = String(Math.floor(1000 + Math.random() * 9000));
  return `OLX-${year}${month}${day}-${suffix}`;
}

type AppRoute = 'home' | 'insights' | 'privacy' | 'not-found';

function resolveRouteFromPath(pathname: string): AppRoute {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/' || normalized === '/index.html') return 'home';
  if (normalized === '/insights' || normalized === '/insights.html') return 'insights';
  if (normalized === '/privacy' || normalized === '/privacy.html') return 'privacy';
  return 'not-found';
}

function isStaticAssetRequest(pathname: string): boolean {
  return /\.[a-z0-9]{1,8}$/i.test(pathname) && !pathname.endsWith('.html');
}

async function createApp() {
  const app = express();
  const httpServer = http.createServer(app);
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Baseline security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-XSS-Protection', '0');
    next();
  });

  app.use(express.json({ limit: '32kb' }));

  app.post('/api/assessment', async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};

    const clientIp =
      typeof req.ip === 'string' && req.ip.length > 0
        ? req.ip
        : req.socket.remoteAddress || 'unknown';

    // Spam guard: honeypot & impossibly quick submissions
    const honeypot = typeof body.website === 'string' ? body.website.trim() : '';
    const elapsedMs = typeof body.elapsedMs === 'number' ? body.elapsedMs : 0;
    if (honeypot.length > 0 || (Number.isFinite(elapsedMs) && elapsedMs >= 0 && elapsedMs < 2500)) {
      res.status(400).json({
        ok: false,
        code: 'SPAM_REJECTED',
        message:
          'This submission was flagged as automated. Please wait a moment, leave hidden fields blank, and try again.',
      });
      return;
    }

    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        message:
          'Too many enquiries were sent from your connection. Please wait 15 minutes or email enquiries@ologixtechnologies.com directly.',
      });
      return;
    }

    const fullName = stripHeaderControls(typeof body.fullName === 'string' ? body.fullName : '');
    const workEmail = stripHeaderControls(typeof body.workEmail === 'string' ? body.workEmail : '');
    const organization = stripHeaderControls(
      typeof body.organization === 'string' ? body.organization : ''
    );
    const phone = stripHeaderControls(typeof body.phone === 'string' ? body.phone : '');
    const rawService = typeof body.serviceInterest === 'string' ? body.serviceInterest : 'general-assessment';
    const serviceInterest = Object.prototype.hasOwnProperty.call(SERVICE_LABELS, rawService)
      ? rawService
      : 'general-assessment';
    const projectSummary = (typeof body.projectSummary === 'string' ? body.projectSummary : '').trim();

    const errors: Record<string, string> = {};
    if (fullName.length < 2 || fullName.length > 120) {
      errors.fullName = 'Please enter your full name.';
    }
    if (!workEmail || workEmail.length > 180 || !EMAIL_PATTERN.test(workEmail)) {
      errors.workEmail = 'Please enter a valid work email address.';
    }
    if (organization.length < 2 || organization.length > 160) {
      errors.organization = 'Please enter your company or organization name.';
    }
    if (phone && (phone.length > 24 || !PHONE_PATTERN.test(phone))) {
      errors.phone = 'Please enter a valid phone number.';
    }
    if (projectSummary.length < 15 || projectSummary.length > 3000) {
      errors.projectSummary =
        'Please share a brief summary of your requirements (15 to 3000 characters).';
    }

    if (Object.keys(errors).length > 0) {
      res.status(400).json({
        ok: false,
        code: 'VALIDATION_ERROR',
        errors,
        message: 'Please check the highlighted fields and try again.',
      });
      return;
    }

    const recipient = stripHeaderControls(process.env.CONTACT_EMAIL_TO || DEFAULT_RECIPIENT);
    const apiKey = process.env.RESEND_API_KEY?.trim() || '';
    const fromEmail = stripHeaderControls(process.env.CONTACT_FROM_EMAIL || '');

    if (!apiKey || !fromEmail) {
      res.status(503).json({
        ok: false,
        code: 'EMAIL_NOT_CONFIGURED',
        recipient,
        message:
          'Online email delivery is not connected on this server yet. Your details are still here, so you can retry later or send them directly to enquiries@ologixtechnologies.com.',
      });
      return;
    }

    const now = new Date();
    const referenceId = generateReferenceId(now);
    const submittedAt = now.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const serviceLabel = SERVICE_LABELS[serviceInterest];
    const subject = `New assessment request [${referenceId}]: ${serviceLabel}`;

    const textBody = [
      `Reference: ${referenceId}`,
      `Submitted: ${submittedAt}`,
      `Name: ${fullName}`,
      `Work email: ${workEmail}`,
      `Organization: ${organization}`,
      phone ? `Telephone: ${phone}` : '',
      `Service area: ${serviceLabel}`,
      '',
      'Project summary:',
      projectSummary,
    ]
      .filter(Boolean)
      .join('\n');

    const htmlBody = `
      <div style="font-family:Inter,Arial,sans-serif;color:#102B50;line-height:1.6;">
        <h2 style="margin:0 0 12px;color:#0F2A4F;">New assessment request</h2>
        <p style="margin:0 0 16px;font-size:14px;color:#475D7A;">Reference: <strong>${escapeHtml(referenceId)}</strong> &middot; ${escapeHtml(submittedAt)}</p>
        <table cellpadding="6" cellspacing="0" border="0" style="border-collapse:collapse;width:100%;max-width:600px;font-size:14px;">
          <tr><td style="font-weight:600;width:140px;border-bottom:1px solid #D9E5F4;">Name</td><td style="border-bottom:1px solid #D9E5F4;">${escapeHtml(fullName)}</td></tr>
          <tr><td style="font-weight:600;border-bottom:1px solid #D9E5F4;">Work email</td><td style="border-bottom:1px solid #D9E5F4;">${escapeHtml(workEmail)}</td></tr>
          <tr><td style="font-weight:600;border-bottom:1px solid #D9E5F4;">Organization</td><td style="border-bottom:1px solid #D9E5F4;">${escapeHtml(organization)}</td></tr>
          ${phone ? `<tr><td style="font-weight:600;border-bottom:1px solid #D9E5F4;">Telephone</td><td style="border-bottom:1px solid #D9E5F4;">${escapeHtml(phone)}</td></tr>` : ''}
          <tr><td style="font-weight:600;border-bottom:1px solid #D9E5F4;">Service area</td><td style="border-bottom:1px solid #D9E5F4;">${escapeHtml(serviceLabel)}</td></tr>
        </table>
        <h3 style="margin:20px 0 8px;font-size:15px;color:#0F2A4F;">Project summary</h3>
        <p style="margin:0;white-space:pre-wrap;background:#F5F9FE;border:1px solid #D9E5F4;border-radius:8px;padding:12px;">${escapeHtml(projectSummary)}</p>
      </div>
    `;

    try {
      const emailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [recipient],
          reply_to: workEmail,
          subject,
          text: textBody,
          html: htmlBody,
        }),
        signal: AbortSignal.timeout(10000),
      });

      if (!emailRes.ok) {
        console.error('Resend API rejected request:', emailRes.status);
        res.status(502).json({
          ok: false,
          code: 'EMAIL_DELIVERY_FAILED',
          recipient,
          message:
            'We could not deliver your message right now. Your details are still here. Please retry or email enquiries@ologixtechnologies.com directly.',
        });
        return;
      }

      res.status(200).json({
        ok: true,
        referenceId,
        submittedAt,
        recipient,
      });
    } catch (err) {
      console.error('Assessment email delivery failed:', err instanceof Error ? err.message : 'unknown error');
      res.status(502).json({
        ok: false,
        code: 'EMAIL_DELIVERY_FAILED',
        recipient,
        message:
          'We could not deliver your message right now. Your details are still here. Please retry or email enquiries@ologixtechnologies.com directly.',
      });
    }
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ ok: false, message: 'API route not found.' });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const hmrEnabled = process.env.DISABLE_HMR !== 'true';
    const vite = await createViteServer({
      root: __dirname,
      server: {
        middlewareMode: true,
        hmr: hmrEnabled ? { server: httpServer } : false,
        watch: hmrEnabled ? {} : null,
      },
      appType: 'custom',
    });

    app.use(vite.middlewares);

    app.use(async (req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        next();
        return;
      }
      const pathname = req.path || '/';
      if (isStaticAssetRequest(pathname)) {
        res.status(404).type('text/plain').send('Not found');
        return;
      }
      try {
        const route = resolveRouteFromPath(pathname);
        const rawTemplate = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawTemplate);
        const { renderPage } = (await vite.ssrLoadModule('/src/entry-server.tsx')) as {
          renderPage: (route: AppRoute, initialHash?: string) => string;
        };
        const { applySeoMetaToHtml } = (await vite.ssrLoadModule('/src/data/seoMeta.ts')) as {
          applySeoMetaToHtml: (template: string, route: AppRoute, siteOrigin?: string) => string;
        };
        const origin = process.env.APP_URL || `${req.protocol}://${req.get('host') || `localhost:${PORT}`}`;
        const withSeo = applySeoMetaToHtml(transformed, route, origin);
        const appHtml = renderPage(route);
        const html = withSeo.replace(
          '<div id="root"><!--app-html--></div>',
          `<div id="root">${appHtml}</div>`
        );
        res.status(route === 'not-found' ? 404 : 200).type('html').send(html);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { index: false, extensions: ['html'] }));

    app.use((req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        next();
        return;
      }
      const pathname = req.path || '/';
      if (isStaticAssetRequest(pathname)) {
        res.status(404).type('text/plain').send('Not found');
        return;
      }
      const route = resolveRouteFromPath(pathname);
      if (route === 'home') {
        res.status(200).sendFile(path.resolve(distDir, 'index.html'));
        return;
      }
      if (route === 'insights') {
        res.status(200).sendFile(path.resolve(distDir, 'insights/index.html'));
        return;
      }
      if (route === 'privacy') {
        res.status(200).sendFile(path.resolve(distDir, 'privacy/index.html'));
        return;
      }
      res.status(404).sendFile(path.resolve(distDir, '404.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Ologix server listening on http://localhost:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
