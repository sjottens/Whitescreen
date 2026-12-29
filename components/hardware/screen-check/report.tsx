// components/hardware/screen-check/report.tsx - Result of the screen test:
// verdict, map of the marked spots, checklist, and the download/copy actions.

'use client';

import { useId, useState } from 'react';
import Link from 'next/link';
import {
  CHECK_STEPS,
  getVerdict,
  groupSpots,
  reportText,
  spotPlace,
  stepName,
  type CheckResult,
} from '@/lib/screen-check';
import { drawReport } from '@/lib/screen-check-image';
import { formatPageDate } from '@/lib/page-dates';

const TONES = {
  good: 'border-[#00DC82]/50 bg-[#00DC82]/10',
  warn: 'border-amber-400/60 bg-amber-400/10',
  neutral: 'border-slate-600 bg-slate-800/60',
};

const inputClass =
  'w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 text-slate-100 placeholder:text-slate-500 focus:outline-hidden focus:ring-2 focus:ring-[#00DC82]';

function today(): string {
  const d = new Date();
  return formatPageDate(`${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`);
}

interface ReportProps {
  result: CheckResult;
  /** Open one step again. */
  onRecheck: (index: number) => void;
  onRestart: () => void;
}

export default function Report({ result, onRecheck, onRestart }: ReportProps) {
  const id = useId();
  const [model, setModel] = useState('');
  const [serial, setSerial] = useState('');
  const [message, setMessage] = useState('');
  const { info } = result;
  const spots = groupSpots(result.marks, info.width / info.height);
  const verdict = getVerdict(result, spots);
  const details = { model: model.trim(), serial: serial.trim() };
  const hasStuck = spots.some((s) => s.label.startsWith('Stuck'));

  const download = async () => {
    const blob = await drawReport(result, spots, details, today());
    if (!blob) {
      setMessage("Your browser couldn't make the image. Use Copy as text instead.");
      return;
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'screen-test-report.png';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    setMessage('Report saved as an image.');
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(reportText(result, spots, details, today()));
      setMessage('Copied. Paste it into your message to the seller.');
    } catch {
      setMessage("Your browser blocked copying. Download the image instead.");
    }
  };

  return (
    <div>
      <div role="status" className={`rounded-lg border p-4 ${TONES[verdict.tone]}`}>
        <p className="mb-1 text-xl font-bold text-white">{verdict.title}</p>
        <p className="mb-0 text-slate-200">{verdict.text}</p>
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <div>
          <h2 className="mb-3 text-lg font-semibold md:text-lg">Where you marked it</h2>
          <div
            role="img"
            aria-label={`Map of your screen with ${spots.length} marked ${spots.length === 1 ? 'spot' : 'spots'}`}
            className="relative mx-auto max-h-96 max-w-full rounded-md border-4 border-slate-600 bg-slate-950"
            style={{ aspectRatio: `${info.width} / ${info.height}` }}
          >
            {spots.map((spot) => (
              <span
                key={spot.number}
                className={`absolute flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-xs font-bold text-slate-950 ${
                  spot.kind === 'dot' ? 'bg-amber-400' : 'bg-cyan-300'
                }`}
                style={{ left: `${spot.x * 100}%`, top: `${spot.y * 100}%` }}
              >
                {spot.number}
              </span>
            ))}
            {spots.length === 0 && (
              <span className="absolute inset-0 flex items-center justify-center text-sm text-slate-400">
                Nothing marked
              </span>
            )}
          </div>
          <ol className="mt-3 list-none stack-y-2 pl-0 text-sm text-slate-300">
            {spots.map((spot) => (
              <li key={spot.number} className="mb-0">
                <strong className="text-slate-100">
                  {spot.number}. {spot.label}
                </strong>
                <br />
                {spotPlace(spot, result)}. Seen on {spot.seenOn.map(stepName).join(', ')}.
              </li>
            ))}
          </ol>
          {hasStuck && (
            <p className="mt-3 text-sm text-slate-300">
              A stuck pixel sometimes comes back. Try the{' '}
              <Link href="/dead-pixel-fixer" className="text-cyan-300 underline">
                pixel fixer
              </Link>
              , then check again.
            </p>
          )}
        </div>

        <div>
          <h2 className="mb-3 text-lg font-semibold md:text-lg">All checks</h2>
          <ul className="list-none pl-0 text-sm">
            {CHECK_STEPS.map((step, i) => {
              const status = result.statuses[step.id];
              return (
                <li key={step.id} className="mb-0 flex items-center justify-between gap-3 border-b border-slate-800 py-1.5">
                  <span className="text-slate-100">{step.name}</span>
                  <span className="flex items-center gap-3">
                    <span
                      className={
                        status === 'ok' ? 'text-[#00DC82]' : status === 'problem' ? 'font-semibold text-amber-300' : 'text-slate-400'
                      }
                    >
                      {status === 'ok' ? 'Fine' : status === 'problem' ? 'Problem' : 'Not checked'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRecheck(i)}
                      className="py-1 text-cyan-300 underline focus-ring"
                      aria-label={`${status ? 'Check again' : 'Check'}: ${step.name}`}
                    >
                      {status ? 'Again' : 'Check'}
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-sm text-slate-300">
            {info.width} x {info.height} pixels
            {info.hz ? `, about ${info.hz} Hz in this browser` : ''}
            {info.wideGamut ? ', wide color' : ''}
            {info.hdr ? ', HDR available' : ''}
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-lg border border-slate-700 bg-slate-950/40 p-4">
        <h2 className="mb-1 text-lg font-semibold md:text-lg">Save it for your return or warranty claim</h2>
        <p className="mb-4 text-sm text-slate-300">
          Add the details below if you like. They only go into your report and never leave this device.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-model`} className="mb-1 block text-sm font-medium text-slate-100">
              Brand and model
            </label>
            <input id={`${id}-model`} value={model} onChange={(e) => setModel(e.target.value)} maxLength={80} className={inputClass} />
          </div>
          <div>
            <label htmlFor={`${id}-serial`} className="mb-1 block text-sm font-medium text-slate-100">
              Serial number
            </label>
            <input id={`${id}-serial`} value={serial} onChange={(e) => setSerial(e.target.value)} maxLength={60} className={inputClass} />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="button" onClick={download} className="btn btn-primary focus-ring min-h-11">
            Download report
          </button>
          <button type="button" onClick={copy} className="btn btn-secondary focus-ring min-h-11">
            Copy as text
          </button>
          <button type="button" onClick={onRestart} className="btn focus-ring min-h-11 text-slate-300 underline">
            Start over
          </button>
        </div>
        <p role="status" className="mb-0 mt-3 min-h-6 text-sm text-slate-200">
          {message}
        </p>
      </div>
    </div>
  );
}
