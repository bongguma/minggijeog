import { createWebBridge } from '@mandalart/bridge/web';
import { expect, test, vi } from 'vitest';
import type { Documents } from './documents';
import { createShellSession } from './shell-session';

const ORIGIN = 'https://app.example.com';

function start(documents: Promise<Documents>) {
  const onReady = vi.fn();
  const session = createShellSession({
    origin: ORIGIN,
    documents,
    app: { appVersion: '1.0.0', platform: 'ios' },
    inject: (js) => new Function('window', js)({ __bridge: web }),
    onReady,
  });
  const web = createWebBridge({
    postMessage: (data) => void session.onMessage({ nativeEvent: { url: ORIGIN, data } }),
  });
  return { session, web, onReady };
}

const emptyDocuments = (): Promise<Documents> =>
  Promise.resolve({ get: async () => null, commit: async () => {} });

test('웹이 준비를 알리면 앱 정보와 할 수 있는 일을 답한다', async () => {
  const { session, web, onReady } = start(emptyDocuments());
  expect(session.isReady()).toBe(false);
  const info = await web.call('app.handshake', { protocol: 1 });
  expect(info).toMatchObject({ appVersion: '1.0.0', platform: 'ios' });
  expect(info.capabilities).toContain('store.commit');
  expect(session.isReady()).toBe(true);
  expect(onReady).toHaveBeenCalledOnce();
});

test('웹에 닫을 것이 있을 때만 뒤로가기를 웹에 넘긴다', async () => {
  const { session, web } = start(emptyDocuments());
  const onBack = vi.fn();
  web.on('nav.back', onBack);
  expect(session.goBack()).toBe(false);
  await web.call('nav.setState', { canGoBack: true });
  expect(session.goBack()).toBe(true);
  expect(onBack).toHaveBeenCalledOnce();
});

test('저장소를 열지 못하면 저장했다고 답하지 않는다', async () => {
  const { web } = start(Promise.reject(new Error('disk full')));
  await expect(
    web.call('store.commit', { entries: [{ key: 'a', value: '1' }] }),
  ).rejects.toMatchObject({ code: 'INTERNAL' });
});
