// app/(site)/(tools)/iphone-screen-test/page.tsx - Guided iPhone display and touch test

import Link from 'next/link';
import ToolPage from '@/components/hardware/tool-page';
import PhoneCheck from '@/components/hardware/phone-check/phone-check';
import { toolMetadata, type Faq } from '@/lib/tool-schema';
import { PAGE_COPY } from '@/lib/page-copy';

const PATH = '/iphone-screen-test' as const;

export const metadata = toolMetadata({ ...PAGE_COPY[PATH], path: PATH });

const FAQS: Faq[] = [
  {
    question: 'Can this test tell if my iPhone screen is original?',
    answer:
      'No. A web page cannot read which parts are in your phone. On an iPhone 11 or newer with a recent iOS version, go to Settings, General, About. If the screen was replaced, a line about the display can appear there.',
  },
  {
    question: 'Why do the browser bars stay on the screen?',
    answer:
      'Safari on the iPhone usually keeps web pages out of full screen, so the bars cover a strip of the display. Turn the phone sideways and run a color again to see the part that was hidden.',
  },
  {
    question: 'Some squares at the edge will not light up. Is my screen broken?',
    answer:
      'Not always. Swipes that start at the very edge belong to iOS itself, for going back or going home. Start in the middle and drag towards the edge. A dead zone is only likely if the same squares fail every time.',
  },
  {
    question: 'Does it work with a screen protector?',
    answer:
      'Yes, but a scratched or loose protector can look like a fault and can make touch less reliable. If you find something, take the protector off and check again.',
  },
  {
    question: 'Does it also work on an iPad or an Android phone?',
    answer:
      'Yes. The colors and the touch squares work on any touch screen. The settings mentioned on this page have other names on Android.',
  },
];

export default function IphoneScreenTestPage() {
  return (
    <ToolPage
      toolId="iphone-screen-test"
      path={PATH}
      name="iPhone Screen Test"
      description={PAGE_COPY[PATH].description}
      heading="iPhone Screen Test for Display and Touch"
      intro="Check your iPhone display for dead pixels, burn-in, color tint and spots that don't respond to touch. Open this page on the phone and tap start."
      tool={<PhoneCheck />}
      affiliate={{ heading: 'Need a new screen protector?', text: 'If the glass turned out fine, keep it that way.' }}
      toc={[
        { id: 'set-up-your-iphone', label: 'Set up your iPhone first' },
        { id: 'what-you-can-find', label: 'What you can find' },
        { id: 'oled-or-lcd', label: 'OLED or LCD: what is normal?' },
        { id: 'checking-touch', label: 'Checking touch' },
        { id: 'after-a-repair-or-second-hand', label: 'After a repair, or before you buy one' },
      ]}
      faqs={FAQS}
    >
      <h2 id="set-up-your-iphone">Set up your iPhone first</h2>
      <p>iOS changes the colors and brightness of your screen all day. Switch that off, or you will be testing iOS:</p>
      <ul>
        <li>
          <strong>Brightness:</strong> swipe down from the top right corner and drag the brightness all the way up.
        </li>
        <li>
          <strong>True Tone and Night Shift:</strong> hold your finger on the brightness slider and switch both off. They
          make white look yellow.
        </li>
        <li>
          <strong>Low Power Mode:</strong> switch it off under Settings, Battery.
        </li>
        <li>
          <strong>Color filters and Reduce White Point:</strong> check that these are off under Settings, Accessibility,
          Display &amp; Text Size.
        </li>
        <li>
          <strong>The glass:</strong> wipe it with a soft cloth. A speck of dust looks a lot like a dead pixel.
        </li>
      </ul>

      <h2 id="what-you-can-find">What you can find</h2>
      <ul>
        <li>
          <strong>A dot that is dark on every color:</strong> a dead pixel, or dirt under the glass after a repair.
        </li>
        <li>
          <strong>A dot that glows on black:</strong> a stuck pixel. On an LCD iPhone you can give the{' '}
          <Link href="/dead-pixel-fixer">pixel fixer</Link> a try before you book a repair.
        </li>
        <li>
          <strong>A thin line from edge to edge:</strong> a damaged panel or connection, often after a fall. This tends to
          get worse, so make a backup while the screen still works.
        </li>
        <li>
          <strong>Faint shapes of a keyboard or status bar on gray:</strong> burn-in on an OLED screen. If the shapes fade
          within a few minutes, it was only temporary.
        </li>
        <li>
          <strong>A green or pink tint:</strong> compare with another phone next to it at the same brightness. Your eyes
          get used to a tint within seconds.
        </li>
        <li>
          <strong>Yellow or dark patches:</strong> pressure or moisture. A swollen battery can also push against the
          screen. If the glass is lifting anywhere, stop using the phone and have it looked at.
        </li>
      </ul>

      <h2 id="oled-or-lcd">OLED or LCD: what is normal?</h2>
      <p>
        An OLED screen switches its pixels off for black, so the black step should look like the phone is off. An LCD
        always has a light behind it, so black looks dark gray in a dim room. That is not a fault.
      </p>
      <p>
        The iPhone X, XS, 11 Pro and all numbered models from the iPhone 12 on have OLED. The iPhone 8 and older, the XR,
        the 11 and the SE have LCD. Does black glow evenly on a model that should have OLED? Then someone has probably
        fitted a cheaper LCD replacement.
      </p>
      <p>
        White that turns slightly blue or pink when you tilt an OLED iPhone is normal. Judge colors while looking
        straight at the screen.
      </p>

      <h2 id="checking-touch">Checking touch</h2>
      <p>
        Every square that notices your finger turns green. Work in slow rows from left to right, then use Move bar and do
        the strip that was behind it. Missed a few? Go over them again: a fast swipe can skip one.
      </p>
      <p>
        Squares that never respond form a dead zone. If they sit in a row or a column, the touch layer or its connection
        is damaged, and cleaning won&apos;t help. If touch fails all over the screen, dry your hands, take off the case
        and restart the phone first.
      </p>

      <h2 id="after-a-repair-or-second-hand">After a repair, or before you buy one</h2>
      <p>
        Run the test at the counter of the repair shop, not at home. It is much easier to get something fixed when you can
        point at it. Look closely at the gray step and at the edges, because that is where poor replacement screens give
        themselves away.
      </p>
      <p>
        Buying a used iPhone? Do the same before you pay, and check Settings, General, About for a message about replaced
        parts. Copy as text gives you a list of what you checked, which you can send to the seller. For a second-hand
        computer there is a separate <Link href="/used-laptop-check">used laptop check</Link>, and for other screens the{' '}
        <Link href="/dead-pixel-test">dead pixel test</Link>.
      </p>
    </ToolPage>
  );
}
