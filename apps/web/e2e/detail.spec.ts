import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { openSample } from './fixtures';

const isPhone = () => test.info().project.name === 'phone';
const board = (page: Page) => page.getByRole('group', { name: '만다라트 9×9' });
const detail = (page: Page) => page.getByRole('group', { name: '목표 크게 보기' });
const openCore = (page: Page) => board(page).getByRole('button', { name: /^중심 목표/ }).click();

test('정가운데를 누르면 상세 화면이 열리고, 뒤로가기 한 번이면 9×9로 돌아온다', async ({ page }) => {
  await openSample(page);
  await openCore(page);
  await expect(detail(page).getByRole('button')).toHaveCount(9);
  await expect(detail(page).getByRole('button', { name: '달리기 거리, 8개 중 4개 완료' })).toBeVisible();
  await expect(detail(page).getByRole('button', { name: '장비, 7개 중 3개 완료' })).toBeVisible();

  await detail(page).getByRole('button', { name: /근력/ }).click();
  await page.goBack();
  await expect(board(page)).toBeVisible();
  await expect(detail(page)).toBeHidden();
});

test('세부 목표를 누르면 상세 화면으로 가지 않는다', async ({ page }) => {
  await openSample(page);
  await board(page).getByRole('button', { name: /근력$/ }).first().click();
  await expect(board(page)).toBeVisible();
});

test('상세 화면에서 고친 세부 목표가 9×9 두 자리에 모두 보인다', async ({ page }) => {
  await openSample(page);
  await openCore(page);
  await detail(page).getByRole('button', { name: /식단/ }).click();
  if (isPhone()) {
    await page.getByRole('button', { name: '수정' }).click();
    await page.getByRole('dialog').getByRole('textbox').fill('영양');
    await page.getByRole('button', { name: '저장' }).click();
  } else {
    await expect(page.locator(':focus')).toHaveValue('식단');
    await page.locator(':focus').fill('영양');
  }
  await page.getByRole('button', { name: '9×9 전체' }).click();
  await expect(board(page).getByRole('button', { name: '세부 목표 4: 영양' })).toHaveCount(2);
});

test('상세 화면에서 새로고침해도 상세 화면이고, 9×9로 돌아올 수 있다', async ({ page }) => {
  await openSample(page);
  await openCore(page);
  await page.reload();
  await expect(detail(page)).toBeVisible();
  await page.getByRole('button', { name: '9×9 전체' }).click();
  await expect(board(page)).toBeVisible();
});

test('상세 주소로 바로 들어와도 9×9로 돌아올 수 있다', async ({ page }) => {
  await openSample(page, '&detail=core');
  await expect(detail(page)).toBeVisible();
  await page.getByRole('button', { name: '9×9 전체' }).click();
  await expect(board(page)).toBeVisible();
  await expect(page).not.toHaveURL(/detail/);
});

test('휴대폰 뒤로가기는 입력창, 상세 화면 순서로 닫는다', async ({ page }) => {
  test.skip(!isPhone(), '입력창은 좁은 화면에만 있다');
  await openSample(page);
  await openCore(page);
  await page.getByRole('button', { name: '수정' }).click();
  await page.goBack();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(detail(page)).toBeVisible();
  await page.goBack();
  await expect(board(page)).toBeVisible();
});

test('동작 줄이기를 켜면 열리는 움직임이 없다', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openSample(page);
  await openCore(page);
  await expect(detail(page)).toHaveCSS('animation-name', 'none');
});
