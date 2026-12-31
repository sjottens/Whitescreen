// lib/refresh-rate.ts - Turns requestAnimationFrame timestamps into a refresh
// rate for /refresh-rate-test. No DOM access in here.

import { COMMON_HZ } from './screen-check';

export interface FrameReading {
  /** Average rate over the sample, not rounded to a common one. */
  hz: number;
  /** The common refresh rate this fits, or null when it fits none. */
  common: number | null;
  /** False when so many frames came late that the number can't be trusted. */
  steady: boolean;
}

const MIN_FRAMES = 30;

export function readFrames(timestamps: number[]): FrameReading | null {
  const gaps = timestamps.slice(1).map((t, i) => t - timestamps[i]).filter((gap) => gap > 0);
  if (gaps.length < MIN_FRAMES) return null;

  const sorted = [...gaps].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  // Some browsers round timestamps to whole milliseconds, so at 240 Hz the
  // median gap reads 4 ms (250 Hz). Averaging the normal gaps evens that out;
  // late frames are left out so one hiccup doesn't pull the rate down.
  const normal = gaps.filter((gap) => gap > median * 0.5 && gap < median * 1.6);
  const hz = 1000 / (normal.reduce((sum, gap) => sum + gap, 0) / normal.length);

  const nearest = COMMON_HZ.reduce((best, rate) => (Math.abs(rate - hz) < Math.abs(best - hz) ? rate : best));
  return {
    hz,
    common: Math.abs(nearest - hz) / hz < 0.02 ? nearest : null,
    steady: normal.length / gaps.length > 0.9,
  };
}

/** What a reading means next to the rate the visitor expects. */
export function compareToExpected(reading: FrameReading, expected: number): { ok: boolean; text: string } {
  const measured = Math.round(reading.common ?? reading.hz);
  if (reading.hz >= expected * 0.97) {
    return { ok: true, text: `Your browser reaches ${measured} Hz, so ${expected} Hz is switched on.` };
  }
  return {
    ok: false,
    text: `Your browser reaches ${measured} Hz, not ${expected} Hz. Check the display settings first, then the cable. The steps are below.`,
  };
}
