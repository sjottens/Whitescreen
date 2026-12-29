// components/hardware/screen-check/pattern.tsx - The full-screen picture of one step.
//
// Test colors are inline styles on purpose: the site's dark theme remaps
// classes like bg-white and text-black, and a test pattern must be exact.

'use client';

import { useEffect, useRef, useState } from 'react';
import type { CheckStep } from '@/lib/screen-check';

const RAMPS = ['#ffffff', '#ff0000', '#00ff00', '#0000ff'];
const SPEED = 960; // css pixels per second

/** One-pixel checkerboard, drawn at device pixels so scaling can't blur it. */
function Checkerboard() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      const tile = document.createElement('canvas');
      tile.width = 2;
      tile.height = 2;
      const t = tile.getContext('2d')!;
      t.fillStyle = '#ffffff';
      t.fillRect(0, 0, 2, 2);
      t.fillStyle = '#000000';
      t.fillRect(0, 0, 1, 1);
      t.fillRect(1, 1, 1, 1);
      ctx.fillStyle = ctx.createPattern(tile, 'repeat')!;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };
    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, []);

  return <canvas ref={ref} className="block h-2/5 w-full" />;
}

function Motion() {
  const boxRef = useRef<HTMLDivElement>(null);
  // Off until started for visitors who asked their system for less motion.
  const [running, setRunning] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    if (!running) return;
    let frame = 0;
    const move = (now: number) => {
      const x = ((now * SPEED) / 1000) % (window.innerWidth + 120);
      boxRef.current?.style.setProperty('--x', `${x - 120}px`);
      frame = requestAnimationFrame(move);
    };
    frame = requestAnimationFrame(move);
    return () => cancelAnimationFrame(frame);
  }, [running]);

  return (
    <div ref={boxRef} className="flex h-full flex-col">
      {[
        ['#808080', '#ffffff'],
        ['#000000', '#ffffff'],
        ['#ffffff', '#000000'],
      ].map(([lane, block]) => (
        <div key={lane} className="relative flex-1 overflow-hidden" style={{ backgroundColor: lane }}>
          <div
            className="absolute top-1/3 h-1/3 w-24 transform-[translateX(var(--x,40px))]"
            style={{ backgroundColor: block }}
          />
        </div>
      ))}
      {!running && (
        <button
          type="button"
          onClick={() => setRunning(true)}
          className="btn btn-primary focus-ring absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        >
          Start movement
        </button>
      )}
    </div>
  );
}

export default function Pattern({ step }: { step: CheckStep }) {
  if (step.id === 'gradient') {
    return (
      <div className="flex h-full flex-col">
        {RAMPS.map((color) => (
          <div key={color} className="flex-1" style={{ background: `linear-gradient(to right, #000000, ${color})` }} />
        ))}
      </div>
    );
  }
  if (step.id === 'sharpness') {
    return (
      <div className="h-full" style={{ backgroundColor: '#ffffff' }}>
        <Checkerboard />
        <div className="p-6">
          {[10, 12, 14, 18, 24].map((size) => (
            <p key={size} className="mb-2" style={{ color: '#000000', fontSize: size, lineHeight: 1.4 }}>
              {size}px: The quick brown fox jumps over the lazy dog
            </p>
          ))}
        </div>
      </div>
    );
  }
  if (step.id === 'motion') return <Motion />;
  return <div className="h-full" style={{ backgroundColor: step.color }} />;
}
