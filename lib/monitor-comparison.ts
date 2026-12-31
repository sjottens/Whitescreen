// lib/monitor-comparison.ts - Sizes and ratios for /tools/monitor-comparison.
// Everything is calculated from what the visitor enters: no product database.

export const PANELS = ['IPS', 'VA', 'TN', 'OLED'] as const;
export type Panel = (typeof PANELS)[number] | '';

export interface Monitor {
  name: string;
  /** Diagonal in inches. */
  size: number;
  width: number;
  height: number;
  hz: number;
  panel: Panel;
  /** In whatever currency the visitor thinks in; 0 when left empty. */
  price: number;
}

export interface MonitorFacts {
  ppi: number;
  ratio: string;
  widthIn: number;
  heightIn: number;
  areaIn: number;
  megapixels: number;
  /** Distance in inches beyond which separate pixels blend together (20/20 vision). */
  blendIn: number;
}

export const LIMITS = {
  size: { min: 5, max: 120 },
  pixels: { min: 320, max: 16384 },
  hz: { min: 24, max: 1000 },
  price: { min: 0, max: 100000 },
};

export const PRESETS: Array<{ label: string; size: number; width: number; height: number }> = [
  { label: '24" 1080p', size: 24, width: 1920, height: 1080 },
  { label: '27" 1080p', size: 27, width: 1920, height: 1080 },
  { label: '27" 1440p', size: 27, width: 2560, height: 1440 },
  { label: '27" 4K', size: 27, width: 3840, height: 2160 },
  { label: '32" 1440p', size: 32, width: 2560, height: 1440 },
  { label: '32" 4K', size: 32, width: 3840, height: 2160 },
  { label: '34" ultrawide', size: 34, width: 3440, height: 1440 },
  { label: '49" super ultrawide', size: 49, width: 5120, height: 1440 },
];

export const DEFAULT_MONITORS: Monitor[] = [
  { name: '', size: 24, width: 1920, height: 1080, hz: 60, panel: 'IPS', price: 0 },
  { name: '', size: 27, width: 2560, height: 1440, hz: 144, panel: 'IPS', price: 0 },
];

const RATIOS: Array<[label: string, value: number]> = [
  ['5:4', 5 / 4],
  ['4:3', 4 / 3],
  ['3:2', 3 / 2],
  ['16:10', 16 / 10],
  ['16:9', 16 / 9],
  // Sold as 21:9, really between 2.33 and 2.4.
  ['21:9', 2.37],
  ['32:9', 32 / 9],
];

function ratioLabel(width: number, height: number): string {
  const value = width / height;
  const match = RATIOS.find(([, ratio]) => Math.abs(ratio - value) / ratio < 0.02);
  return match ? match[0] : `${value.toFixed(2)}:1`;
}

const between = (n: number, { min, max }: { min: number; max: number }) => n >= min && n <= max;

export function isComplete(m: Monitor): boolean {
  return between(m.size, LIMITS.size) && between(m.width, LIMITS.pixels) && between(m.height, LIMITS.pixels);
}

export function monitorFacts(m: Monitor): MonitorFacts {
  const diagonal = Math.hypot(m.width, m.height);
  const ppi = diagonal / m.size;
  const widthIn = m.width / ppi;
  const heightIn = m.height / ppi;
  return {
    ppi,
    ratio: ratioLabel(m.width, m.height),
    widthIn,
    heightIn,
    areaIn: widthIn * heightIn,
    megapixels: (m.width * m.height) / 1e6,
    blendIn: 3438 / ppi,
  };
}

export const monitorName = (m: Monitor, index: number) => m.name.trim() || `Monitor ${index + 1}`;

const change = (from: number, to: number) => Math.round((to / from - 1) * 100);

/** The differences that matter in daily use, in plain sentences. */
export function differences(a: Monitor, b: Monitor, nameA: string, nameB: string): string[] {
  const fa = monitorFacts(a);
  const fb = monitorFacts(b);
  const lines: string[] = [];

  const sharp = change(fa.ppi, fb.ppi);
  if (Math.abs(sharp) < 3) lines.push(`Text looks about equally sharp on both: the pixel density is nearly the same.`);
  else lines.push(`${nameB} has ${Math.abs(sharp)}% ${sharp > 0 ? 'more' : 'fewer'} pixels per inch than ${nameA}, so text looks ${sharp > 0 ? 'sharper' : 'coarser'} at the same distance.`);

  const area = change(fa.areaIn, fb.areaIn);
  if (Math.abs(area) >= 3) lines.push(`The picture of ${nameB} is ${Math.abs(area)}% ${area > 0 ? 'larger' : 'smaller'} in surface, and ${Math.abs((fb.widthIn - fa.widthIn) * 2.54).toFixed(0)} cm ${fb.widthIn >= fa.widthIn ? 'wider' : 'narrower'}.`);

  const pixels = change(fa.megapixels, fb.megapixels);
  if (Math.abs(pixels) >= 3) lines.push(`${nameB} has ${Math.abs(pixels)}% ${pixels > 0 ? 'more' : 'fewer'} pixels in total. That means ${pixels > 0 ? 'more' : 'less'} room for windows at 100% scaling, and ${pixels > 0 ? 'more' : 'less'} work for the graphics card in games.`);

  if (a.hz && b.hz && a.hz !== b.hz) {
    const [fast, slow] = b.hz > a.hz ? [b, a] : [a, b];
    lines.push(`At ${fast.hz} Hz a new picture appears every ${(1000 / fast.hz).toFixed(1)} ms, against ${(1000 / slow.hz).toFixed(1)} ms at ${slow.hz} Hz.`);
  }
  return lines;
}

/** "27,2560,1440,144,IPS,350,Desk" - one `m` parameter per monitor. */
export function toQuery(monitors: Monitor[]): string {
  const params = new URLSearchParams();
  monitors.forEach((m) =>
    params.append('m', [m.size, m.width, m.height, m.hz, m.panel, m.price || '', m.name.trim().replace(/,/g, ' ')].join(','))
  );
  return params.toString();
}

/** Links can be edited by anyone, so anything out of range is dropped. */
export function fromQuery(search: string): Monitor[] | null {
  const monitors = new URLSearchParams(search)
    .getAll('m')
    .slice(0, 3)
    .map((value): Monitor => {
      const [size, width, height, hz, panel, price, name = ''] = value.split(',');
      const number = (raw: string | undefined, limit: { min: number; max: number }) =>
        between(Number(raw), limit) ? Number(raw) : 0;
      return {
        name: name.slice(0, 40),
        size: number(size, LIMITS.size),
        width: Math.round(number(width, LIMITS.pixels)),
        height: Math.round(number(height, LIMITS.pixels)),
        hz: number(hz, LIMITS.hz),
        panel: PANELS.find((p) => p === panel) ?? '',
        price: number(price, LIMITS.price),
      };
    })
    .filter(isComplete);
  return monitors.length >= 2 ? monitors : null;
}
