import { createNativeBridge } from '@mandalart/bridge/native';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

/** 웹뷰 셸이 하는 일을 흉내 낸다. 브리지는 앱과 같은 코드이고, 저장소만 메모리다. */
async function attachApp(page: Page, origin: string) {
  const documents = new Map<string, string>();
  const app = { canGoBack: false, handshakes: 0, documents };
  const bridge = createNativeBridge({
    allowedOrigins: [origin],
    inject: (js) => void page.evaluate(js).catch(() => {}),
    handlers: {
      'app.handshake': async ({ protocol }) => {
        app.handshakes += 1;
        return { protocol, appVersion: '1.0.0', platform: 'android', capabilities: [] };
      },
      'nav.setState': async ({ canGoBack }) => {
        app.canGoBack = canGoBack;
        return null;
      },
      'store.get': async ({ key }) => documents.get(key) ?? null,
      'store.commit': async ({ entries }) => {
        entries.forEach(({ key, value }) => documents.set(key, value));
        return null;
      },
    },
  });
  await page.exposeFunction('postToNative', (data: string) =>
    bridge.onMessage({ nativeEvent: { url: page.url(), data } }),
  );
  await page.addInitScript(() => {
    const { postToNative } = window as unknown as { postToNative(json: string): void };
    window.ReactNativeWebView = { postMessage: (json) => postToNative(json) };
  });
  return { ...bridge, app };
}

test('앱에서는 네이티브 저장소에 저장하고, 웹 저장소를 쓰지 않는다', async ({ page, baseURL }) => {
  const { app } = await attachApp(page, baseURL!);
  const outside: string[] = [];
  page.on('request', (request) => {
    if (!request.url().startsWith(baseURL!)) outside.push(request.url());
  });

  await page.goto('/');
  await page.getByRole('button', { name: /^중심 목표/ }).click();
  await page.getByRole('button', { name: '적기' }).click();
  await page.getByRole('dialog').getByRole('textbox').fill('하프 마라톤');
  await page.getByRole('button', { name: '저장' }).click();
  await expect.poll(() => [...app.documents.values()].join()).toContain('하프 마라톤');

  await page.goto('/');
  await expect(page.getByRole('heading', { name: '하프 마라톤' })).toBeVisible();
  expect(await page.evaluate(() => indexedDB.databases())).toEqual([]);
  expect(app.handshakes).toBeGreaterThan(0);
  expect(outside).toEqual([]);
});

test('Android 뒤로가기는 입력창, 상세 화면을 닫고 그다음 앱에서 나간다', async ({ page, baseURL }) => {
  const { app, emit } = await attachApp(page, baseURL!);
  await page.goto('/');
  await page.getByRole('button', { name: /^중심 목표/ }).click();
  await page.getByRole('button', { name: '적기' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect.poll(() => app.canGoBack).toBe(true);

  emit('nav.back', null);
  await expect(page.getByRole('dialog')).toBeHidden();
  expect(app.canGoBack).toBe(true);

  emit('nav.back', null);
  await expect(page.getByRole('group', { name: '만다라트 9×9' })).toBeVisible();
  await expect.poll(() => app.canGoBack).toBe(false);
});

test('화면이 뜬 뒤에는 연결이 끊겨도 상세 화면을 열고 고칠 수 있다', async ({ page, context, baseURL }) => {
  const { app } = await attachApp(page, baseURL!);
  await page.goto('/');
  await expect(page.getByRole('group', { name: '만다라트 9×9' })).toBeVisible();
  await page.waitForLoadState('networkidle');
  await context.setOffline(true);
  await page.getByRole('button', { name: /^중심 목표/ }).click();
  await page.getByRole('button', { name: '적기' }).click();
  await page.getByRole('dialog').getByRole('textbox').fill('오프라인');
  await page.goBack();
  await expect(page.getByRole('heading', { name: '오프라인' })).toBeVisible();
  await expect.poll(() => [...app.documents.values()].join()).toContain('오프라인');
});
