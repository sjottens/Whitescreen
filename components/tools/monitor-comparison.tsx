// components/tools/monitor-comparison.tsx - Compare two or three monitors by
// the specs the visitor fills in, with a drawing to scale and a shareable link.

'use client';

import { useEffect, useState } from 'react';
import {
  DEFAULT_MONITORS,
  LIMITS,
  PANELS,
  PRESETS,
  differences,
  fromQuery,
  isComplete,
  monitorFacts,
  monitorName,
  toQuery,
  type Monitor,
  type MonitorFacts,
  type Panel,
} from '@/lib/monitor-comparison';

const COLORS = ['#22d3ee', '#00DC82', '#fbbf24'];
const DASHES = [undefined, '1.2 0.6', '0.3 0.5'];
const field = 'min-h-11 w-full rounded-lg border border-slate-600 bg-slate-800 px-3 text-slate-100 focus-ring';
const cm = (inches: number) => (inches * 2.54).toFixed(1);

const ROWS: Array<{ label: string; value: (m: Monitor, f: MonitorFacts) => string }> = [
  { label: 'Diagonal', value: (m) => `${m.size}"` },
  { label: 'Resolution', value: (m) => `${m.width} x ${m.height}` },
  { label: 'Aspect ratio', value: (_, f) => f.ratio },
  { label: 'Pixel density', value: (_, f) => `${f.ppi.toFixed(0)} PPI` },
  { label: 'Width', value: (_, f) => `${cm(f.widthIn)} cm (${f.widthIn.toFixed(1)}")` },
  { label: 'Height', value: (_, f) => `${cm(f.heightIn)} cm (${f.heightIn.toFixed(1)}")` },
  { label: 'Surface', value: (_, f) => `${(f.areaIn * 6.4516).toFixed(0)} cm²` },
  { label: 'Total pixels', value: (_, f) => `${f.megapixels.toFixed(1)} million` },
  { label: 'Pixels blend from', value: (_, f) => `${(f.blendIn * 2.54).toFixed(0)} cm away` },
  { label: 'Refresh rate', value: (m) => (m.hz ? `${m.hz} Hz` : '-') },
  { label: 'Panel', value: (m) => m.panel || '-' },
  { label: 'Price', value: (m) => (m.price ? String(m.price) : '-') },
];

interface MonitorFieldsProps {
  monitor: Monitor;
  index: number;
  onChange: (patch: Partial<Monitor>) => void;
  onRemove?: () => void;
}

function MonitorFields({ monitor, index, onChange, onRemove }: MonitorFieldsProps) {
  const id = (name: string) => `monitor-${index}-${name}`;
  const preset = PRESETS.findIndex(
    (p) => p.size === monitor.size && p.width === monitor.width && p.height === monitor.height
  );
  const numberField = (key: 'size' | 'width' | 'height' | 'hz' | 'price', label: string, limit: { min: number; max: number }) => (
    <div>
      <label htmlFor={id(key)} className="mb-1 block text-sm text-slate-300">
        {label}
      </label>
      <input
        id={id(key)}
        type="number"
        inputMode="decimal"
        step="any"
        min={limit.min}
        max={limit.max}
        value={monitor[key] || ''}
        onChange={(e) => onChange({ [key]: Number(e.target.value) })}
        className={field}
      />
    </div>
  );

  return (
    <fieldset className="min-w-0 rounded-xl border border-slate-700 p-4">
      <legend className="px-2 font-semibold text-slate-100">
        <span aria-hidden="true" className="mr-2 inline-block h-3 w-3 rounded-sm" style={{ backgroundColor: COLORS[index] }} />
        Monitor {index + 1}
      </legend>
      <div className="stack-y-3">
        <div>
          <label htmlFor={id('preset')} className="mb-1 block text-sm text-slate-300">
            Common size
          </label>
          <select
            id={id('preset')}
            value={preset}
            onChange={(e) => {
              const chosen = PRESETS[Number(e.target.value)];
              if (chosen) onChange({ size: chosen.size, width: chosen.width, height: chosen.height });
            }}
            className={field}
          >
            <option value={-1}>Own size</option>
            {PRESETS.map((p, i) => (
              <option key={p.label} value={i}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
        {numberField('size', 'Diagonal in inches', LIMITS.size)}
        <div className="grid grid-cols-2 gap-3">
          {numberField('width', 'Pixels wide', LIMITS.pixels)}
          {numberField('height', 'Pixels high', LIMITS.pixels)}
        </div>
        <div className="grid grid-cols-2 gap-3">
          {numberField('hz', 'Refresh rate (Hz)', LIMITS.hz)}
          <div>
            <label htmlFor={id('panel')} className="mb-1 block text-sm text-slate-300">
              Panel type
            </label>
            <select
              id={id('panel')}
              value={monitor.panel}
              onChange={(e) => onChange({ panel: e.target.value as Panel })}
              className={field}
            >
              <option value="">Unknown</option>
              {PANELS.map((panel) => (
                <option key={panel}>{panel}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor={id('name')} className="mb-1 block text-sm text-slate-300">
              Name (optional)
            </label>
            <input
              id={id('name')}
              type="text"
              maxLength={40}
              value={monitor.name}
              onChange={(e) => onChange({ name: e.target.value })}
              className={field}
            />
          </div>
          {numberField('price', 'Price (optional)', LIMITS.price)}
        </div>
        {onRemove && (
          <button type="button" onClick={onRemove} className="min-h-11 text-sm text-slate-300 underline focus-ring">
            Remove monitor {index + 1}
          </button>
        )}
      </div>
    </fieldset>
  );
}

function ScaleDrawing({ facts, names }: { facts: MonitorFacts[]; names: string[] }) {
  const width = Math.max(...facts.map((f) => f.widthIn));
  const height = Math.max(...facts.map((f) => f.heightIn));
  const description = facts.map((f, i) => `${names[i]}: ${cm(f.widthIn)} by ${cm(f.heightIn)} cm`).join('; ');
  return (
    <figure className="mb-6">
      <svg viewBox={`-0.5 -0.5 ${width + 1} ${height + 1}`} role="img" aria-label={`Screens drawn to scale. ${description}`} className="block max-h-96 w-full">
        {facts.map((f, i) => (
          <rect
            key={i}
            x={(width - f.widthIn) / 2}
            y={height - f.heightIn}
            width={f.widthIn}
            height={f.heightIn}
            fill={COLORS[i]}
            fillOpacity={0.12}
            stroke={COLORS[i]}
            strokeWidth={0.25}
            strokeDasharray={DASHES[i]}
          />
        ))}
      </svg>
      <figcaption className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-300">
        {names.map((name, i) => (
          <span key={i} className="flex items-center gap-2 break-all">
            <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-sm" style={{ backgroundColor: COLORS[i] }} />
            {name}
          </span>
        ))}
        <span>Drawn to scale, bottom edges lined up.</span>
      </figcaption>
    </figure>
  );
}

export default function MonitorComparison() {
  const [monitors, setMonitors] = useState<Monitor[]>(DEFAULT_MONITORS);
  const [linkLabel, setLinkLabel] = useState('Copy link to this comparison');

  // The page is static, so a shared link can only be read in the browser.
  useEffect(() => {
    const shared = fromQuery(window.location.search);
    if (shared) setMonitors(shared);
  }, []);

  const update = (index: number, patch: Partial<Monitor>) => {
    setLinkLabel('Copy link to this comparison');
    setMonitors((prev) => prev.map((m, i) => (i === index ? { ...m, ...patch } : m)));
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}?${toQuery(monitors)}`);
      setLinkLabel('Link copied');
    } catch {
      setLinkLabel('Copying is blocked here');
    }
  };

  const complete = monitors.every(isComplete);
  const facts = complete ? monitors.map(monitorFacts) : [];
  const names = monitors.map(monitorName);

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900/60 p-4 md:p-6">
      <div className={`grid gap-4 md:grid-cols-2 ${monitors.length > 2 ? 'xl:grid-cols-3' : ''}`}>
        {monitors.map((monitor, i) => (
          <MonitorFields
            key={i}
            monitor={monitor}
            index={i}
            onChange={(patch) => update(i, patch)}
            onRemove={monitors.length > 2 ? () => setMonitors((prev) => prev.filter((_, j) => j !== i)) : undefined}
          />
        ))}
      </div>
      {monitors.length < 3 && (
        <button
          type="button"
          onClick={() =>
            setMonitors((prev) => [...prev, { name: '', size: 32, width: 3840, height: 2160, hz: 60, panel: 'IPS', price: 0 }])
          }
          className="btn btn-secondary focus-ring mt-4 min-h-11"
        >
          Add a third monitor
        </button>
      )}

      <section aria-label="Comparison" className="mt-6 border-t border-slate-700 pt-6">
        {!complete && (
          <p className="mb-0 text-amber-300">
            Fill in a diagonal from {LIMITS.size.min} to {LIMITS.size.max} inches and a resolution for every monitor.
          </p>
        )}
        {complete && (
          <>
            <ScaleDrawing facts={facts} names={names} />

            <div className="mb-6 overflow-x-auto" tabIndex={0} role="region" aria-label="Specifications side by side">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr>
                    <th scope="col" className="border-b border-slate-600 p-2 text-slate-300">
                      Spec
                    </th>
                    {names.map((name, i) => (
                      <th key={i} scope="col" className="min-w-28 border-b border-slate-600 p-2 text-slate-100">
                        {name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ROWS.map((row) => (
                    <tr key={row.label}>
                      <th scope="row" className="border-b border-slate-800 p-2 font-normal text-slate-300">
                        {row.label}
                      </th>
                      {monitors.map((m, i) => (
                        <td key={i} className="border-b border-slate-800 p-2 tabular-nums text-slate-100">
                          {row.value(m, facts[i])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {monitors.slice(1).map((m, i) => (
              <div key={i} className="mb-5">
                <h2 className="mb-2 text-lg md:text-xl">
                  {names[i + 1]} next to {names[0]}
                </h2>
                <ul className="mb-0 list-disc pl-5 text-slate-300">
                  {differences(monitors[0], m, names[0], names[i + 1]).map((line) => (
                    <li key={line} className="mb-1">
                      {line}
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <button type="button" onClick={copyLink} className="btn btn-primary focus-ring min-h-12">
              <span aria-live="polite">{linkLabel}</span>
            </button>
          </>
        )}
      </section>
    </div>
  );
}
