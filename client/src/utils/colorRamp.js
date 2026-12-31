// Generates a Tailwind-style 50–900 color ramp from a single "R G B" base color string
// (e.g. "99 102 241"), so an organization can supply one brand color and the whole UI
// gets a consistent, usable shade scale derived from it at runtime.

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

const rgbToHsl = (r, g, b) => {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
    }
    h /= 6;
  }

  return { h, s, l };
};

const hueToRgb = (p, q, t) => {
  let tt = t;
  if (tt < 0) tt += 1;
  if (tt > 1) tt -= 1;
  if (tt < 1 / 6) return p + (q - p) * 6 * tt;
  if (tt < 1 / 2) return q;
  if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
  return p;
};

const hslToRgb = (h, s, l) => {
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [hueToRgb(p, q, h + 1 / 3), hueToRgb(p, q, h), hueToRgb(p, q, h - 1 / 3)].map((v) =>
    clamp(Math.round(v * 255), 0, 255)
  );
};

const LIGHTNESS_STOPS = { 50: 0.96, 100: 0.92, 200: 0.83, 300: 0.71, 400: 0.6, 500: 0.5, 600: 0.42, 700: 0.35, 800: 0.28, 900: 0.2 };

export const generateColorRamp = (rgbString) => {
  const parts = (rgbString || '99 102 241').split(' ').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return generateColorRamp('99 102 241');
  const [r, g, b] = parts;
  const { h, s } = rgbToHsl(r, g, b);
  const saturation = clamp(s, 0.35, 0.85);

  const ramp = {};
  Object.entries(LIGHTNESS_STOPS).forEach(([stop, l]) => {
    ramp[stop] = hslToRgb(h, saturation, l).join(' ');
  });
  return ramp;
};
