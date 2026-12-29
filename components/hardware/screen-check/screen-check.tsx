// components/hardware/screen-check/screen-check.tsx - Guided screen test that
// ends in a report. Start panel -> full-screen steps -> report.

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CHECK_STEPS,
  refreshRate,
  type CheckResult,
  type Mark,
  type PatternId,
  type ScreenInfo,
  type StepStatus,
} from '@/lib/screen-check';
import Report from './report';
import Stage from './stage';

type Phase = 'intro' | 'testing' | 'report';

interface Size {
  width: number;
  height: number;
}

const toPixels = (width: number, height: number): Size => {
  const dpr = window.devicePixelRatio || 1;
  return { width: Math.round(width * dpr), height: Math.round(height * dpr) };
};

function readInfo(hz: number | null, fullSize: Size | null): ScreenInfo {
  return {
    // Prefer the size measured in full screen: browser zoom throws off screen.width.
    ...(fullSize ?? toPixels(window.screen.width, window.screen.height)),
    hz,
    wideGamut: window.matchMedia('(color-gamut: p3)').matches,
    hdr: window.matchMedia('(dynamic-range: high)').matches,
  };
}

export default function ScreenCheck() {
  const [phase, setPhase] = useState<Phase>('intro');
  const [index, setIndex] = useState(0);
  const [marks, setMarks] = useState<Mark[]>([]);
  const [statuses, setStatuses] = useState<CheckResult['statuses']>({});
  const [info, setInfo] = useState<ScreenInfo | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const reportRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);
  const hzRef = useRef<number | null>(null);
  // Set while the test really covers the whole screen; only then can a
  // position be given in pixels.
  const fullSize = useRef<Size | null>(null);
  const [exact, setExact] = useState(false);
  // Without full screen (iPhone) the test area has other proportions than the screen.
  const [aspect, setAspect] = useState(16 / 9);
  // One step opened from the report goes straight back to it.
  const single = useRef(false);

  const finish = useCallback(() => {
    setInfo(readInfo(hzRef.current, fullSize.current));
    setExact(fullSize.current !== null);
    setPhase('report');
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    requestAnimationFrame(() => reportRef.current?.focus());
  }, []);

  const open = (startIndex: number, onlyThis: boolean) => {
    single.current = onlyThis;
    setIndex(startIndex);
    setPhase('testing');
    // The stage is always in the DOM, so this still counts as the visitor's
    // click. iPhone has no full screen for pages: the stage then fills the window.
    stageRef.current?.requestFullscreen?.().catch(() => {});
  };

  const measure = () => {
    const stage = stageRef.current;
    if (stage?.clientHeight) setAspect(stage.clientWidth / stage.clientHeight);
    if (document.fullscreenElement) fullSize.current = toPixels(window.innerWidth, window.innerHeight);
  };

  const answer = useCallback(
    (step: PatternId, status: StepStatus) => {
      measure();
      setStatuses((prev) => ({ ...prev, [step]: status }));
      if (single.current || index === CHECK_STEPS.length - 1) finish();
      else setIndex(index + 1);
    },
    [finish, index]
  );

  const addMark = useCallback((mark: Omit<Mark, 'id'>) => {
    measure();
    setMarks((prev) => [...prev, { ...mark, id: nextId.current++ }]);
    setStatuses((prev) => ({ ...prev, [mark.step]: 'problem' }));
  }, []);

  const undoMark = (step: PatternId) => {
    const own = marks.filter((m) => m.step === step);
    const last = own[own.length - 1];
    setMarks(marks.filter((m) => m !== last));
    if (own.length === 1) setStatuses((prev) => ({ ...prev, [step]: undefined }));
  };

  // Esc leaves native full screen without a key event, so listen for that too.
  useEffect(() => {
    if (phase !== 'testing') return;
    const onChange = () => {
      if (!document.fullscreenElement) finish();
    };
    document.addEventListener('fullscreenchange', onChange);
    // The html element scrolls on this site, so locking only the body isn't enough.
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    stageRef.current?.focus();
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      root.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [phase, finish]);

  // Measure the refresh rate in the background while the first colors are up.
  useEffect(() => {
    if (phase !== 'testing' || hzRef.current !== null) return;
    const stamps: number[] = [];
    let frame = requestAnimationFrame(function collect(now) {
      stamps.push(now);
      if (stamps.length <= 150) frame = requestAnimationFrame(collect);
      else hzRef.current = refreshRate(stamps);
    });
    return () => cancelAnimationFrame(frame);
  }, [phase]);

  const restart = () => {
    setMarks([]);
    setStatuses({});
    fullSize.current = null;
    setPhase('intro');
  };

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900/60 p-4 md:p-6">
      {phase === 'intro' && (
        <div>
          <ol className="mb-5 list-decimal stack-y-2 pl-5 text-slate-200">
            <li className="mb-0">Wipe the screen, so dust doesn&apos;t look like a dead pixel.</li>
            <li className="mb-0">Go through {CHECK_STEPS.length} full-screen checks. Tap the spot if you see a fault.</li>
            <li className="mb-0">Get a report with a map of the faults, ready for the seller.</li>
          </ol>
          <button type="button" onClick={() => open(0, false)} className="btn btn-primary focus-ring min-h-12 w-full text-lg sm:w-auto sm:px-8">
            Start the screen test
          </button>
          <p className="mb-0 mt-3 text-sm text-slate-400">
            Takes about 3 minutes. No sign-up, and nothing leaves your device. With a keyboard: → looks fine, P problem, M
            move the bar, Esc stop.
          </p>
        </div>
      )}

      {phase === 'report' && info && (
        <div ref={reportRef} tabIndex={-1} className="scroll-mt-24 focus:outline-hidden">
          <Report result={{ marks, statuses, info, aspect, exact }} onRecheck={(i) => open(i, true)} onRestart={restart} />
        </div>
      )}

      <div
        ref={stageRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Screen test"
        className={phase === 'testing' ? 'fixed inset-0 z-9999 bg-black focus:outline-hidden' : 'hidden'}
      >
        {phase === 'testing' && (
          <Stage
            key={index}
            index={index}
            marks={marks}
            onMark={addMark}
            onUndo={undoMark}
            onAnswer={answer}
            onIndex={setIndex}
            onExit={finish}
          />
        )}
      </div>
    </div>
  );
}
