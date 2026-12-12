import QRCode from 'qrcode';
import rawLinks from '../links.json';

const LINKS: Record<string, string> = rawLinks;
const ROOT_REDIRECT = 'https://www.kutzen.org/';
const BASE_URL = 'https://go.kutzen.org';
const REDIRECT_CACHE_CONTROL = 'public, max-age=300';
const QR_CACHE_CONTROL = 'public, max-age=86400';

function redirectResponse(target: string): Response {
  return new Response(null, {
    status: 302,
    headers: {
      Location: target,
      'Cache-Control': REDIRECT_CACHE_CONTROL,
      'X-Robots-Tag': 'noindex, nofollow',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
    },
  });
}

function renderQrSvg(text: string): string {
  const qr = QRCode.create(text, { errorCorrectionLevel: 'M' });
  const size = qr.modules.size;
  const margin = 2;
  const total = size + margin * 2;
  const paths: string[] = [];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (qr.modules.get(y, x)) {
        paths.push(`M${x + margin},${y + margin}h1v1h-1z`);
      }
    }
  }

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" ` +
    `width="320" height="320" shape-rendering="crispEdges" role="img" aria-label="QR code for ${text}">` +
    `<rect width="${total}" height="${total}" fill="#ffffff"/>` +
    `<path d="${paths.join('')}" fill="#222222"/>` +
    `</svg>`
  );
}

function qrResponse(shortUrl: string, isHead: boolean): Response {
  return new Response(isHead ? null : renderQrSvg(shortUrl), {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': QR_CACHE_CONTROL,
      'X-Robots-Tag': 'noindex, nofollow',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': "default-src 'none'; style-src 'none'; script-src 'none'; frame-ancestors 'none'",
    },
  });
}

function notFoundResponse(isHead: boolean): Response {
  return new Response(isHead ? null : 'Not Found', {
    status: 404,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Robots-Tag': 'noindex, nofollow',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method Not Allowed', {
        status: 405,
        headers: { Allow: 'GET, HEAD' },
      });
    }

    const isHead = request.method === 'HEAD';
    const url = new URL(request.url);
    const pathname = url.pathname;

    if (pathname === '/' || pathname === '') {
      if (url.searchParams.has('qr')) {
        return qrResponse(`${BASE_URL}/`, isHead);
      }
      return redirectResponse(ROOT_REDIRECT);
    }

    if (pathname === '/robots.txt') {
      return new Response(
        isHead ? null : 'User-agent: *\nDisallow: /\n',
        {
          status: 200,
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'public, max-age=86400',
          },
        }
      );
    }

    const trimmed = pathname.replace(/^\/+|\/+$/g, '').toLowerCase();

    if (trimmed === 'qr') {
      return qrResponse(`${BASE_URL}/`, isHead);
    }

    if (trimmed.startsWith('qr/')) {
      const slug = trimmed.slice(3);
      if (!slug || slug.includes('/') || !Object.prototype.hasOwnProperty.call(LINKS, slug)) {
        return notFoundResponse(isHead);
      }
      return qrResponse(`${BASE_URL}/${slug}`, isHead);
    }

    if (!trimmed || trimmed.includes('/')) {
      return notFoundResponse(isHead);
    }

    const target = Object.prototype.hasOwnProperty.call(LINKS, trimmed) ? LINKS[trimmed] : undefined;
    if (!target) {
      return notFoundResponse(isHead);
    }

    if (url.searchParams.has('qr')) {
      return qrResponse(`${BASE_URL}/${trimmed}`, isHead);
    }

    return redirectResponse(target);
  },
};
