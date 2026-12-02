import { defineConfig, type HtmlTagDescriptor, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { site } from './src/config/site';
import { handleGeo, handleLead } from './server/leadHandlers';

type NodeReq = {
  url?: string;
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  on(event: 'data', cb: (chunk: Uint8Array) => void): void;
  on(event: 'end' | 'error', cb: (err?: unknown) => void): void;
};
type NodeRes = { statusCode: number; setHeader(k: string, v: string): void; end(body?: string): void };
type Connect = { middlewares: { use(fn: (req: NodeReq, res: NodeRes, next: () => void) => void): void } };

/**
 * Runs the same /api/geo and /api/lead handlers as the Vercel functions during
 * `npm run dev` and `npm run preview`, so the form works end to end locally.
 */
function localApi(): Plugin {
  const mount = (server: Connect) =>
    server.middlewares.use((req, res, next) => {
      const path = (req.url ?? '').split('?')[0];
      if (path !== '/api/geo' && path !== '/api/lead') return next();
      const chunks: Uint8Array[] = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', async () => {
        try {
          const headers = new Headers();
          for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v);
          const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
          const body = hasBody ? new Blob(chunks as BlobPart[]) : undefined;
          const request = new Request(`http://localhost${req.url}`, { method: req.method, headers, body });
          const response = path === '/api/geo' ? handleGeo(request) : await handleLead(request);
          res.statusCode = response.status;
          response.headers.forEach((v, k) => res.setHeader(k, v));
          res.end(await response.text());
        } catch (err) {
          console.error('[local api]', err);
          res.statusCode = 500;
          res.end(JSON.stringify({ ok: false }));
        }
      });
    });
  return {
    name: 'local-api',
    // Block bodies: a function returned from these hooks would be treated as a post-hook.
    configureServer(server) {
      mount(server as unknown as Connect);
    },
    configurePreviewServer(server) {
      mount(server as unknown as Connect);
    },
  };
}

const isPlaceholder = (v: string) => !v || /\[|\]|example\.com/.test(v);
const abs = (path: string) => (/^https?:\/\//.test(path) ? path : `${site.url.replace(/\/$/, '')}${path}`);

/**
 * Head tags + robots.txt + sitemap.xml generated from src/config/site.ts,
 * so business details live in exactly one place.
 */
function seo(): Plugin {
  return {
    name: 'site-seo',
    transformIndexHtml(_html, ctx) {
      const isBook = ctx.path.startsWith('/book');
      const url = `${site.url.replace(/\/$/, '')}/${isBook ? 'book/' : ''}`;
      const title = isBook ? `Book a Free Call — ${site.name}` : site.seoTitle;
      const meta = (attrs: Record<string, string>): HtmlTagDescriptor => ({ tag: 'meta', attrs, injectTo: 'head' });
      const tags: HtmlTagDescriptor[] = [
        { tag: 'title', children: title, injectTo: 'head' },
        meta({ name: 'description', content: site.description }),
        { tag: 'link', attrs: { rel: 'canonical', href: url }, injectTo: 'head' },
        meta({ property: 'og:type', content: 'website' }),
        meta({ property: 'og:site_name', content: site.name }),
        meta({ property: 'og:title', content: title }),
        meta({ property: 'og:description', content: site.description }),
        meta({ property: 'og:url', content: url }),
        meta({ property: 'og:locale', content: site.locale }),
        meta({ name: 'twitter:card', content: site.ogImage ? 'summary_large_image' : 'summary' }),
        meta({ name: 'twitter:title', content: title }),
        meta({ name: 'twitter:description', content: site.description }),
      ];
      if (site.ogImage) {
        tags.push(meta({ property: 'og:image', content: abs(site.ogImage) }), meta({ name: 'twitter:image', content: abs(site.ogImage) }));
      }
      if (site.twitterHandle) tags.push(meta({ name: 'twitter:site', content: site.twitterHandle }));

      // Structured data ONLY from real config values — never placeholders, ratings or reviews.
      if (!isBook && !isPlaceholder(site.name) && !isPlaceholder(site.url)) {
        const sameAs = Object.values(site.social).filter((u) => /^https?:\/\//.test(u));
        const org: Record<string, unknown> = {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: site.name,
          url,
          logo: abs('/favicon.svg'),
          description: site.description,
        };
        if (site.contact.email) org.email = site.contact.email;
        if (site.contact.phone) org.telephone = site.contact.phone;
        if (sameAs.length) org.sameAs = sameAs;
        tags.push({ tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify(org), injectTo: 'head' });
      }

      // Preload the Latin Inter subset (hashed name is only known after bundling).
      const font = ctx.bundle && Object.keys(ctx.bundle).find((f) => /inter-latin-wght-normal-.*\.woff2$/.test(f));
      if (font) {
        tags.push({
          tag: 'link',
          attrs: { rel: 'preload', href: `/${font}`, as: 'font', type: 'font/woff2', crossorigin: '' },
          injectTo: 'head',
        });
      }
      return tags;
    },
    generateBundle() {
      const base = site.url.replace(/\/$/, '');
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`,
      });
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${base}/</loc>\n    <lastmod>${new Date().toISOString().slice(0, 10)}</lastmod>\n  </url>\n  <url>\n    <loc>${base}/book/</loc>\n    <lastmod>${new Date().toISOString().slice(0, 10)}</lastmod>\n  </url>\n</urlset>\n`,
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), seo(), localApi()],
  build: {
    // Two pages: the one-page site, and /book/ with the consultation form.
    rollupOptions: {
      input: {
        main: 'index.html',
        book: 'book/index.html',
      },
    },
  },
  resolve: {
    // Root-relative: Vite resolves '/src' against the project root.
    alias: { '@': '/src' },
  },
});
