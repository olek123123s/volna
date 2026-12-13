const ALLOWED_METHODS = 'GET, OPTIONS';
const ALLOWED_HEADERS = 'Content-Type';

function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': origin || '*',
    'Access-Control-Allow-Methods': ALLOWED_METHODS,
    'Access-Control-Allow-Headers': ALLOWED_HEADERS,
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders(origin),
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=120',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '*';

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (request.method !== 'GET') return json({ error: 'method_not_allowed' }, 405, origin);

    const query = (url.searchParams.get('q') || '').trim().slice(0, 120);
    const clientId = (env.SC_CLIENT_ID || url.searchParams.get('client_id') || '').trim();
    const limit = Math.max(1, Math.min(Number(url.searchParams.get('limit')) || 30, 50));
    if (!query) return json({ error: 'query_required' }, 400, origin);
    if (!clientId) return json({ error: 'client_id_required' }, 400, origin);

    const upstream = new URL('https://api-v2.soundcloud.com/search/tracks');
    upstream.searchParams.set('q', query);
    upstream.searchParams.set('client_id', clientId);
    upstream.searchParams.set('limit', String(limit));

    try {
      const response = await fetch(upstream.toString(), {
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) return json({ error: 'soundcloud_api_error', status: response.status }, 502, origin);

      const payload = await response.json();
      const tracks = (Array.isArray(payload.collection) ? payload.collection : [])
        .filter((track) => track && track.permalink_url && track.policy !== 'BLOCK')
        .map((track) => ({
          id: track.id,
          title: track.title,
          permalink_url: track.permalink_url,
          artwork_url: track.artwork_url,
          duration: track.duration,
          playback_count: track.playback_count,
          policy: track.policy,
          streamable: track.streamable,
          user: {
            username: track.user && track.user.username,
            verified: !!(track.user && track.user.verified),
          },
        }));
      return json({ collection: tracks }, 200, origin);
    } catch (error) {
      return json({ error: 'upstream_unavailable' }, 502, origin);
    }
  },
};
