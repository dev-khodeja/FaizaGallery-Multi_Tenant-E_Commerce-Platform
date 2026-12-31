const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const SERVER_ORIGIN = API_URL.replace(/\/api\/?$/, '');

const NO_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'><rect width='100%' height='100%' fill='#f3f4f6'/><text x='50%' y='50%' fill='#9ca3af' font-family='Arial' font-size='18' text-anchor='middle' dominant-baseline='middle'>No Image</text></svg>"
  );

export const getImageUrl = (path) => {
  if (!path) return NO_IMAGE;
  if (/^https?:\/\//i.test(path)) return path;
  return `${SERVER_ORIGIN}${path}`;
};
