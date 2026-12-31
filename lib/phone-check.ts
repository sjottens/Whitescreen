// lib/phone-check.ts - Steps and result text of the iPhone screen test
// (/iphone-screen-test). No DOM access in here.

export type PhoneStepId = 'white' | 'black' | 'red' | 'green' | 'blue' | 'gray' | 'gradient' | 'touch';
export type PhoneStatus = 'ok' | 'problem';

export interface PhoneStep {
  id: PhoneStepId;
  name: string;
  /** What to look for, shown in the control bar. */
  hint: string;
  /** Solid background; the gradient and the touch grid leave this out. */
  color?: string;
  /** What a problem in this step usually means. */
  meaning: string;
}

export const PHONE_STEPS: PhoneStep[] = [
  { id: 'white', name: 'White', color: '#FFFFFF', hint: 'Look for dark dots, yellow patches and shadows along the edges.', meaning: 'Dark dots are dead pixels or dirt under the glass. Yellow or gray patches point to pressure or water damage, or to a worn panel.' },
  { id: 'black', name: 'Black', color: '#000000', hint: 'Cup your hand around the phone. Look for glowing dots, lines or a gray haze.', meaning: 'A dot that glows on black is a stuck pixel. An even gray haze is normal on an LCD iPhone, but not on an OLED one.' },
  { id: 'red', name: 'Red', color: '#FF0000', hint: 'Look for dots or lines in another color.', meaning: 'A dot that is only wrong on red is a single faulty red subpixel. A full line is a fault in the panel or its connection.' },
  { id: 'green', name: 'Green', color: '#00FF00', hint: 'Look for dots or lines in another color.', meaning: 'A dot that is only wrong on green is a single faulty green subpixel. A full line is a fault in the panel or its connection.' },
  { id: 'blue', name: 'Blue', color: '#0000FF', hint: 'Look for dots, lines and faint shapes of old icons.', meaning: 'Burn-in often shows up here first, because blue wears faster than the other colors on an OLED panel.' },
  { id: 'gray', name: 'Gray', color: '#767676', hint: 'Look for a green or pink tint, stripes and faint shapes of a keyboard or status bar.', meaning: 'Shapes that stay in one place are burn-in. An uneven green or pink tint is a panel fault, or a sign of a cheap replacement screen.' },
  { id: 'gradient', name: 'Gradients', hint: 'Each bar should fade smoothly. Look for hard steps.', meaning: 'Hard steps mean the screen shows fewer shades than it should. That is common on low-cost replacement panels.' },
  { id: 'touch', name: 'Touch', hint: 'Drag one finger over every square. Then move the bar and do the part behind it.', meaning: 'Squares that stay dark in the same place on a second try are a dead zone in the touch layer.' },
];

export interface TouchCoverage {
  touched: number;
  total: number;
}

export interface PhoneResult {
  statuses: Partial<Record<PhoneStepId, PhoneStatus>>;
  touch: TouchCoverage | null;
}

export function phoneVerdict({ statuses }: PhoneResult): { tone: 'good' | 'warn' | 'neutral'; title: string; text: string } {
  const done = PHONE_STEPS.filter((s) => statuses[s.id]).length;
  const problems = PHONE_STEPS.filter((s) => statuses[s.id] === 'problem').length;
  if (problems > 0) {
    return {
      tone: 'warn',
      title: `${problems} of ${PHONE_STEPS.length} checks need a closer look`,
      text: 'Clean the glass, take off the screen protector if you can, and repeat those checks before you draw conclusions.',
    };
  }
  if (done === PHONE_STEPS.length) return { tone: 'good', title: 'No problems found', text: 'You marked every check as fine.' };
  return { tone: 'neutral', title: `${done} of ${PHONE_STEPS.length} checks done`, text: 'No problems so far. Run the rest for a complete picture.' };
}

/** Plain text to paste into a message to a seller or repair shop. */
export function phoneReport(result: PhoneResult, date: string): string {
  const label = { ok: 'fine', problem: 'PROBLEM' };
  return [
    `iPhone screen test, ${date}`,
    ...PHONE_STEPS.map((s) => {
      const status = result.statuses[s.id];
      const coverage = s.id === 'touch' && status && result.touch ? ` (${result.touch.touched} of ${result.touch.total} squares responded)` : '';
      return `- ${s.name}: ${status ? label[status] : 'not checked'}${coverage}`;
    }),
    'Checked by eye at testascreen.com/iphone-screen-test',
  ].join('\n');
}
