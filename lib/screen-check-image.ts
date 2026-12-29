// lib/screen-check-image.ts - Draws the screen test report as a PNG in the
// browser. Nothing is uploaded; the image is made on the visitor's device.

import {
  CHECK_STEPS,
  getVerdict,
  spotPlace,
  stepName,
  type CheckResult,
  type ReportDetails,
  type Spot,
} from './screen-check';

const WIDTH = 1200;
const PAD = 72;
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  return [...lines, line];
}

export function drawReport(
  result: CheckResult,
  spots: Spot[],
  details: ReportDetails,
  date: string
): Promise<Blob | null> {
  const { info } = result;
  const inner = WIDTH - PAD * 2;
  // Tall phone screens get a narrower map so the image stays a sensible length.
  const mapHeight = Math.min(620, (inner * info.height) / info.width);
  const mapWidth = (mapHeight * info.width) / info.height;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return Promise.resolve(null);

  // First pass only measures, so the image is exactly as tall as its content.
  const paint = (draw: boolean): number => {
    let y = PAD;
    const text = (value: string, size: number, color: string, weight = 400, x = PAD, maxWidth = inner) => {
      ctx.font = `${weight} ${size}px ${FONT}`;
      for (const line of wrap(ctx, value, maxWidth)) {
        y += size * 1.35;
        if (draw) {
          ctx.fillStyle = color;
          ctx.fillText(line, x, y - size * 0.35);
        }
      }
    };

    const verdict = getVerdict(result, spots);
    text('Screen test report', 52, '#0f172a', 700);
    text(date, 28, '#475569');
    if (details.model) text(`Screen: ${details.model}`, 28, '#0f172a', 600);
    if (details.serial) text(`Serial number: ${details.serial}`, 28, '#0f172a', 600);
    text(`${info.width} x ${info.height} pixels${info.hz ? `, about ${info.hz} Hz in the browser` : ''}`, 28, '#475569');
    y += 28;
    text(verdict.title, 38, verdict.tone === 'warn' ? '#b45309' : '#047857', 700);
    y += 24;

    if (draw) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(PAD, y, mapWidth, mapHeight);
      for (const spot of spots) {
        const cx = PAD + spot.x * mapWidth;
        const cy = y + spot.y * mapHeight;
        ctx.beginPath();
        ctx.arc(cx, cy, 20, 0, Math.PI * 2);
        ctx.fillStyle = spot.kind === 'dot' ? '#fbbf24' : '#67e8f9';
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.font = `700 22px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText(String(spot.number), cx, cy + 8);
        ctx.textAlign = 'left';
      }
    }
    y += mapHeight + 16;

    for (const spot of spots) {
      text(
        `${spot.number}. ${spot.label}: ${spotPlace(spot, result)}. Seen on ${spot.seenOn.map(stepName).join(', ')}.`,
        26,
        '#0f172a'
      );
    }
    y += 28;
    text('Checks', 32, '#0f172a', 700);
    for (const step of CHECK_STEPS) {
      const status = result.statuses[step.id];
      const label = status === 'ok' ? 'Looks fine' : status === 'problem' ? step.problem : 'Not checked';
      const start = y;
      text(step.name, 26, '#0f172a', 600, PAD, 380);
      y = start;
      text(label, 26, status === 'problem' ? '#b45309' : '#475569', 400, PAD + 400, inner - 400);
    }
    y += 32;
    text('Checked by eye with the test screens on testascreen.com. Positions are approximate.', 22, '#64748b');
    return y + PAD;
  };

  canvas.width = WIDTH;
  canvas.height = Math.ceil(paint(false));
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  paint(true);
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}
