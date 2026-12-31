// lib/hardware-tools.ts - The hardware tests, shared by the navigation,
// homepage "All tests" section, 404 page and each tool's "Other tests" block.

export type HardwareToolId =
  | 'screen-test'
  | 'mic-test'
  | 'keyboard-test'
  | 'webcam-test'
  | 'click-speed-test'
  | 'used-laptop-check'
  | 'screen-test-report'
  // On /tools and in the footer (lib/tool-directory.ts), not in the main menu.
  | 'iphone-screen-test'
  | 'refresh-rate-test'
  | 'monitor-comparison';

export interface HardwareTool {
  id: HardwareToolId;
  name: string;
  path: string;
  blurb: string;
}

export const HARDWARE_TOOLS: HardwareTool[] = [
  {
    id: 'screen-test',
    name: 'Screen Test',
    path: '/dead-pixel-test',
    blurb: 'Find dead pixels, stuck pixels and backlight bleed on any screen.',
  },
  {
    id: 'screen-test-report',
    name: 'Screen Report',
    path: '/screen-test-report',
    blurb: 'Run 11 checks, tap the faults and download a report for your return.',
  },
  {
    id: 'mic-test',
    name: 'Mic Test',
    path: '/mic-test',
    blurb: 'See if your microphone picks you up, and hear how you actually sound.',
  },
  {
    id: 'keyboard-test',
    name: 'Keyboard Test',
    path: '/keyboard-test',
    blurb: "Press every key and spot the ones that don't work or type twice.",
  },
  {
    id: 'webcam-test',
    name: 'Webcam Test',
    path: '/webcam-test',
    blurb: "Check your camera's picture, resolution and real frame rate.",
  },
  {
    id: 'click-speed-test',
    name: 'Click Speed Test',
    path: '/click-speed-test',
    blurb: 'Measure your clicks per second and see if your mouse double clicks.',
  },
  {
    id: 'used-laptop-check',
    name: 'Used Laptop Check',
    path: '/used-laptop-check',
    blurb: 'Check a second-hand laptop step by step before you hand over the money.',
  },
];

// AdSense ad-unit IDs for the manual slots on the tool pages. Leave a slot
// empty and nothing is rendered there. Auto ads must be excluded for these
// four URLs in the AdSense dashboard, otherwise Google can still drop an ad
// next to the tool (the Click Speed Test needs 150px clearance).
export const AD_SLOTS: Record<Exclude<HardwareToolId, 'screen-test'>, { top: string; bottom: string }> = {
  'mic-test': { top: '', bottom: '' },
  'keyboard-test': { top: '', bottom: '' },
  'webcam-test': { top: '', bottom: '' },
  'click-speed-test': { top: '', bottom: '' },
  'used-laptop-check': { top: '', bottom: '' },
  'screen-test-report': { top: '', bottom: '' },
  'iphone-screen-test': { top: '', bottom: '' },
  'refresh-rate-test': { top: '', bottom: '' },
  'monitor-comparison': { top: '', bottom: '' },
};

export const ADSENSE_CLIENT = 'ca-pub-5016673566357322';
