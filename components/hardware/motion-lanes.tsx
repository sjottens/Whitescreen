// components/hardware/motion-lanes.tsx - The same moving block at the full,
// half and quarter refresh rate, for /refresh-rate-test.

'use client';

import { useEffect, useRef, useState } from 'react';

const SPEED = 720; // css pixels per second
const BLOCK = 48;
const LANES = [
  { every: 1, label: 'Every frame' },
  { every: 2, label: 'Every 2nd frame' },
  { every: 4, label: 'Every 4th frame' },
];

export default function MotionLanes({ hz }: { hz: number | null }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const blocks = useRef<Array<HTMLDivElement | null>>([]);
  // Motion only starts on request: it is not needed for the measurement.
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    let count = 0;
    let frame = requestAnimationFrame(function move(now) {
      const span = (trackRef.current?.clientWidth ?? 0) + BLOCK;
      const x = ((now * SPEED) / 1000) % span;
      LANES.forEach(({ every }, i) => {
        if (count % every === 0) blocks.current[i]?.style.setProperty('transform', `translateX(${x - BLOCK}px)`);
      });
      count++;
      frame = requestAnimationFrame(move);
    });
    return () => cancelAnimationFrame(frame);
  }, [running]);

  return (
    <div className="mt-6 border-t border-slate-700 pt-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="mb-0 font-semibold text-slate-100">See the difference</p>
        <button type="button" onClick={() => setRunning((v) => !v)} className="btn btn-secondary btn-sm focus-ring min-h-11">
          {running ? 'Stop movement' : 'Start movement'}
        </button>
      </div>
      <div ref={trackRef} className="stack-y-2">
        {LANES.map(({ every, label }, i) => (
          <div key={every}>
            <p className="mb-1 text-sm text-slate-300">
              {label}
              {hz !== null && ` (about ${Math.round(hz / every)} per second)`}
            </p>
            <div className="relative h-14 overflow-hidden rounded-lg" style={{ backgroundColor: '#334155' }}>
              <div
                ref={(el) => {
                  blocks.current[i] = el;
                }}
                aria-hidden="true"
                className="absolute left-0 top-1 h-12 w-12 rounded"
                style={{ backgroundColor: '#ffffff', borderLeft: '8px solid #00DC82' }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
