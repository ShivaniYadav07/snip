
export const API_BASE = (
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5001'
).replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function safeJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

function toQuery(params) {
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  }

  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

async function request(path, { method = 'GET', body, signal, credentials = 'include' } = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      signal,
      credentials,
      cache: 'no-store',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError(`Can't reach the API at ${API_BASE} — is the server running?`);
  }
  const text = await response.text();
  const data = text ? safeJson(text) : null;
  if (!response.ok) {
    throw new ApiError(
      data?.error || data?.message || `Request failed (${response.status})`,
      response.status
    );
  }
  return data;
}

export const urlService = {
  list({ search, status, page = 1, limit = 5, signal } = {}) {
    return request(
      `/api/v1/urls/geturl/${toQuery({
        search,
        status: status === 'all' ? undefined : status,
        page,
        limit
      })}`,
      { signal }
    );
  },
  create({ originalUrl, customAlias, expiryDate }) {
    return request('/api/v1/urls/createurl', {
      method: 'POST',
      body: { originalUrl, customAlias, expiryDate }
    });
  },
  update(id, { originalUrl, expiryDate }) {
    return request(`/api/v1/urls/update/${id}`, {
      method: 'PATCH',
      body: { originalUrl, expiryDate }
    });
  },

  remove(id) {
    return request(`/api/v1/urls/delete/${id}`, { method: 'DELETE' });
  },

  qr(shortCode, { size = 320, signal } = {}) {
    return request(`/api/v1/urls/qr/${encodeURIComponent(shortCode)}${toQuery({ size })}`, {
      signal
    });
  },

  async stats({ signal } = {}) {
    const { urls = [], total = 0 } = await request(
      `/api/v1/urls/geturl${toQuery({ page: 1, limit: 1000 })}`,
      { signal }
    );

    const clicks = urls.reduce((sum, url) => sum + (url.clicks || 0), 0);
    const top = urls.reduce(
      (best, url) => ((url.clicks || 0) > (best?.clicks || 0) ? url : best),
      null
    );

    return { total, clicks, top };
  }
};

export const auth = {
  create({name, email, password}){
    return request('/api/v1/auth/register', {
      method: 'POST',
      body: { name, email, password }

    })
  },

  get({email,password}){
    return request('/api/v1/auth/login', {
      method: 'POST',
      body: {email, password},
      credentials: 'include'
    })
  },

  remove(){
    return request('/api/v1/auth/logout', {
      method: 'DELETE',
      credentials:'include'
    })
  }
}

export function qrDownloadUrl(shortCode, size = 1024) {
  return `${API_BASE}/api/v1/urls/qr/${encodeURIComponent(shortCode)}?format=png&size=${size}`;
}

export function shortLinkFor(shortCode) {
  const base =
    (typeof window !== 'undefined' && window.location.origin) ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.NEXT_PUBLIC_VERCEL_URL && `https://${process.env.NEXT_PUBLIC_VERCEL_URL}`) ||
    'http://localhost:3000';

  return `${base.replace(/\/$/, '')}/${shortCode}`;
}
