import { expect, test } from 'vitest';
import { resolveWebUrl, routeUrl } from './web-url';

const ORIGIN = 'https://app.example.com';

test.each([
  [`${ORIGIN}/m/?id=1&detail=core`, 'webview'],
  ['https://example.com/', 'browser'],
  ['https://app.example.com.evil.com/', 'browser'],
  ['http://app.example.com/', 'block'],
  ['javascript:alert(1)', 'block'],
  ['intent://scan/#Intent;end', 'block'],
  ['file:///etc/hosts', 'block'],
  ['', 'block'],
] as const)('%s → %s', (url, expected) => {
  expect(routeUrl(url, ORIGIN)).toBe(expected);
});

test('주소가 없으면 개발에서는 로컬 서버를 열고, 출시 빌드에서는 멈춘다', () => {
  expect(resolveWebUrl(undefined, true)).toBe('http://localhost:3000/');
  expect(resolveWebUrl(ORIGIN, false)).toBe(`${ORIGIN}/`);
  expect(() => resolveWebUrl(undefined, false)).toThrow('EXPO_PUBLIC_WEB_URL');
});
