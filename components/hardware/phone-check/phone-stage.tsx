// components/hardware/phone-check/phone-stage.tsx - The screen-filling part of
// the iPhone test: one step at a time, with a bar that can be hidden or moved.
//
// Test colors are inline styles on purpose: the dark theme remaps classes like
// bg-white, and a test color must be exact.

'use client';

import { useEffect, useState } from 'react';
import { PHONE_STEPS, type PhoneStatus, type PhoneStepId, type TouchCoverage } from '@/lib/phone-check';
import TouchGrid from './touch-grid';

interface PhoneStageProps {
  index: number;
  coverage: TouchCoverage | null;
  onCoverage: (coverage: TouchCoverage) => void;
  onAnswer: (step: PhoneStepId, status: PhoneStatus) => void;
  onExit: () => void;
}

const RAMPS = ['#ffffff', '#ff0000', '#00ff00', '#0000ff'];
const barButton =
  'min-h-12 rounded-lg border border-slate-500 bg-slate-800 px-4 text-sm font-semibold text-white hover:bg-slate-700 focus-ring';

export default function PhoneStage({ index, coverage, onCoverage, onAnswer, onExit }: PhoneStageProps) {
  const step = PHONE_STEPS[index];
  const isTouch = step.id === 'touch';
  const [barHidden, setBarHidden] = useState(false);
  const [barOnTop, setBarOnTop] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onExit();
      else if (e.key === 'Tab') setBarHidden(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onExit]);

  return (
    <>
      <div className="absolute inset-0 select-none" onClick={isTouch ? undefined : () => setBarHidden((v) => !v)}>
        {isTouch && <TouchGrid onCoverage={onCoverage} />}
        {step.id === 'gradient' && (
          <div className="flex h-full flex-col">
            {RAMPS.map((color) => (
              <div key={color} className="flex-1" style={{ background: `linear-gradient(to right, #000000, ${color})` }} />
            ))}
          </div>
        )}
        {step.color && <div className="h-full" style={{ backgroundColor: step.color }} />}
      </div>

      {!barHidden && (
        <div
          className={`absolute inset-x-3 mx-auto max-w-lg rounded-xl border border-slate-600 bg-slate-950 p-3 shadow-2xl ${
            barOnTop ? 'top-[calc(0.75rem+env(safe-area-inset-top))]' : 'bottom-[calc(0.75rem+env(safe-area-inset-bottom))]'
          }`}
        >
          <div className="mb-3 flex items-start justify-between gap-3">
            <p className="mb-0 text-sm text-slate-200" aria-live="polite">
              <strong className="text-white">
                {index + 1}/{PHONE_STEPS.length} {step.name}.
              </strong>{' '}
              {step.hint}
            </p>
            <button type="button" onClick={onExit} className="min-h-11 shrink-0 px-2 text-sm text-slate-300 underline focus-ring">
              Stop
            </button>
          </div>
          {isTouch && coverage && (
            <p className="mb-3 text-sm font-semibold text-amber-300">
              {coverage.touched} of {coverage.total} squares lit
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => onAnswer(step.id, 'ok')} className="btn btn-primary focus-ring min-h-12 grow text-sm">
              Looks fine
            </button>
            <button type="button" onClick={() => onAnswer(step.id, 'problem')} className={`${barButton} grow`}>
              I see a problem
            </button>
            {isTouch && (
              <button type="button" onClick={() => setBarOnTop((v) => !v)} className={`${barButton} basis-full`}>
                Move bar
              </button>
            )}
          </div>
          {!isTouch && <p className="mb-0 mt-2 text-xs text-slate-400">Tap the color to hide or show this bar.</p>}
        </div>
      )}
    </>
  );
}
