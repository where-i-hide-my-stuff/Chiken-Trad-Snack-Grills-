// Cloudflare starts here. It passes every request to the site, which runs from the Dockerfile in a container
import { Container } from '@cloudflare/containers';
import { problems, settings } from './settings.mjs';

export class Site extends Container {
  defaultPort = 3000;
  // Stops, and costs nothing, after this long without visitors. The next visitor waits for the start
  sleepAfter = '30m';
  envVars = settings(this.env);
  // The first admin and the menu are added only while ADMIN_PASSWORD is set, and never twice
  entrypoint = [
    'sh',
    '-c',
    `npm run db:deploy -w api || exit 1
     if [ -n "$ADMIN_PASSWORD" ]; then node api/dist/seed.js; node api/dist/seed.menu.js; unset ADMIN_PASSWORD; fi
     exec node api/dist/main.js`,
  ];

  async fetch(request) {
    try {
      const { status } = await this.getState();
      if (!this.container.running || status !== 'healthy') {
        // The small processor needs longer than the default 20 seconds
        await this.startAndWaitForPorts({
          ports: this.defaultPort,
          cancellationOptions: { instanceGetTimeoutMS: 30_000, portReadyTimeoutMS: 90_000 },
        });
      }
    } catch (error) {
      console.error('The site did not start', error);
      return page(503, 'الموقع عم يفتح', 'جرّب بعد دقيقة.', ['The site did not start. The reason is in the logs.']);
    }
    return super.fetch(request);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const wrong = problems(env, url.origin);
    if (wrong.length) return page(503, 'الموقع بعدو مش جاهز', 'عم نجهّزو.', wrong);

    // One address only, always https
    const home = new URL(env.APP_ORIGIN).origin;
    if (url.origin !== home) return Response.redirect(home + url.pathname + url.search, 302);

    // Visitors can write any X-Forwarded-For themselves, so only Cloudflare's own value is passed on
    const headers = new Headers(request.headers);
    headers.set('X-Forwarded-For', request.headers.get('CF-Connecting-IP') ?? '');
    // Other settings mean another copy, so a change works at once
    return env.SITE.getByName(await fingerprint(settings(env))).fetch(new Request(request, { headers }));
  },
};

async function fingerprint(values) {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(values)));
  return Array.from(new Uint8Array(hash).slice(0, 16), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function page(status, title, text, notes) {
  const list = notes.map((note) => `<li>${note}</li>`).join('');
  return new Response(
    `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>${title}</title><body style="font:18px/1.6 system-ui;max-width:34em;margin:15vh auto;padding:0 1em">
<h1>${title}</h1><p>${text}</p><ul dir="ltr" lang="en" style="font-size:15px">${list}</ul></body></html>`,
    {
      status,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        'Retry-After': '30',
        'X-Robots-Tag': 'noindex',
      },
    },
  );
}
