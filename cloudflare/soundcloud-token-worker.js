const TOKEN_URL = 'https://secure.soundcloud.com/oauth/token';

function jsonResponse(data, status, origin) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Vary': 'Origin',
  };
  if (origin) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Methods'] = 'POST, OPTIONS';
    headers['Access-Control-Allow-Headers'] = 'Content-Type, Accept';
    headers['Access-Control-Max-Age'] = '86400';
  }
  return new Response(JSON.stringify(data), { status, headers });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const allowedOrigin = String(env.ALLOWED_ORIGIN || '');
    if (!allowedOrigin || origin !== allowedOrigin) {
      return jsonResponse({ error: 'origin_not_allowed' }, 403, null);
    }

    if (request.method === 'OPTIONS') return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': allowedOrigin,
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Accept',
        'Access-Control-Max-Age': '86400',
        'Vary': 'Origin',
      },
    });

    const url = new URL(request.url);
    if (request.method !== 'POST' || url.pathname !== '/oauth/token') {
      return jsonResponse({ error: 'not_found' }, 404, allowedOrigin);
    }
    if (!env.SC_CLIENT_ID || !env.SC_CLIENT_SECRET || !env.SC_REDIRECT_URI) {
      return jsonResponse({ error: 'worker_not_configured' }, 503, allowedOrigin);
    }

    let body;
    try {
      const raw = await request.text();
      if (raw.length > 12_000) return jsonResponse({ error: 'request_too_large' }, 413, allowedOrigin);
      body = JSON.parse(raw);
    } catch {
      return jsonResponse({ error: 'invalid_json' }, 400, allowedOrigin);
    }
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return jsonResponse({ error: 'invalid_request' }, 400, allowedOrigin);
    }

    const form = new URLSearchParams();
    form.set('grant_type', String(body.grant_type || ''));
    form.set('client_id', String(env.SC_CLIENT_ID));
    form.set('client_secret', String(env.SC_CLIENT_SECRET));

    if (body.grant_type === 'authorization_code') {
      const code = String(body.code || '');
      const verifier = String(body.code_verifier || '');
      if (
        code.length < 1 || code.length > 4096 ||
        verifier.length < 43 || verifier.length > 128 ||
        String(body.redirect_uri || '') !== String(env.SC_REDIRECT_URI)
      ) {
        return jsonResponse({ error: 'invalid_authorization_request' }, 400, allowedOrigin);
      }
      form.set('code', code);
      form.set('code_verifier', verifier);
      form.set('redirect_uri', String(env.SC_REDIRECT_URI));
    } else if (body.grant_type === 'refresh_token') {
      const refreshToken = String(body.refresh_token || '');
      if (!refreshToken || refreshToken.length > 8192) {
        return jsonResponse({ error: 'invalid_refresh_request' }, 400, allowedOrigin);
      }
      form.set('refresh_token', refreshToken);
    } else {
      return jsonResponse({ error: 'unsupported_grant_type' }, 400, allowedOrigin);
    }

    try {
      const upstream = await fetch(TOKEN_URL, {
        method: 'POST',
        headers: {
          Accept: 'application/json; charset=utf-8',
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: form.toString(),
      });
      const data = await upstream.json().catch(() => null);
      if (!upstream.ok || !data || typeof data.access_token !== 'string') {
        return jsonResponse({
          error: 'soundcloud_oauth_failed',
          upstream_status: upstream.status,
        }, 502, allowedOrigin);
      }
      return jsonResponse(data, 200, allowedOrigin);
    } catch {
      return jsonResponse({ error: 'soundcloud_unavailable' }, 502, allowedOrigin);
    }
  },
};
