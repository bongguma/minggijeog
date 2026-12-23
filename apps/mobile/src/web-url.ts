/** 앱이 여는 웹 주소. 출시 빌드에서 빠뜨리면 빈 화면 대신 바로 알 수 있게 멈춘다. */
export function resolveWebUrl(configured: string | undefined, isDev: boolean): string {
  if (configured) return new URL(configured).href;
  if (isDev) return 'http://localhost:3000/';
  throw new Error('EXPO_PUBLIC_WEB_URL이 필요합니다.');
}

/** 우리 화면만 웹뷰에서 열고, 다른 https 주소는 시스템 브라우저로 보내고, 나머지는 막는다. */
export function routeUrl(url: string, webOrigin: string): 'webview' | 'browser' | 'block' {
  try {
    const { origin, protocol } = new URL(url);
    if (origin === webOrigin) return 'webview';
    return protocol === 'https:' ? 'browser' : 'block';
  } catch {
    return 'block';
  }
}
