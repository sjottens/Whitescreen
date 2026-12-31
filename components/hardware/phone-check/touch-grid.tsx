// components/hardware/phone-check/touch-grid.tsx - Squares that light up where
// a finger passes, to find dead zones in the touch layer.

'use client';

import { useEffect, useRef, useState } from 'react';
import type { TouchCoverage } from '@/lib/phone-check';

const CELL = 48; // css pixels, about the width of a fingertip

export default function TouchGrid({ onCoverage }: { onCoverage: (coverage: TouchCoverage) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [grid, setGrid] = useState({ cols: 0, rows: 0 });
  const [touched, setTouched] = useState<ReadonlySet<number>>(new Set());
  const size = useRef('');
  // Last point per finger, so a fast swipe doesn't skip squares.
  const last = useRef(new Map<number, { x: number; y: number }>());

  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const observer = new ResizeObserver(() => {
      const cols = Math.max(1, Math.round(box.clientWidth / CELL));
      const rows = Math.max(1, Math.round(box.clientHeight / CELL));
      if (size.current === `${cols}x${rows}`) return;
      size.current = `${cols}x${rows}`;
      setGrid({ cols, rows });
      setTouched(new Set()); // turned the phone: other squares, start again
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (grid.cols) onCoverage({ touched: touched.size, total: grid.cols * grid.rows });
  }, [touched, grid, onCoverage]);

  const track = (e: React.PointerEvent) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box || !grid.cols) return;
    const to = { x: e.clientX - box.left, y: e.clientY - box.top };
    const from = last.current.get(e.pointerId) ?? to;
    last.current.set(e.pointerId, to);

    const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / (CELL / 4)));
    const hit: number[] = [];
    for (let i = 0; i <= steps; i++) {
      const x = from.x + ((to.x - from.x) * i) / steps;
      const y = from.y + ((to.y - from.y) * i) / steps;
      const col = Math.min(grid.cols - 1, Math.max(0, Math.floor((x / box.width) * grid.cols)));
      const row = Math.min(grid.rows - 1, Math.max(0, Math.floor((y / box.height) * grid.rows)));
      hit.push(row * grid.cols + col);
    }
    setTouched((prev) => (hit.every((cell) => prev.has(cell)) ? prev : new Set([...prev, ...hit])));
  };
  const release = (e: React.PointerEvent) => last.current.delete(e.pointerId);

  return (
    <div
      ref={ref}
      data-testid="touch-grid"
      className="grid h-full touch-none"
      style={{
        backgroundColor: '#0f172a',
        gridTemplateColumns: `repeat(${grid.cols || 1}, 1fr)`,
        gridTemplateRows: `repeat(${grid.rows || 1}, 1fr)`,
      }}
      onPointerDown={track}
      onPointerMove={(e) => {
        // A mouse only counts while the button is down, like a finger.
        if (last.current.has(e.pointerId)) track(e);
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={release}
    >
      {Array.from({ length: grid.cols * grid.rows }, (_, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="pointer-events-none"
          style={{ backgroundColor: touched.has(i) ? '#00DC82' : 'transparent', border: '1px solid #475569' }}
        />
      ))}
    </div>
  );
}
