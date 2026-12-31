// components/hardware/refresh-rate-test.tsx - Measures how often the browser
// draws a new picture, live, and compares it with the rate you expect.

'use client';

import { useEffect, useState } from 'react';
import { compareToExpected, readFrames, type FrameReading } from '@/lib/refresh-rate';
import MotionLanes from './motion-lanes';

const WARM_UP_MS = 700; // the first frames after loading are often late
const WINDOW_MS = 2000;
const UPDATE_MS = 500;
const EXPECTED = [60, 75, 100, 120, 144, 165, 180, 240, 360, 480];

export default function RefreshRateTest() {
  const [reading, setReading] = useState<FrameReading | null>(null);
  const [expected, setExpected] = useState(0);

  useEffect(() => {
    let stamps: number[] = [];
    let startedAt = 0;
    let shownAt = 0;
    let frame = requestAnimationFrame(function collect(now) {
      if (!startedAt) startedAt = now;
      if (now - startedAt > WARM_UP_MS) {
        stamps.push(now);
        while (now - stamps[0] > WINDOW_MS) stamps.shift();
        if (now - shownAt > UPDATE_MS) {
          shownAt = now;
          setReading(readFrames(stamps));
        }
      }
      frame = requestAnimationFrame(collect);
    });
    // Browsers stop drawing hidden tabs, so start over when the tab comes back.
    const onVisibility = () => {
      stamps = [];
      startedAt = 0;
      setReading(null);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const verdict = reading?.steady && expected ? compareToExpected(reading, expected) : null;

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900/60 p-4 md:p-6">
      <div className="grid gap-6 md:grid-cols-2 md:items-center">
        <div className="min-h-36">
          <p className="mb-1 text-sm text-slate-300">Measured refresh rate</p>
          <p className="mb-1 text-6xl font-bold tabular-nums text-[#00DC82]" data-testid="hz">
            {reading ? Math.round(reading.common ?? reading.hz) : '…'} <span className="text-3xl">Hz</span>
          </p>
          <p className="mb-0 text-sm tabular-nums text-slate-300">
            {!reading && 'Measuring. Keep this tab in view.'}
            {reading?.steady && `${reading.hz.toFixed(1)} pictures per second, a new one every ${(1000 / reading.hz).toFixed(1)} ms.`}
            {reading && !reading.steady && (
              <span className="text-amber-300">Not steady yet. Close busy tabs and programs, then wait a few seconds.</span>
            )}
          </p>
        </div>
        <div>
          <label htmlFor="expected-hz" className="mb-2 block text-sm text-slate-300">
            What should your monitor run at?
          </label>
          <select
            id="expected-hz"
            value={expected}
            onChange={(e) => setExpected(Number(e.target.value))}
            className="min-h-12 w-full rounded-lg border border-slate-600 bg-slate-800 px-3 text-slate-100 focus-ring"
          >
            <option value={0}>Choose a rate</option>
            {EXPECTED.map((rate) => (
              <option key={rate} value={rate}>
                {rate} Hz
              </option>
            ))}
          </select>
          <p className={`mb-0 mt-3 min-h-12 text-sm ${verdict?.ok ? 'text-emerald-300' : 'text-amber-300'}`} aria-live="polite">
            {verdict?.text}
          </p>
        </div>
      </div>
      <MotionLanes hz={reading?.hz ?? null} />
    </div>
  );
}
