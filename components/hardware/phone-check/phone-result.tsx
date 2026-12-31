// components/hardware/phone-check/phone-result.tsx - Summary after the iPhone test.

'use client';

import { useState } from 'react';
import { PHONE_STEPS, phoneReport, phoneVerdict, type PhoneResult as Result } from '@/lib/phone-check';

const TONES = {
  good: 'border-emerald-600 bg-emerald-950/40',
  warn: 'border-amber-600 bg-amber-950/40',
  neutral: 'border-slate-600 bg-slate-800/40',
};
const LABELS = { ok: 'Fine', problem: 'Problem' };

interface PhoneResultProps {
  result: Result;
  onRecheck: (index: number) => void;
  onRestart: () => void;
}

export default function PhoneResult({ result, onRecheck, onRestart }: PhoneResultProps) {
  const [copyLabel, setCopyLabel] = useState('Copy as text');
  const verdict = phoneVerdict(result);

  const copy = async () => {
    const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    try {
      await navigator.clipboard.writeText(phoneReport(result, date));
      setCopyLabel('Copied');
    } catch {
      setCopyLabel('Copying is blocked here');
    }
  };

  return (
    <div>
      <div className={`mb-5 rounded-xl border p-4 ${TONES[verdict.tone]}`}>
        <h2 className="mb-1 text-xl md:text-2xl">{verdict.title}</h2>
        <p className="mb-0 text-slate-200">{verdict.text}</p>
      </div>

      <ul className="mb-5 list-none stack-y-2 pl-0">
        {PHONE_STEPS.map((step, i) => {
          const status = result.statuses[step.id];
          return (
            <li key={step.id} className="mb-0 rounded-lg border border-slate-700 p-3">
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold text-slate-100">
                  {step.name}:{' '}
                  <span className={status === 'problem' ? 'text-amber-300' : status ? 'text-emerald-300' : 'text-slate-400'}>
                    {status ? LABELS[status] : 'Not checked'}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => onRecheck(i)}
                  className="min-h-11 px-2 text-sm text-cyan-300 underline focus-ring"
                  aria-label={`${status ? 'Check again' : 'Check now'}: ${step.name}`}
                >
                  {status ? 'Check again' : 'Check now'}
                </button>
              </div>
              {step.id === 'touch' && status && result.touch && (
                <p className="mb-0 text-sm text-slate-300">
                  {result.touch.touched} of {result.touch.total} squares responded.
                </p>
              )}
              {status === 'problem' && <p className="mb-0 mt-1 text-sm text-slate-300">{step.meaning}</p>}
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={copy} className="btn btn-primary focus-ring min-h-12">
          <span aria-live="polite">{copyLabel}</span>
        </button>
        <button type="button" onClick={onRestart} className="btn btn-secondary focus-ring min-h-12">
          Start over
        </button>
      </div>
    </div>
  );
}
