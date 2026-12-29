// components/hardware/screen-check/stage.tsx - The full-screen part of the
// screen test report: one pattern at a time, tap to mark a spot.

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { CHECK_STEPS, type Mark, type PatternId, type StepStatus } from '@/lib/screen-check';
import Pattern from './pattern';

interface StageProps {
  index: number;
  marks: Mark[];
  onMark: (mark: Omit<Mark, 'id'>) => void;
  onUndo: (step: PatternId) => void;
  onAnswer: (step: PatternId, status: StepStatus) => void;
  onIndex: (index: number) => void;
  onExit: () => void;
}

const barButton =
  'min-h-11 rounded-lg border border-slate-500 bg-slate-800 px-4 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-40 focus-ring';

export default function Stage({ index, marks, onMark, onUndo, onAnswer, onIndex, onExit }: StageProps) {
  const step = CHECK_STEPS[index];
  const areaRef = useRef<HTMLDivElement>(null);
  const [barOnTop, setBarOnTop] = useState(false);
  const own = marks.filter((m) => m.step === step.id);

  // Marks count as a problem, so with marks there's only one way on.
  const confirm = useCallback(
    () => onAnswer(step.id, own.length ? 'problem' : 'ok'),
    [onAnswer, own.length, step.id]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') confirm();
      else if (e.key === 'ArrowLeft' && index > 0) onIndex(index - 1);
      else if (e.key === 'p' || e.key === 'P') onAnswer(step.id, 'problem');
      else if (e.key === 'm' || e.key === 'M') setBarOnTop((v) => !v);
      else if (e.key === 'Escape') onExit();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [confirm, index, onAnswer, onExit, onIndex, step.id]);

  return (
    <>
      <div
        ref={areaRef}
        className={`absolute inset-0 touch-manipulation select-none ${step.marks ? 'cursor-crosshair' : ''}`}
        onClick={(e) => {
          if (!step.marks || !areaRef.current) return;
          const box = areaRef.current.getBoundingClientRect();
          onMark({
            step: step.id,
            kind: step.marks,
            x: (e.clientX - box.left) / box.width,
            y: (e.clientY - box.top) / box.height,
          });
        }}
      >
        <Pattern step={step} />
        {own.map((mark) => (
          // Hollow ring, so the dot itself stays visible.
          <span
            key={mark.id}
            aria-hidden="true"
            className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_2px_#000,inset_0_0_0_2px_#000] ${
              mark.kind === 'dot' ? 'h-9 w-9' : 'h-24 w-24 border-dashed'
            }`}
            style={{ left: `${mark.x * 100}%`, top: `${mark.y * 100}%` }}
          />
        ))}
      </div>

      <div
        className={`absolute inset-x-3 mx-auto max-w-2xl rounded-xl border border-slate-600 bg-slate-950 p-3 shadow-2xl ${
          barOnTop ? 'top-3' : 'bottom-3'
        }`}
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <p className="mb-0 text-sm text-slate-200" aria-live="polite">
            <strong className="text-white">
              {index + 1}/{CHECK_STEPS.length} {step.name}.
            </strong>{' '}
            {step.hint}
            {own.length > 0 && <span className="ml-1 font-semibold text-amber-300">{own.length} marked</span>}
          </p>
          <button type="button" onClick={onExit} className="shrink-0 px-2 py-1 text-sm text-slate-300 underline focus-ring">
            Stop
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={confirm} className="btn btn-primary focus-ring min-h-11 grow basis-full text-sm sm:basis-0">
            {own.length ? 'Next' : 'Looks fine'}
          </button>
          {own.length > 0 ? (
            <button type="button" onClick={() => onUndo(step.id)} className={barButton}>
              Undo mark
            </button>
          ) : (
            <button type="button" onClick={() => onAnswer(step.id, 'problem')} className={barButton}>
              Problem
            </button>
          )}
          <button
            type="button"
            onClick={() => onIndex(index - 1)}
            disabled={index === 0}
            className={barButton}
            aria-label="Previous check"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => setBarOnTop((v) => !v)}
            className={barButton}
          >
            Move bar
          </button>
        </div>
      </div>
    </>
  );
}
