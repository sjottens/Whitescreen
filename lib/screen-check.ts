// lib/screen-check.ts - Steps, marks and result logic of the screen test report
// (/screen-test-report). No DOM access in here, so the rules are easy to follow.

export type MarkKind = 'dot' | 'patch';
export type StepStatus = 'ok' | 'problem';

export type PatternId =
  | 'black'
  | 'white'
  | 'red'
  | 'green'
  | 'blue'
  | 'gray'
  | 'dark-gray'
  | 'bleed'
  | 'gradient'
  | 'sharpness'
  | 'motion';

export interface CheckStep {
  id: PatternId;
  name: string;
  /** What to look for, shown in the control bar. */
  hint: string;
  /** Solid background; the drawn patterns leave this out. */
  color?: string;
  /** Tapping the screen marks a spot of this kind. Without it the step is only OK / problem. */
  marks?: MarkKind;
  /** How a problem in this step reads in the report. */
  problem: string;
}

export const CHECK_STEPS: CheckStep[] = [
  { id: 'black', name: 'Black', color: '#000000', marks: 'dot', hint: 'Tap any dot that lights up.', problem: 'Lit dots on black' },
  { id: 'white', name: 'White', color: '#FFFFFF', marks: 'dot', hint: 'Tap any dark or colored dot.', problem: 'Dark or colored dots on white' },
  { id: 'red', name: 'Red', color: '#FF0000', marks: 'dot', hint: 'Tap any dot that is not red.', problem: 'Off-color dots on red' },
  { id: 'green', name: 'Green', color: '#00FF00', marks: 'dot', hint: 'Tap any dot that is not green.', problem: 'Off-color dots on green' },
  { id: 'blue', name: 'Blue', color: '#0000FF', marks: 'dot', hint: 'Tap any dot that is not blue.', problem: 'Off-color dots on blue' },
  { id: 'gray', name: 'Gray evenness', color: '#808080', marks: 'patch', hint: 'Tap patches that look darker, lighter or tinted.', problem: 'Uneven patches on gray' },
  { id: 'dark-gray', name: 'Dark gray evenness', color: '#1A1A1A', marks: 'patch', hint: 'Dim the room. Tap cloudy patches or stripes.', problem: 'Clouding on dark gray' },
  { id: 'bleed', name: 'Backlight bleed', color: '#000000', marks: 'patch', hint: 'Dim the room. Tap light that stays put when you move your head.', problem: 'Light leaking on black' },
  { id: 'gradient', name: 'Gradients', hint: 'Each bar should fade smoothly, without clear steps.', problem: 'Visible steps in gradients' },
  { id: 'sharpness', name: 'Sharpness', hint: 'Text should be crisp and the fine pattern an even gray.', problem: 'Blurry text or uneven fine pattern' },
  { id: 'motion', name: 'Motion', hint: 'Follow the block with your eyes. Look for a long trail or a bright halo.', problem: 'Trails or halos behind moving objects' },
];

export interface Mark {
  id: number;
  step: PatternId;
  kind: MarkKind;
  /** Position as a fraction (0-1) of the test area. */
  x: number;
  y: number;
}

export interface ScreenInfo {
  /** Physical pixels, as far as the browser reports them. */
  width: number;
  height: number;
  hz: number | null;
  wideGamut: boolean;
  hdr: boolean;
}

export interface CheckResult {
  marks: Mark[];
  statuses: Partial<Record<PatternId, StepStatus>>;
  info: ScreenInfo;
  /** Width / height of the test area the marks were placed in. */
  aspect: number;
  /** The test area covered the whole screen, so positions can be given in pixels. */
  exact: boolean;
}

/** One physical spot. The same dot tapped on several colors ends up in one spot. */
export interface Spot {
  number: number;
  kind: MarkKind;
  x: number;
  y: number;
  seenOn: PatternId[];
  label: string;
}

// Tapping the same dot twice is never exact, so marks this close together
// (fraction of the screen) count as one spot.
const MERGE_DISTANCE: Record<MarkKind, number> = { dot: 0.025, patch: 0.08 };

const PATCH_LABELS: Partial<Record<PatternId, string>> = {
  bleed: 'Backlight bleed',
  'dark-gray': 'Clouding',
  gray: 'Uneven brightness or tint',
};

function spotLabel(kind: MarkKind, seenOn: PatternId[]): string {
  if (kind === 'patch') {
    const step = (['bleed', 'dark-gray', 'gray'] as const).find((id) => seenOn.includes(id));
    return (step && PATCH_LABELS[step]) || 'Uneven patch';
  }
  // Lit on black can't be dead: a dead pixel gives no light at all.
  if (seenOn.includes('black')) return seenOn.includes('white') ? 'Stuck pixel' : 'Stuck or hot pixel';
  if (seenOn.length >= 3) return 'Likely dead pixel';
  if (seenOn.includes('white')) return 'Dead pixel, subpixel or dust';
  return 'Possible subpixel fault';
}

export function groupSpots(marks: Mark[], aspect: number): Spot[] {
  const groups: Array<{ kind: MarkKind; x: number; y: number; seenOn: PatternId[] }> = [];
  for (const mark of marks) {
    const distance = (g: { x: number; y: number }) => Math.hypot((g.x - mark.x) * aspect, g.y - mark.y);
    // Two taps in one step are two spots, however close together.
    const match = groups
      .filter((g) => g.kind === mark.kind && !g.seenOn.includes(mark.step) && distance(g) < MERGE_DISTANCE[mark.kind])
      .sort((a, b) => distance(a) - distance(b))[0];
    if (match) match.seenOn.push(mark.step);
    else groups.push({ kind: mark.kind, x: mark.x, y: mark.y, seenOn: [mark.step] });
  }
  return groups.map((g, i) => ({ ...g, number: i + 1, label: spotLabel(g.kind, g.seenOn) }));
}

const PLACES = [
  ['top left', 'top center', 'top right'],
  ['middle left', 'center', 'middle right'],
  ['bottom left', 'bottom center', 'bottom right'],
];

const third = (n: number) => Math.min(2, Math.max(0, Math.floor(n * 3)));

/** "top left, near pixel 212 x 96" */
export function spotPlace(spot: Pick<Spot, 'x' | 'y'>, result: Pick<CheckResult, 'info' | 'exact'>): string {
  const place = PLACES[third(spot.y)][third(spot.x)];
  if (!result.exact) return place;
  return `${place}, near pixel ${Math.round(spot.x * result.info.width)} x ${Math.round(spot.y * result.info.height)}`;
}

export const stepName = (id: PatternId) => CHECK_STEPS.find((s) => s.id === id)!.name;

export type Verdict = { tone: 'good' | 'warn' | 'neutral'; title: string; text: string };

export function getVerdict(result: CheckResult, spots: Spot[]): Verdict {
  const done = CHECK_STEPS.filter((s) => result.statuses[s.id]).length;
  const problems = CHECK_STEPS.filter((s) => result.statuses[s.id] === 'problem').length;
  const dots = spots.filter((s) => s.kind === 'dot').length;

  if (problems > 0) {
    const found = dots > 0 ? `${dots} ${dots === 1 ? 'dot' : 'dots'} marked` : 'No dots marked';
    return {
      tone: 'warn',
      title: `${problems} of ${CHECK_STEPS.length} checks need a closer look`,
      text: `${found}. Wipe the screen and check again to rule out dust. On a new screen, contact the seller before your return window closes.`,
    };
  }
  if (done === CHECK_STEPS.length) {
    return { tone: 'good', title: 'No problems found', text: 'You marked every check as fine. Keep the report as a record of the condition today.' };
  }
  return {
    tone: 'neutral',
    title: `${done} of ${CHECK_STEPS.length} checks done`,
    text: 'No problems so far. Finish the other checks for a complete report.',
  };
}

export const COMMON_HZ = [30, 48, 50, 60, 72, 75, 90, 100, 120, 144, 165, 170, 175, 180, 200, 240, 280, 300, 360, 480, 500, 540];

/** Refresh rate from requestAnimationFrame timestamps, or null when there's too little to go on. */
export function refreshRate(timestamps: number[]): number | null {
  const gaps = timestamps.slice(1).map((t, i) => t - timestamps[i]).filter((gap) => gap > 0);
  if (gaps.length < 40) return null;
  gaps.sort((a, b) => a - b);
  const hz = 1000 / gaps[Math.floor(gaps.length / 2)];
  const nearest = COMMON_HZ.reduce((best, rate) => (Math.abs(rate - hz) < Math.abs(best - hz) ? rate : best));
  return Math.abs(nearest - hz) / hz < 0.025 ? nearest : Math.round(hz);
}

export interface ReportDetails {
  model: string;
  serial: string;
}

/** Plain-text report to paste into a message to the seller. */
export function reportText(result: CheckResult, spots: Spot[], details: ReportDetails, date: string): string {
  const problems = CHECK_STEPS.filter((s) => result.statuses[s.id] === 'problem');
  const fine = CHECK_STEPS.filter((s) => result.statuses[s.id] === 'ok');
  const skipped = CHECK_STEPS.filter((s) => !result.statuses[s.id]);
  const { info } = result;
  return [
    `Screen test report, ${date}`,
    ...(details.model ? [`Screen: ${details.model}`] : []),
    ...(details.serial ? [`Serial number: ${details.serial}`] : []),
    `Resolution: ${info.width} x ${info.height}${info.hz ? `, about ${info.hz} Hz in the browser` : ''}`,
    '',
    problems.length ? 'Problems seen:' : 'No problems marked.',
    ...problems.map((s) => `- ${s.problem}`),
    ...(spots.length ? ['', 'Marked spots:'] : []),
    ...spots.map((s) => `${s.number}. ${s.label}: ${spotPlace(s, result)} (seen on ${s.seenOn.map(stepName).join(', ')})`),
    ...(fine.length ? ['', `Looked fine: ${fine.map((s) => s.name).join(', ')}`] : []),
    ...(skipped.length ? [`Not checked: ${skipped.map((s) => s.name).join(', ')}`] : []),
    '',
    'Checked by eye with the test screens on testascreen.com/screen-test-report',
  ].join('\n');
}
