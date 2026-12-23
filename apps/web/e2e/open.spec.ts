import { expect, test } from '@playwright/test';

test('처음 열면 빈 만다라트가 생기고, 다시 열어도 같은 만다라트가 열린다', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: '중심 목표를 적어 주세요' })).toBeVisible();
  const first = page.url();
  expect(first).toContain('/m/?id=');

  await page.goto('/');
  await expect(page).toHaveURL(first);
});

test('기기에 없는 만다라트 주소로 열면 내 만다라트로 갈 수 있다', async ({ page }) => {
  await page.goto('/m/?id=none');
  await page.getByRole('button', { name: '내 만다라트 열기' }).click();
  await expect(page.getByRole('heading', { name: '중심 목표를 적어 주세요' })).toBeVisible();
});
