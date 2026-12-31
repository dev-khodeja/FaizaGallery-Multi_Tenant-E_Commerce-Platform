import axios from 'axios';

// Production build: set VITE_API_URL in .env (e.g. https://faizagallery.com/api)
const baseURL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api');

const api = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 20000,
});

const MAX_RETRIES = 4;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const looksLikeHtml = (data) =>
  typeof data === 'string' && /^\s*<(!doctype|html|head|body)/i.test(data);

// Temporary problems: no response (network/timeout), 429, 5xx, or a 403/HTML page from the host.
const isTemporary = (error) => {
  const status = error.response?.status;
  const html = error.isHtmlResponse || looksLikeHtml(error.response?.data);
  return !error.response || status === 429 || (status >= 500 && status <= 599) || (status === 403 && html);
};

// A host/firewall error page must never reach the UI as if it were data.
api.interceptors.response.use(
  (response) => {
    if (looksLikeHtml(response.data)) {
      const error = new Error('Unexpected HTML response from server');
      error.config = response.config;
      error.response = { ...response, status: response.status === 200 ? 502 : response.status };
      error.isHtmlResponse = true;
      return Promise.reject(error);
    }
    return response;
  },
  async (error) => {
    const config = error.config;
    if (!config) return Promise.reject(error);

    const method = (config.method || 'get').toLowerCase();
    config.__retryCount = config.__retryCount || 0;

    if (method === 'get' && isTemporary(error) && config.__retryCount < MAX_RETRIES) {
      config.__retryCount += 1;
      await wait(500 * 2 ** (config.__retryCount - 1) + Math.random() * 250);
      return api(config);
    }
    return Promise.reject(error);
  }
);

// ---- Storefront GET helper: de-duplicate parallel calls + show last good data if the server is down ----
const CACHE_PREFIX = 'faiza_api_cache:';
const isCacheable = (url) =>
  typeof url === 'string' &&
  (url.startsWith('/store/') || url.startsWith('/public/')) &&
  !/\/(auth|orders|exchanges)(\/|\?|$)/.test(url);

const readCache = (url) => {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + url);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const writeCache = (url, data) => {
  try {
    localStorage.setItem(CACHE_PREFIX + url, JSON.stringify(data));
  } catch {
    // storage full or unavailable
  }
};

const rawGet = api.get.bind(api);
const inflight = new Map();

api.get = (url, config) => {
  if (config || !isCacheable(url)) return rawGet(url, config);

  if (inflight.has(url)) return inflight.get(url);

  // `_t` makes every request unique so no browser/host cache can serve an old product list
  const request = rawGet(url, { params: { _t: Date.now() } })
    .then((response) => {
      writeCache(url, response.data);
      return response;
    })
    .catch((error) => {
      if (isTemporary(error)) {
        const cached = readCache(url);
        if (cached !== null) {
          return { data: cached, status: 200, statusText: 'OK (cached)', headers: {}, config: {}, stale: true };
        }
      }
      throw error;
    })
    .finally(() => {
      inflight.delete(url);
    });

  inflight.set(url, request);
  return request;
};

export const getCached = (url) => (isCacheable(url) ? readCache(url) : null);

export const asArray = (value) => (Array.isArray(value) ? value : []);

export default api;
