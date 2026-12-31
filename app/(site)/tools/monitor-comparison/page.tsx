// app/(site)/tools/monitor-comparison/page.tsx - Compare monitors by size, sharpness and speed

import Link from 'next/link';
import ToolPage from '@/components/hardware/tool-page';
import MonitorComparison from '@/components/tools/monitor-comparison';
import { toolMetadata, type Faq } from '@/lib/tool-schema';
import { PAGE_COPY } from '@/lib/page-copy';

const PATH = '/tools/monitor-comparison' as const;

export const metadata = toolMetadata({ ...PAGE_COPY[PATH], path: PATH });

const FAQS: Faq[] = [
  {
    question: 'Why can I not search for a brand or model?',
    answer:
      'Because a list of models is out of date within weeks, and wrong specs are worse than none. Copy the numbers from the product page of the shop or the manufacturer. You need the diagonal and the resolution, the rest is optional.',
  },
  {
    question: 'Is the size with or without the bezel?',
    answer:
      'Without. The calculation covers the picture only. For the space on your desk, add the bezels and check the depth of the stand in the manual.',
  },
  {
    question: 'How tall is a 34-inch ultrawide compared to a 27-inch monitor?',
    answer:
      'Almost the same. A 34-inch 3440 x 1440 screen and a 27-inch 2560 x 1440 screen are both about 33 to 34 cm high. The ultrawide is about 20 cm wider.',
  },
  {
    question: 'Which one should be monitor 1?',
    answer:
      'The monitor you have now. The others are described next to monitor 1, so you read right away what you would gain or lose.',
  },
  {
    question: 'Is my comparison stored?',
    answer:
      'No. Your numbers stay in the browser. If you copy the link, they are part of that link, so anyone you send it to sees the same comparison.',
  },
];

export default function MonitorComparisonPage() {
  return (
    <ToolPage
      toolId="monitor-comparison"
      path={PATH}
      name="Monitor Comparison"
      description={PAGE_COPY[PATH].description}
      heading="Monitor Comparison Tool"
      intro="Compare two or three monitors side by side. Fill in the specs and see the real size, the sharpness and the difference in workspace, drawn to scale."
      tool={<MonitorComparison />}
      affiliate={{ heading: 'Made up your mind?', text: 'These monitors are worth a look.' }}
      toc={[
        { id: 'why-inches-mislead', label: 'Why inches mislead' },
        { id: 'sharpness-and-workspace', label: 'Sharpness and workspace' },
        { id: 'popular-upgrades', label: 'Three popular upgrades in numbers' },
        { id: 'what-specs-dont-show', label: "What the specs don't show" },
      ]}
      faqs={FAQS}
      wideTool
    >
      <h2 id="why-inches-mislead">Why inches mislead</h2>
      <p>
        The size on the box is the diagonal, and that says little without the shape. A wide, low screen has less surface
        than a squarer one with the same diagonal. A 34-inch ultrawide sounds a lot bigger than a 32-inch 16:9 monitor,
        but its picture is about 6% smaller in surface and more than 6 cm lower. Look at width and height, and measure them out on
        your desk with a bit of tape.
      </p>

      <h2 id="sharpness-and-workspace">Sharpness and workspace</h2>
      <p>
        Extra pixels can do two things, and you have to choose. Keep everything at 100% scaling and you get more room for
        windows. Turn the scaling up and the room stays the same, but text gets sharper. Pixel density tells you which
        way a monitor leans: around 90 to 110 PPI most people work at 100%, and well above that you will want scaling.
      </p>
      <p>
        &quot;Pixels blend from&quot; is the distance at which someone with normal eyesight stops seeing separate pixels.
        Do you sit further away than that? Then an even sharper screen brings you nothing. The{' '}
        <Link href="/tools/pixel-density-calculator">pixel density calculator</Link> explains the sum behind it.
      </p>

      <h2 id="popular-upgrades">Three popular upgrades in numbers</h2>
      <ul>
        <li>
          <strong>24-inch 1080p to 27-inch 1440p:</strong> 78% more pixels on a 27% larger surface. You gain room and
          sharpness at once, which is why this step is so popular.
        </li>
        <li>
          <strong>27-inch 1440p to 27-inch 4K:</strong> the same size with 2.25 times the pixels. Text gets much sharper,
          but the graphics card has to fill all those pixels in games.
        </li>
        <li>
          <strong>27-inch 1440p to 32-inch 1440p:</strong> 40% more surface with the same pixels. Everything gets bigger
          and coarser, and you gain no workspace. Fine if text is too small for you now, a letdown if you wanted more
          room.
        </li>
      </ul>

      <h2 id="what-specs-dont-show">What the specs don&apos;t show</h2>
      <p>
        Two monitors with the same numbers can look completely different. Color accuracy, evenness, how well the overdrive
        is tuned and how much light leaks in at the edges only show up in measured reviews, or on your own desk. Panel
        type gives a hint: VA has deeper black than IPS, OLED switches pixels off completely, and TN loses color when you
        look from the side. The <Link href="/monitor-buying-guide">monitor buying guide</Link> goes deeper into that.
      </p>
      <p>
        Whatever you pick, check it while you can still send it back. The{' '}
        <Link href="/monitor-test">monitor test</Link> takes you through every check, and the{' '}
        <Link href="/refresh-rate-test">refresh rate test</Link> shows if it really runs at the speed you paid for.
      </p>
    </ToolPage>
  );
}
