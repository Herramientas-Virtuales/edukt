import { test, expect } from '../fixtures/base';

// The course materials live in the create-course dialog (a full-screen sheet on
// phones, a modal on desktop) and open as a popover from the toolbar.
const HOME = '/app';

async function openCreateDialog(page: import('@playwright/test').Page) {
  await page.getByTestId('home-create-open').click();
  await expect(page.getByTestId('home-create-dialog')).toBeVisible();
}

test.describe('course materials in the create-course dialog', () => {
  for (const size of [
    { name: 'phone portrait', width: 390, height: 844 },
    { name: 'phone landscape', width: 844, height: 390 },
    { name: 'desktop', width: 1280, height: 900 },
  ]) {
    test(`uploaded files are listed and dismissible on ${size.name}`, async ({ page, mockApi }) => {
      await mockApi.mockMaterials({ pollsUntilReady: 1 });
      await page.setViewportSize({ width: size.width, height: size.height });
      await page.addInitScript(() => localStorage.setItem('locale', 'en-US'));
      await page.goto(HOME);
      await openCreateDialog(page);
      await page.getByTestId('course-material-button').click();
      await page.locator('input[type="file"][multiple]').setInputFiles(
        Array.from({ length: 5 }, (_, index) => ({
          name: `notes-${index}.txt`,
          mimeType: 'text/plain',
          buffer: Buffer.from('Photosynthesis turns light into sugar.\n'.repeat(20)),
        })),
      );
      await expect(page.getByTestId('course-material-chip')).toHaveCount(5);
      await expect(
        page.locator('[data-testid="course-material-chip"][data-status="ready"]'),
      ).toHaveCount(5, { timeout: 15000 });
      await page.keyboard.press('Escape');
      await expect(page.getByTestId('course-material-pill')).toContainText('5');
    });
  }
});

test.describe('material feedback', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('an unsupported upload shows a notice that clears when the popover closes', async ({
    page,
  }) => {
    await page.addInitScript(() => localStorage.setItem('locale', 'en-US'));
    await page.goto(HOME);
    await openCreateDialog(page);
    await page.getByTestId('course-material-button').click();
    await page.locator('input[type="file"][multiple]').setInputFiles({
      name: 'unsupported.docx',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      buffer: Buffer.from('unsupported document'),
    });
    const notice = page.getByTestId('course-material-notice');
    await expect(notice).toBeVisible();
    await expect(notice).toContainText("unpdf can't read this file type");
    await expect(page.locator('.home-error')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await page.getByTestId('course-material-button').click();
    await expect(notice).toHaveCount(0);
  });

  test('a supported upload clears the previous material notice', async ({ page, mockApi }) => {
    await mockApi.mockMaterials({ pollsUntilReady: 1 });
    await page.goto(HOME);
    await openCreateDialog(page);
    await page.getByTestId('course-material-button').click();
    const input = page.locator('input[type="file"][multiple]');
    await input.setInputFiles({
      name: 'bad.docx',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      buffer: Buffer.from('bad'),
    });
    await expect(page.getByTestId('course-material-notice')).toBeVisible();
    await input.setInputFiles({
      name: 'notes.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('notes'),
    });
    await expect(page.getByTestId('course-material-notice')).toHaveCount(0);
    await expect(page.getByTestId('course-material-chip')).toHaveAttribute('data-status', 'ready');
  });
});
