// Color as the eye sees it. OKLCH: lightness 0 to 1, chroma (strength) 0 to about 0.3, hue 0 to 360.
// OKLab is by Bjorn Ottosson; the color blindness matrices are from Machado, Oliveira and Fernandes (2009).
const toLinear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toGamma = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
const clamp = (v) => Math.min(1, Math.max(0, v));

export function parse(hex) {
  const h = String(hex).trim().replace(/^#/, "").replace(/^(.)(.)(.)$/, "$1$1$2$2$3$3");
  if (!/^[0-9a-f]{6}$/i.test(h)) throw new Error(`Not a color: ${hex}. Use a hex value such as #0f6674.`);
  return [0, 2, 4].map((i) => toLinear(parseInt(h.slice(i, i + 2), 16) / 255));
}
const format = (rgb) => "#" + rgb.map((v) => Math.round(toGamma(clamp(v)) * 255).toString(16).padStart(2, "0")).join("");

function lab([r, g, b]) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function fromLab([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}

export function oklch(hex) {
  const [L, a, b] = lab(parse(hex)), C = Math.hypot(a, b);
  return { L, C, H: C < 0.004 ? 0 : ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360 };
}
// The nearest color a screen can show: keeps lightness and hue, and gives up strength.
export function fromOklch({ L, C, H }) {
  const at = (c) => fromLab([L, c * Math.cos((H * Math.PI) / 180), c * Math.sin((H * Math.PI) / 180)]);
  const fits = (rgb) => rgb.every((v) => v > -0.0005 && v < 1.0005);
  let low = 0, high = C;
  if (!fits(at(C))) { for (let i = 0; i < 24; i++) { const mid = (low + high) / 2; fits(at(mid)) ? (low = mid) : (high = mid); } C = low; }
  return format(at(C));
}

export function contrast(a, b) {
  const y = (h) => { const [r, g, bl] = parse(h); return 0.2126 * r + 0.7152 * g + 0.0722 * bl; };
  const [x, z] = [y(a), y(b)].sort((m, n) => n - m);
  return (x + 0.05) / (z + 0.05);
}

const SEE = {
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};
const seen = (hex, eye) => { const c = parse(hex); return SEE[eye] ? SEE[eye].map((r) => clamp(r[0] * c[0] + r[1] * c[1] + r[2] * c[2])) : c; };
export const simulate = (hex, eye) => format(seen(hex, eye));
// How far apart two colors look. About 0.02 is the least a person notices side by side.
export function distance(a, b, eye = "normal") {
  const [x, y] = [lab(seen(a, eye)), lab(seen(b, eye))];
  return Math.hypot(...x.map((v, i) => v - y[i]));
}
export const EYES = ["normal", ...Object.keys(SEE)];
