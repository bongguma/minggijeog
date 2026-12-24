import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { expectSaved, openSample } from './fixtures';

const isPhone = () => test.info().project.name === 'phone';
const cell = (page: Page, name: string) =>
  page.getByRole('group', { name: '만다라트 9×9' }).getByRole('button', { name });

/** 폭에 맞는 방법으로 칸 하나를 고친다. */
async function write(page: Page, label: string, text: string, { stay = false } = {}) {
  await cell(page, label).first().click();
  if (stay && !isPhone()) await page.getByRole('textbox', { name: '중심 목표' }).focus();
  if (isPhone()) {
    await page.getByRole('button', { name: /^(적기|수정)$/ }).click();
    await page.getByRole('dialog').getByRole('textbox').fill(text);
    await page.getByRole('button', { name: '저장' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
  } else {
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.insertText(text);
    await page.keyboard.press('Enter');
  }
}

test('첫 화면에 81칸이 가로 스크롤 없이 모두 보인다', async ({ page }) => {
  await openSample(page);
  const cells = page.locator('[id^="cell-"]');
  await expect(cells).toHaveCount(81);
  for (const at of [0, 80]) await expect(cells.nth(at)).toBeInViewport({ ratio: 0.9 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('빈 만다라트에 목표와 항목을 적고 새로고침해도 남는다', async ({ page }) => {
  await page.goto('/');
  // 정가운데를 누르면 상세 화면으로 가고, 중심 목표는 거기서 적는다.
  await write(page, '중심 목표: 비어 있음', '하프 마라톤 완주', { stay: true });
  await expect(page.getByRole('heading', { name: '하프 마라톤 완주' })).toBeVisible();
  await page.getByRole('button', { name: '9×9 전체' }).click();
  await write(page, '세부 목표 1: 비어 있음', '근력');
  await expect(cell(page, '세부 목표 1: 근력')).toHaveCount(2);
  await write(page, '근력, 실천 항목 3: 비어 있음', '런지');
  await expect(page.getByText('1개 중 0개 완료')).toBeVisible();

  await expectSaved(page, '런지');
  await page.reload();
  await expect(page.getByRole('heading', { name: '하프 마라톤 완주' })).toBeVisible();
  await expect(cell(page, '근력, 실천 항목 3: 런지')).toBeVisible();
});

test('완료하면 진행률이 바뀌고, 실행 취소하면 돌아온다', async ({ page }) => {
  await openSample(page);
  await expect(page.getByText('63개 중 22개 완료')).toBeVisible();
  if (isPhone()) await page.getByRole('button', { name: '완료', exact: true }).click();
  else await cell(page, '10km 완주 완료').click();
  await expect(page.getByText('63개 중 23개 완료')).toBeVisible();
  await expect(cell(page, '실천 항목 4: 10km 완주, 완료')).toBeVisible();

  await expectSaved(page, '"text":"10km 완주","done":true');
  await page.reload();
  await expect(page.getByText('63개 중 23개 완료')).toBeVisible();

  await write(page, '실천 항목 4: 10km 완주, 완료', '');
  await expect(page.getByText('62개 중 22개 완료')).toBeVisible();
  await page.getByRole('button', { name: '실행 취소' }).click();
  await expect(page.getByText('63개 중 23개 완료')).toBeVisible();
});

test('주소의 블록을 고른 상태로 연다', async ({ page }) => {
  await openSample(page, '&block=2');
  await expect(page.locator('[aria-current="true"]')).toHaveAccessibleName('근력, 실천 항목 2: 플랭크 2분');
});

test('화살표로 칸을 옮기고, 가장자리에서 멈춘다', async ({ page }) => {
  await openSample(page, '&block=0');
  const current = page.locator('[aria-current="true"]');
  await current.focus();
  await page.keyboard.press('ArrowRight');
  await expect(current).toHaveAccessibleName('세부 목표 1: 달리기 거리');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(current).toHaveAccessibleName('속도와 페이스, 실천 항목 4: 10km 65분');
  for (let i = 0; i < 9; i++) await page.keyboard.press('ArrowUp');
  await expect(current).toHaveAccessibleName('속도와 페이스, 실천 항목 1: 내 평균 페이스 재기, 완료');
});

test('다른 탭에서 고친 내용이 바로 보인다', async ({ page, context }) => {
  await openSample(page);
  const other = await context.newPage();
  await other.goto(page.url());
  await write(other, '세부 목표 8: 대회 준비', '대회');
  await expect(cell(page, '세부 목표 8: 대회')).toHaveCount(2);
});

test('입력을 멈추면 저장 버튼 없이도 저장된다', async ({ page }) => {
  await openSample(page);
  await cell(page, '실천 항목 5: 12km 완주').click();
  if (isPhone()) await page.getByRole('button', { name: '수정' }).click();
  await expect(page.getByRole('textbox').and(page.locator(':focus'))).toHaveValue('12km 완주');
  await page.keyboard.press('End');
  await page.keyboard.insertText('하기');
  await expect(page.locator('[id="cell-0-action:0:4"]')).toHaveText('12km 완주하기');
  await expectSaved(page, '12km 완주하기');
  await page.reload();
  await expect(page.locator('[id="cell-0-action:0:4"]')).toHaveText('12km 완주하기');
});

test.describe('휴대폰 입력창', () => {
  test.beforeEach(() => test.skip(!isPhone(), '좁은 화면에만 있다'));

  test('뒤로가기는 입력창만 닫고, 옮긴 칸은 그대로 둔다', async ({ page }) => {
    await openSample(page, '&block=2');
    await page.getByRole('button', { name: '수정' }).click();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toHaveAccessibleName('근력, 실천 항목 3');
    await expect(page.getByRole('dialog').getByRole('textbox')).toHaveValue('런지 좌우 20개');
    await page.goBack();
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page.getByRole('region', { name: '고른 칸' })).toContainText('런지 좌우 20개');
    await expect(page).toHaveURL(/block=2/);
  });

  test('입력창을 연 채 새로고침하면 닫힌 화면으로 돌아온다', async ({ page }) => {
    await openSample(page);
    await page.getByRole('button', { name: '수정' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.reload();
    await expect(page.getByRole('region', { name: '고른 칸' })).toBeVisible();
    await expect(page.getByRole('dialog')).toBeHidden();
  });

  test('한글을 조합하는 Enter로는 칸을 옮기지 않는다', async ({ page }) => {
    await openSample(page);
    await page.getByRole('button', { name: '수정' }).click();
    const input = page.getByRole('dialog').getByRole('textbox');
    await input.dispatchEvent('keydown', { key: 'Enter', keyCode: 229, isComposing: true });
    await expect(page.getByRole('dialog')).toHaveAccessibleName('달리기 거리, 실천 항목 4');
  });
});
