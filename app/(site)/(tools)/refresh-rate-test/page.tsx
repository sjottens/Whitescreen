// app/(site)/(tools)/refresh-rate-test/page.tsx - Is the monitor really running at 144, 240 or 360 Hz?

import Link from 'next/link';
import ToolPage from '@/components/hardware/tool-page';
import RefreshRateTest from '@/components/hardware/refresh-rate-test';
import { toolMetadata, type Faq } from '@/lib/tool-schema';
import { PAGE_COPY } from '@/lib/page-copy';

const PATH = '/refresh-rate-test' as const;

export const metadata = toolMetadata({ ...PAGE_COPY[PATH], path: PATH });

const FAQS: Faq[] = [
  {
    question: 'Why does the test show 60 Hz on my 144 Hz monitor?',
    answer:
      'Usually because the system is still set to 60 Hz. Windows and macOS do not always pick the highest rate for a new monitor. Set it by hand in the display settings, then reload this page.',
  },
  {
    question: 'Can this test measure 240 Hz and 360 Hz?',
    answer:
      'Yes, if your browser keeps up. Chrome and Edge normally follow the monitor. Some browsers limit how often a page may draw, and then the number is lower than what your monitor does.',
  },
  {
    question: 'Why is it 143.9 and not exactly 144?',
    answer:
      'Monitors rarely run at a perfectly round number. 59.94 Hz and 143.97 Hz are common, and the difference is far too small to see.',
  },
  {
    question: 'Does it work on a phone?',
    answer:
      'It does, but phones change their refresh rate all the time to save power, and Safari on the iPhone may draw web pages at 60 Hz even on a 120 Hz model. A low number on a phone says little about the screen.',
  },
  {
    question: 'Is a higher refresh rate the same as a faster response time?',
    answer:
      'No. The refresh rate is how often a new picture appears. The response time is how quickly a pixel changes color. A 240 Hz monitor with slow pixels still smears.',
  },
];

export default function RefreshRateTestPage() {
  return (
    <ToolPage
      toolId="refresh-rate-test"
      path={PATH}
      name="Refresh Rate Test"
      description={PAGE_COPY[PATH].description}
      heading="Refresh Rate Test – Check Your Monitor's Hz"
      intro="See how many hertz your screen really runs at. The measurement starts by itself, and works for 60, 144, 240 and 360 Hz monitors."
      tool={<RefreshRateTest />}
      affiliate={{ heading: 'Cable holding you back?', text: 'An old HDMI cable is a common reason a fast monitor stays at 60 Hz.' }}
      toc={[
        { id: 'how-it-is-measured', label: 'How it is measured' },
        { id: 'stuck-at-60-hz', label: 'Monitor stuck at 60 Hz?' },
        { id: 'when-the-number-is-too-low', label: 'When the number is too low' },
        { id: 'what-more-hertz-gives-you', label: 'What more hertz gives you' },
        { id: 'hz-and-fps', label: 'Hz and fps' },
      ]}
      faqs={FAQS}
    >
      <h2 id="how-it-is-measured">How it is measured</h2>
      <p>
        Just before your screen shows a new picture, the browser gives this page a signal. The test times those signals
        and takes the average over the last two seconds. At 60 Hz there are 16.7 milliseconds between two signals, at 144
        Hz 6.9 and at 240 Hz 4.2. Frames that come far too late are left out, and if there are many of them the test tells
        you the reading isn&apos;t steady.
      </p>
      <p>
        So this is what your browser reaches, on the monitor this window is on. That is the rate your screen is set to in
        most cases, but it can be lower. It is never proof that a monitor can&apos;t go faster.
      </p>

      <h2 id="stuck-at-60-hz">Monitor stuck at 60 Hz?</h2>
      <h3>Windows 11</h3>
      <p>
        Open Settings, System, Display, Advanced display. Pick the right monitor at the top and choose the highest rate
        under refresh rate.
      </p>
      <h3>macOS</h3>
      <p>
        Open System Settings, Displays, select the monitor and choose the rate next to Refresh rate. If the list is
        missing, the current connection only allows one rate.
      </p>
      <h3>The high rate isn&apos;t in the list</h3>
      <ul>
        <li>
          <strong>Look at the cable and the port.</strong> DisplayPort is the safe choice for a desktop computer. HDMI
          depends on the version of both ports and the cable. HDMI 1.4 stops at 60 Hz for 1440p on many devices.
        </li>
        <li>
          <strong>Plug into the graphics card,</strong> not into the video output of the motherboard.
        </li>
        <li>
          <strong>Skip adapters and docks</strong> for a moment. They are often the limit.
        </li>
        <li>
          <strong>Open the menu of the monitor itself.</strong> Some models only offer their top speed after you switch on
          an overclock or a newer DisplayPort mode there.
        </li>
        <li>
          <strong>Try a lower resolution.</strong> If the high rate appears then, the connection doesn&apos;t have enough
          bandwidth for both.
        </li>
      </ul>

      <h2 id="when-the-number-is-too-low">When the number is too low</h2>
      <p>Is the display setting right, but the test still shows less? Then something slows the browser down:</p>
      <ul>
        <li>Battery saver on a laptop, or energy saver in the browser itself.</li>
        <li>Two monitors with different rates. Drag this window to the fast one and reload the page.</li>
        <li>Hardware acceleration switched off in the browser settings.</li>
        <li>A video, a game or a lot of tabs running at the same time.</li>
      </ul>
      <p>Try a second browser as well. If that one does reach the full rate, your monitor is fine.</p>

      <h2 id="what-more-hertz-gives-you">What more hertz gives you</h2>
      <p>
        Press Start movement above and follow the blocks with your eyes. The top one moves on every frame, the ones below
        skip frames. On a 144 Hz screen the lanes come down to about 144, 72 and 36 pictures per second.
      </p>
      <p>
        The step from 60 to 120 or 144 Hz is easy to see, even when you just move a window. From 144 to 240 Hz you win 2.8
        milliseconds per picture, and from 240 to 360 Hz another 1.4. Those steps are mainly for fast shooters. Still
        choosing? The <Link href="/monitor-buying-guide">monitor buying guide</Link> puts refresh rate next to the other
        specs.
      </p>

      <h2 id="hz-and-fps">Hz and fps</h2>
      <p>
        Hertz belongs to the monitor, frames per second to the computer. A game that runs at 70 fps doesn&apos;t get
        smoother because the monitor can do 240 Hz: it shows the same picture several times. Variable refresh rate
        (FreeSync, G-Sync) lets the monitor wait for the game, which prevents torn pictures.
      </p>
      <p>
        High rate confirmed, but moving objects still leave a trail? Then you are looking at slow pixels. The{' '}
        <Link href="/monitor-response-time-test">response time test</Link> helps you find the overdrive setting that fixes
        most of it.
      </p>
    </ToolPage>
  );
}
