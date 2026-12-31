// components/hardware/phone-check/phone-check.tsx - Guided iPhone screen test.
// Start panel -> steps that fill the screen -> summary.

'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { PHONE_STEPS, type PhoneResult as Result, type PhoneStatus, type PhoneStepId, type TouchCoverage } from '@/lib/phone-check';
import PhoneResult from './phone-result';
import PhoneStage from './phone-stage';

type Phase = 'intro' | 'testing' | 'result';

export default function PhoneCheck() {
  const [phase, setPhase] = useState<Phase>('intro');
  const [index, setIndex] = useState(0);
  const [statuses, setStatuses] = useState<Result['statuses']>({});
  const [touch, setTouch] = useState<TouchCoverage | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  // One step opened from the summary goes straight back to it.
  const single = useRef(false);

  const finish = useCallback(() => {
    setPhase('result');
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    requestAnimationFrame(() => resultRef.current?.focus());
  }, []);

  const open = (startIndex: number, onlyThis: boolean) => {
    single.current = onlyThis;
    setIndex(startIndex);
    setPhase('testing');
    // iPhone browsers may not offer full screen to web pages. The stage is a
    // fixed layer over the whole window, so the test works either way.
    stageRef.current?.requestFullscreen?.().catch(() => {});
  };

  const answer = useCallback(
    (step: PhoneStepId, status: PhoneStatus) => {
      setStatuses((prev) => ({ ...prev, [step]: status }));
      if (single.current || index === PHONE_STEPS.length - 1) finish();
      else setIndex(index + 1);
    },
    [finish, index]
  );

  useEffect(() => {
    if (phase !== 'testing') return;
    // Esc leaves native full screen without a key event, so listen for that too.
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

  const restart = () => {
    setStatuses({});
    setTouch(null);
    setPhase('intro');
  };

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900/60 p-4 md:p-6">
      {phase === 'intro' && (
        <div>
          <p className="mb-4 rounded-lg border border-cyan-700 bg-cyan-950/40 p-3 text-sm text-slate-200 pointer-coarse:hidden">
            On a computer now? Open <strong className="text-white">testascreen.com/iphone-screen-test</strong> on the iPhone
            you want to check. Here you would test your computer screen.
          </p>
          <ol className="mb-5 list-decimal stack-y-2 pl-5 text-slate-200">
            <li className="mb-0">Wipe the glass and set the brightness to maximum.</li>
            <li className="mb-0">Look at 6 colors and a gradient, and say if something looks off.</li>
            <li className="mb-0">Drag your finger over the squares to find spots that don&apos;t respond.</li>
          </ol>
          <button type="button" onClick={() => open(0, false)} className="btn btn-primary focus-ring min-h-12 w-full text-lg sm:w-auto sm:px-8">
            Start the iPhone test
          </button>
          <p className="mb-0 mt-3 text-sm text-slate-400">
            Takes about 2 minutes. Nothing to install, and nothing you tap leaves your phone.
          </p>
        </div>
      )}

      {phase === 'result' && (
        <div ref={resultRef} tabIndex={-1} className="scroll-mt-24 focus:outline-hidden">
          <PhoneResult result={{ statuses, touch }} onRecheck={(i) => open(i, true)} onRestart={restart} />
        </div>
      )}

      <div
        ref={stageRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="iPhone screen test"
        className={phase === 'testing' ? 'fixed inset-x-0 top-0 z-9999 h-dvh bg-black focus:outline-hidden' : 'hidden'}
      >
        {phase === 'testing' && (
          <PhoneStage key={index} index={index} coverage={touch} onCoverage={setTouch} onAnswer={answer} onExit={finish} />
        )}
      </div>
    </div>
  );
}
