// app/(site)/(tools)/screen-test-report/page.tsx - Guided screen test with a downloadable report

import Link from 'next/link';
import ToolPage from '@/components/hardware/tool-page';
import ScreenCheck from '@/components/hardware/screen-check/screen-check';
import { toolMetadata, type Faq } from '@/lib/tool-schema';
import { PAGE_COPY } from '@/lib/page-copy';

const PATH = '/screen-test-report' as const;

export const metadata = toolMetadata({ ...PAGE_COPY[PATH], path: PATH });

const FAQS: Faq[] = [
  {
    question: 'Can a website find dead pixels automatically?',
    answer:
      "No. A website can't see your screen, so any site that claims to detect dead pixels by itself is guessing. This test shows the right colors, and you point out what you see.",
  },
  {
    question: 'Will a seller or manufacturer accept this report?',
    answer:
      'That is up to them. The report describes the faults clearly, but it is based on what you marked, not on a measurement. Add photos and check the return policy or pixel policy that applies to your screen.',
  },
  {
    question: 'How many dead pixels are allowed?',
    answer:
      'It depends on the brand and sometimes the model. Many manufacturers accept a small number before they replace a screen under warranty, while some promise zero bright pixels. Look up the pixel policy for your model. Within a return period you often do not need a defect at all.',
  },
  {
    question: 'Why is the refresh rate lower than my monitor supports?',
    answer:
      'The test shows how often your browser draws a new picture. Battery saver, a lower rate in your display settings or a browser limit can bring that down. Set the highest rate in your display settings and run the test again.',
  },
  {
    question: 'Does it work on a phone?',
    answer:
      'Yes. On an iPhone, the browser does not allow full screen, so the address bar covers a small part of the display. The report then leaves out exact pixel positions.',
  },
  {
    question: 'Are my results stored?',
    answer:
      'No. Your marks, the model name and the serial number stay in this browser tab and are gone when you close it. Download the report if you want to keep it.',
  },
];

export default function ScreenTestReportPage() {
  return (
    <ToolPage
      toolId="screen-test-report"
      path={PATH}
      name="Screen Test Report"
      description={PAGE_COPY[PATH].description}
      heading="Screen Test With a Report You Can Save"
      intro="Check your screen for dead pixels, backlight bleed, banding and ghosting in one go. Tap what you see, and get a report with a map of the faults."
      tool={<ScreenCheck />}
      affiliate={{ heading: 'Replacing your screen?', text: 'If the faults bother you and a return is no longer possible, these are worth a look.' }}
      toc={[
        { id: 'before-you-start', label: 'Before you start' },
        { id: 'what-each-check-shows', label: 'What each check shows' },
        { id: 'how-to-read-the-report', label: 'How to read the report' },
        { id: 'using-the-report-for-a-return', label: 'Using the report for a return' },
        { id: 'what-this-test-cant-tell-you', label: "What this test can't tell you" },
      ]}
      faqs={FAQS}
      wideTool
    >
      <h2 id="before-you-start">Before you start</h2>
      <ul>
        <li>
          <strong>Clean the screen</strong> with a dry microfiber cloth. Dust is the most common false alarm.
        </li>
        <li>
          <strong>Set browser zoom to 100%</strong> and use the screen&apos;s own resolution, or the sharpness check
          will look worse than your screen really is.
        </li>
        <li>
          <strong>Dim the room</strong> for the dark gray and backlight checks.
        </li>
        <li>
          <strong>Turn off night mode, HDR and dynamic contrast.</strong> They change the colors while you test.
        </li>
      </ul>

      <h2 id="what-each-check-shows">What each check shows</h2>
      <ul>
        <li>
          <strong>Black, white, red, green and blue:</strong> dots that stay lit, stay dark or have the wrong color.
        </li>
        <li>
          <strong>Gray and dark gray:</strong> patches, stripes and tint that you rarely notice on a busy page.
        </li>
        <li>
          <strong>Backlight bleed:</strong> light leaking in from the edges. OLED screens have no backlight, so black
          should be completely dark.
        </li>
        <li>
          <strong>Gradients:</strong> banding, where a smooth fade breaks up into steps.
        </li>
        <li>
          <strong>Sharpness:</strong> wrong resolution, scaling or a poor cable connection.
        </li>
        <li>
          <strong>Motion:</strong> ghosting behind moving objects, or a bright halo caused by too much overdrive.
        </li>
      </ul>
      <p>
        The control bar covers part of the screen. Use Move bar on the color checks so you also see the pixels behind it.
      </p>

      <h2 id="how-to-read-the-report">How to read the report</h2>
      <p>
        If you tap the same dot on several colors, the report combines those taps into one spot. The colors it showed up
        on say a lot about the fault:
      </p>
      <ul>
        <li>
          <strong>Visible on black:</strong> the pixel gives light when it shouldn&apos;t. That is a stuck or hot pixel,
          and the <Link href="/dead-pixel-fixer">pixel fixer</Link> is worth a try.
        </li>
        <li>
          <strong>Dark on white and on the other colors, not visible on black:</strong> most likely a dead pixel. Those
          rarely come back.
        </li>
        <li>
          <strong>Only visible on one or two colors:</strong> probably a single red, green or blue subpixel.
        </li>
        <li>
          <strong>Moves or disappears when you wipe:</strong> dust or dirt, not a fault.
        </li>
      </ul>

      <h2 id="using-the-report-for-a-return">Using the report for a return</h2>
      <p>
        Run the test in the first days after delivery. Fill in the model and serial number, download the report and add
        one or two photos of the fault. Then send it to the seller before your return window closes. Copy as text gives
        you a version to paste into an email or chat. Our guide on{' '}
        <Link href="/how-to-test-a-monitor-before-returning">testing a monitor before returning it</Link> covers the rest
        of the checks, including ports and accessories.
      </p>

      <h2 id="what-this-test-cant-tell-you">What this test can&apos;t tell you</h2>
      <p>
        A browser can&apos;t measure brightness, color accuracy, contrast or response time in milliseconds. That takes a
        measuring device. The refresh rate is what your browser reaches, which can be lower than what the screen
        supports. Everything else in the report is what you saw and marked yourself.
      </p>
    </ToolPage>
  );
}
