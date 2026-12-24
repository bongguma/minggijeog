import { afterEach, expect, test, vi } from 'vitest';
import { createNativeBridge } from './native';
import type { Handlers } from './native';
import { createWebBridge } from './web';

const ORIGIN = 'https://app.example.com';

/** 웹과 앱을 메모리에서 잇는다. inject된 코드는 실제 앱처럼 window.__bridge로 들어간다. */
function connect(handlers: Handlers, url = `${ORIGIN}/m/`) {
  const native = createNativeBridge({
    allowedOrigins: [ORIGIN],
    handlers,
    inject: (js) => new Function('window', js)({ __bridge: web }),
  });
  const web = createWebBridge({
    postMessage: (data) => void native.onMessage({ nativeEvent: { url, data } }),
  });
  return { web, native };
}

afterEach(() => vi.useRealTimers());

test('따옴표, 줄바꿈, 이모지가 든 글을 그대로 주고받는다', async () => {
  const text = `"따옴표" \\ '\n\u2028 </script> 🏃`;
  const saved = new Map<string, string>();
  const { web } = connect({
    'store.commit': async ({ entries }) => {
      entries.forEach(({ key, value }) => saved.set(key, value));
      return null;
    },
    'store.get': async ({ key }) => saved.get(key) ?? null,
  });
  await web.call('store.commit', { entries: [{ key: 'a', value: text }] });
  expect(await web.call('store.get', { key: 'a' })).toBe(text);
});

test('앱이 모르는 메서드는 UNSUPPORTED로 거절한다', async () => {
  const { web } = connect({});
  await expect(web.call('store.get', { key: 'a' })).rejects.toMatchObject({ code: 'UNSUPPORTED' });
});

test('입력이나 결과의 모양이 다르면 INVALID로 거절한다', async () => {
  const { web } = connect({ 'store.get': async () => 1 as never });
  await expect(web.call('store.get', {} as never)).rejects.toMatchObject({ code: 'INVALID' });
  await expect(web.call('store.get', { key: 'a' })).rejects.toMatchObject({ code: 'INVALID' });
});

test('앱 내부 오류의 원문은 웹에 넘기지 않는다', async () => {
  const { web } = connect({
    'store.get': async () => {
      throw new Error('/data/user/0/secret.db');
    },
  });
  await expect(web.call('store.get', { key: 'a' })).rejects.toMatchObject({
    code: 'INTERNAL',
    message: 'native error',
  });
});

test.each(['https://evil.example.com/', 'https://app.example.com.evil.com/', 'about:blank', ''])(
  '허용하지 않은 출처(%s)의 요청은 실행하지 않는다',
  async (url) => {
    vi.useFakeTimers();
    const get = vi.fn(async () => null);
    const { web } = connect({ 'store.get': get }, url);
    const rejected = expect(web.call('store.get', { key: 'a' })).rejects.toMatchObject({ code: 'TIMEOUT' });
    await vi.advanceTimersByTimeAsync(5_000);
    await rejected;
    expect(get).not.toHaveBeenCalled();
  },
);

test('JSON이 아니거나 형식이 다른 메시지는 무시한다', async () => {
  const inject = vi.fn();
  const native = createNativeBridge({ allowedOrigins: [ORIGIN], handlers: {}, inject });
  for (const data of ['{', '1', '{"kind":"req"}']) await native.onMessage({ nativeEvent: { url: ORIGIN, data } });
  expect(inject).not.toHaveBeenCalled();
});

test('앱 이벤트를 듣고, 그만 들을 수 있다', () => {
  const { web, native } = connect({});
  const onBack = vi.fn();
  const stop = web.on('nav.back', onBack);
  native.emit('nav.back', null);
  expect(onBack).toHaveBeenCalledOnce();
  stop();
  native.emit('nav.back', null);
  expect(onBack).toHaveBeenCalledOnce();
});

test('새 앱이 보낸 모르는 이벤트는 무시한다', () => {
  const { web } = connect({});
  expect(() => web.receive('{"kind":"evt","name":"future.event","data":1}')).not.toThrow();
});
