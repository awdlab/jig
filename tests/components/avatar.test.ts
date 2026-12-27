import test, { expect } from '../helper/test';
import { loadComponent } from '../helper/load-component';
import { useRtl } from '../helper/direction';
import { JigAvatarHarness } from '@awdlab/jig-playwright';
import { expectScreenshot } from '../helper/screenshot';
import { expectNoA11yViolations } from '../helper/axe';

test('initials & image', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-avatar [initials]="inputs().initials" [image]="inputs().image" />`,
      imports: ['avatar'],
    },
    {
      inputs: {
        initials: 'AB',
      },
    }
  );

  const avatar = new JigAvatarHarness(page.locator('jig-avatar'));
  await avatar.expectInitials('AB');
  handle.setInputs({ initials: 'CD' });
  await avatar.expectInitials('CD');
  handle.setInputs({ image: 'does-not-exist.png', initials: 'EF' });
  await avatar.expectInitials('EF');
  handle.setInputs({ image: 'example.png' });
  await page.waitForTimeout(200); // Wait for image to load
  await avatar.expectImageSrc('example.png');
});

test('sizes', async ({ page }, testInfo) => {
  // One URL per size: Chromium shares downscaled copies of one URL between sizes, depending on timing.
  const handle = await loadComponent(
    page,
    {
      template: `@for(size of inputs().sizes; track size) {
        @for(initial of inputs().initials; track initial) {
          <jig-avatar [initials]="initial ? initial : undefined" [image]="initial ? undefined : 'example.png?size=' + size" [size]="size" />
        }
          <br />
      }`,
      imports: ['avatar'],
    },
    {
      inputs: {
        sizes: [10, 16, 20, 24, 32, 48, 64, 96, 128],
        initials: ['A', 'AB', 'ABC', 'ABCD', false],
      },
    }
  );

  await expect(page.locator('jig-avatar')).toHaveCount(45);
  const images = page.locator('jig-avatar img');
  await expect(images).toHaveCount(9);
  await images.evaluateAll(all => Promise.all(all.map(img => (img as HTMLImageElement).decode())));
  await expectScreenshot(page, testInfo);
});

test('accessibility (axe)', async ({ page }) => {
  await loadComponent(
    page,
    {
      template: `<jig-avatar [initials]="inputs().initials" />`,
      imports: ['avatar'],
    },
    { inputs: { initials: 'AB' } }
  );
  await expectNoA11yViolations(page);
});

test('rtl', async ({ page }, testInfo) => {
  await useRtl(page);
  await loadComponent(
    page,
    {
      template: `<jig-avatar [initials]="inputs().initials" [image]="inputs().image" />`,
      imports: ['avatar'],
    },
    {
      inputs: {
        initials: 'AB',
      },
    }
  );
  await expectScreenshot(page, testInfo);
});

test('bgColor and alt', async ({ page }) => {
  const handle = await loadComponent(
    page,
    {
      template: `<jig-avatar initials="AL" bgColor="rgb(1, 2, 3)" alt="Ada" [image]="inputs().image" />`,
      imports: ['avatar'],
    },
    { inputs: { image: undefined } }
  );
  const avatar = new JigAvatarHarness(page.locator('jig-avatar'));
  await expect(avatar.locator).toHaveCSS('--jig-avatar-color', 'rgb(1, 2, 3)');

  await handle.setInputs({
    image:
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  });
  await expect(page.getByRole('img', { name: 'Ada' })).toBeAttached();
});
