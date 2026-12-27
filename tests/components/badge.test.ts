import test, { expect } from '../helper/test';
import { JigBadgeHarness } from '@awdlab/jig-playwright';
import { expectNoA11yViolations } from '../helper/axe';
import { loadComponent } from '../helper/load-component';
import { useRtl } from '../helper/direction';
import { expectScreenshot } from '../helper/screenshot';

test('renders count and clamps to max', async ({ page }, testInfo) => {
  const handle = await loadComponent(
    page,
    {
      template: `<button style="width:48px;height:48px" [jigBadge]="inputs().value" [jigBadgeMax]="inputs().max">A</button>`,
      imports: ['badge'],
    },
    { inputs: { value: 3, max: 99 } }
  );

  const badge = new JigBadgeHarness(page.locator('button'));
  await badge.expectText('3');
  await expectScreenshot(page, testInfo, 'count-3');

  await handle.setInputs({ value: 150 });
  await badge.expectText('99+');
});

test('hides on zero unless showZero', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<button [jigBadge]="inputs().value" [jigBadgeShowZero]="inputs().showZero">A</button>`,
      imports: ['badge'],
    },
    { inputs: { value: 0, showZero: false } }
  );

  const badge = new JigBadgeHarness(page.locator('button'));
  await badge.expectVisible(false);

  await handle.setInputs({ showZero: true });
  await badge.expectVisible(true);
  await badge.expectText('0');
});

test('dot mode ignores value', async ({ page }, testInfo) => {
  await loadComponent(
    page,
    {
      template: `<button style="width:48px;height:48px" [jigBadge]="5" jigBadgeDot>A</button>`,
      imports: ['badge'],
    },
    { inputs: {} }
  );
  const badge = new JigBadgeHarness(page.locator('button'));
  await badge.expectVisible(true);
  await badge.expectText('');
});

test('dot mode works standalone (jigBadgeDot without jigBadge)', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `<button style="width:48px;height:48px" jigBadgeDot>A</button>`,
      imports: ['badge'],
    },
    { inputs: {} }
  );
  const badge = new JigBadgeHarness(page.locator('button'));
  await badge.expectVisible(true);
  await badge.expectText('');
});

test('hiding a visible badge destroys the indicator', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<button [jigBadge]="5" [jigBadgeHidden]="inputs().hidden">A</button>`,
      imports: ['badge'],
    },
    { inputs: { hidden: false } }
  );

  const badge = new JigBadgeHarness(page.locator('button'));
  await badge.expectVisible(true);

  await handle.setInputs({ hidden: true });
  await badge.expectVisible(false);
});

test('custom color applies as css variable', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `<button [jigBadge]="1" jigBadgeColor="rgb(10, 20, 30)">A</button>`,
      imports: ['badge'],
    },
    { inputs: {} }
  );
  const badge = new JigBadgeHarness(page.locator('button'));
  await expect(badge.badge).toHaveCSS('background-color', 'rgb(10, 20, 30)');
});

test('anchors correctly on a wrapper around a clipping host (avatar)', async ({
  page,
}, testInfo) => {
  // jig-avatar has overflow:hidden, so a badge placed directly on it would be
  // clipped. The documented pattern is to anchor the badge on a thin wrapper.
  await loadComponent(
    page,
    {
      template: `<div style="padding: 20px; width: max-content;"><span class="inline-flex" [jigBadge]="5" jigBadgePosition="top-end"><jig-avatar initials="JD" /></span></div>`,
      imports: ['badge', 'avatar'],
    },
    { inputs: {} }
  );

  const wrapper = page.locator('span', { has: page.locator('jig-avatar') });
  const avatar = page.locator('jig-avatar');
  const badge = new JigBadgeHarness(wrapper);
  await badge.expectVisible(true);
  await badge.expectText('5');

  // Anchored near the avatar's top-right, not escaped to the viewport corner
  // (the original bug), and not clipped away (the avatar-overflow bug).
  const avatarBox = await avatar.boundingBox();
  const badgeBox = await badge.badge.boundingBox();
  if (!avatarBox || !badgeBox) {
    throw new Error('avatar or badge has no bounding box');
  }
  const badgeCx = badgeBox.x + badgeBox.width / 2;
  const badgeCy = badgeBox.y + badgeBox.height / 2;
  expect(badgeCx).toBeGreaterThan(avatarBox.x);
  expect(badgeCx).toBeLessThanOrEqual(avatarBox.x + avatarBox.width + 2);
  expect(badgeCy).toBeGreaterThanOrEqual(avatarBox.y - 2);
  expect(badgeCy).toBeLessThan(avatarBox.y + avatarBox.height);

  await expectScreenshot(page, testInfo, 'on-avatar');
});

test('accessibility (axe)', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `<button type="button" style="width:48px;height:48px" [jigBadge]="inputs().value">Inbox</button>`,
      imports: ['badge'],
    },
    { inputs: { value: 5 } }
  );

  const badge = new JigBadgeHarness(page.locator('button'));
  await badge.expectText('5');
  await expectNoA11yViolations(page);
});

test('rtl', async ({ page }, testInfo) => {
  await useRtl(page);
  await loadComponent(
    page,
    {
      template: `<button style="width:48px;height:48px" [jigBadge]="inputs().value" [jigBadgeMax]="inputs().max">A</button>`,
      imports: ['badge'],
    },
    { inputs: { value: 3, max: 99 } }
  );
  await expectScreenshot(page, testInfo);
});

test('circular moves the badge from the corner onto the edge of a round host', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<button style="width: 96px; height: 96px" [jigBadge]="1" [jigBadgeCircular]="inputs().circular">A</button>`,
      imports: ['badge'],
    },
    { inputs: { circular: false } }
  );
  const badge = new JigBadgeHarness(page.locator('button')).badge;
  const corner = (await badge.boundingBox())!;

  await handle.setInputs({ circular: true });
  const edge = (await badge.boundingBox())!;
  expect(edge.x).toBeLessThan(corner.x);
  expect(edge.y).toBeGreaterThan(corner.y);
});
