import { expect, test } from '@playwright/test';

const HOME = '/app';

test('phone home is one responsive page: nav menu, banner and an inline library', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(HOME);
  await expect(page.getByTestId('home-page')).toHaveAttribute('data-mobile', 'true');
  await expect(page.getByTestId('home-nav')).toBeVisible();
  await expect(page.getByTestId('home-create-open')).toBeVisible();
  await expect(page.getByTestId('home-library-inline')).toBeVisible();
  await expect(page.getByTestId('home-course-import')).toBeVisible();
  // The old drawer, hamburger and floating controls are gone.
  await expect(page.getByTestId('home-library-drawer')).toHaveCount(0);
  await expect(page.getByTestId('home-history-open')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test('phone menu button exposes the links and the language, theme and settings controls', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(HOME);
  const button = page.getByTestId('home-nav-menu-button');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  const menu = page.getByTestId('home-nav-menu');
  await expect(menu).toBeVisible();
  await expect(menu.getByRole('link')).toHaveCount(3);
  await menu.getByRole('link').last().click();
  await expect(menu).not.toBeVisible();
  await button.click();
  await menu.getByRole('button', { name: /theme|tema/i }).click();
  await page.getByRole('button', { name: /^(Dark|Oscuro)$/ }).click();
  await expect(page.locator('html')).toHaveClass(/dark/);
  await page.keyboard.press('Escape');
  await expect(menu).not.toBeVisible();
});

test('create course opens a full-screen sheet that keeps the draft', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(HOME);
  await page.getByTestId('home-create-open').click();
  const dialog = page.getByTestId('home-create-dialog');
  await expect(dialog).toBeVisible();
  const box = (await dialog.boundingBox())!;
  expect(box.width).toBeGreaterThanOrEqual(389);
  expect(box.height).toBeGreaterThanOrEqual(843);
  expect(await dialog.evaluate((e) => e.scrollWidth - e.clientWidth)).toBeLessThanOrEqual(1);
  const input = page.getByTestId('home-requirement');
  await expect(input).toBeFocused();
  await expect(input).toHaveCSS('font-size', '16px');
  await expect(page.locator('.home-speech')).toBeVisible();
  await expect(page.getByTestId('home-generate')).toBeVisible();
  await input.fill('Learn Python from scratch');
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await page.getByTestId('home-create-open').click();
  await expect(page.getByTestId('home-requirement')).toHaveValue('Learn Python from scratch');
});

test('phone library searches courses and keeps course actions separate from opening', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/api/stages', (route) =>
    route.fulfill({
      json: {
        stages: [
          {
            id: 'mobile-home-python',
            name: 'Python basics',
            sceneCount: 3,
            createdAt: 1,
            updatedAt: 2,
          },
          { id: 'mobile-home-fourier', name: 'Fourier', sceneCount: 2, createdAt: 1, updatedAt: 1 },
        ],
      },
    }),
  );
  await page.route('**/classroom/mobile-home-python*', (route) => route.abort());
  await page.goto(HOME);
  await page.getByRole('searchbox').fill('Python');
  const cards = page.getByTestId('home-course-card');
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText('Python basics');
  await page.locator('.home-course-more').click();
  await expect(page.getByRole('menuitem')).toHaveCount(3);
  await page.keyboard.press('Escape');
  const navigation = page.waitForRequest(
    (request) => new URL(request.url()).pathname === '/classroom/mobile-home-python',
  );
  await cards
    .first()
    .getByRole('button', { name: /Python basics/ })
    .first()
    .click();
  await navigation;
});

test('course delete confirmation stays inside the card with 44px targets', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  const name = 'Photosynthesis: how plants turn light into energy';
  await page.route('**/api/stages', (route) =>
    route.fulfill({
      json: {
        stages: [
          { id: 'compact-long', name, sceneCount: 9, createdAt: 1, updatedAt: 2 },
          { id: 'compact-next', name: 'Next course', sceneCount: 3, createdAt: 1, updatedAt: 1 },
        ],
      },
    }),
  );
  await page.goto(HOME);
  const card = page.getByTestId('home-course-card').filter({ hasText: name });
  await expect(card).toBeVisible();
  await card.locator('.home-course-more').click();
  await page.getByRole('menuitem', { name: /^(Delete|Eliminar)$/ }).click();
  const confirmation = card.getByRole('alert');
  await expect(confirmation).toBeVisible();
  const rect = (await card.boundingBox())!;
  for (const button of await confirmation.getByRole('button').all()) {
    const bounds = (await button.boundingBox())!;
    expect(bounds.height).toBeGreaterThanOrEqual(44);
    expect(bounds.x).toBeGreaterThanOrEqual(rect.x);
    expect(bounds.x + bounds.width).toBeLessThanOrEqual(rect.x + rect.width + 1);
  }
  await confirmation.getByRole('button').first().click();
  await expect(confirmation).not.toBeVisible();
});

test('phone dialogs stay inside the visible viewport, including category and settings', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto(HOME);
  const assertBounds = async (selector: string, height = 780) => {
    const panel = page.locator(selector).last();
    await expect(panel).toBeVisible();
    await expect
      .poll(async () => panel.evaluate((e) => e.scrollWidth - e.clientWidth))
      .toBeLessThanOrEqual(1);
    const rect = (await panel.boundingBox())!;
    expect(rect.x).toBeGreaterThanOrEqual(0);
    expect(rect.x + rect.width).toBeLessThanOrEqual(321);
    expect(rect.y + rect.height).toBeLessThanOrEqual(height + 1);
  };
  await page.getByTestId('home-new-folder').click();
  await assertBounds('[data-testid="category-dialog"]');
  await page.setViewportSize({ width: 320, height: 430 });
  await assertBounds('[data-testid="category-dialog"]', 430);
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 320, height: 780 });
  await page.getByTestId('home-nav-menu-button').click();
  await page
    .getByTestId('home-nav-menu')
    .getByRole('button', { name: /settings|configuraci/i })
    .click();
  await assertBounds('.home-settings-dialog');
  for (const item of await page.locator('[data-testid^="settings-nav-"]').all()) {
    await item.click();
    await assertBounds('.home-settings-dialog');
  }
});

test('desktop shows the nav links and the same create-course modal', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(HOME);
  await expect(page.getByTestId('home-page')).toHaveAttribute('data-mobile', 'false');
  await expect(page.getByTestId('home-nav-menu-button')).toHaveCount(0);
  await expect(page.getByTestId('home-nav').getByRole('link')).toHaveCount(4);
  await expect(page.getByTestId('home-library-inline')).toBeVisible();
  await page.getByTestId('home-create-open').click();
  await expect(page.getByTestId('home-create-dialog')).toBeVisible();
  await expect(page.getByTestId('home-requirement')).toBeFocused();
});
