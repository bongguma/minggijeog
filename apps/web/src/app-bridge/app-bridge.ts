import { PROTOCOL, createWebBridge } from '@mandalart/bridge/web';
import type { WebBridge } from '@mandalart/bridge/web';

declare global {
  interface Window {
    /** 앱의 웹뷰 안에서만 있다. */
    ReactNativeWebView?: { postMessage(json: string): void };
    /** 앱이 응답과 이벤트를 넣는 입구 */
    __bridge?: WebBridge;
  }
}

/** 앱 안에서는 브리지를, 브라우저와 서버에서는 null을 돌려준다. */
export function getAppBridge(): WebBridge | null {
  if (typeof window === 'undefined' || !window.ReactNativeWebView) return null;
  return (window.__bridge ??= createWebBridge(window.ReactNativeWebView));
}

/** 화면이 떴다고 앱에 알린다. 앱은 이때 시작 화면을 닫는다. */
export async function announceReady() {
  try {
    await getAppBridge()?.call('app.handshake', { protocol: PROTOCOL });
  } catch {
    // 앱이 응답하지 못하면 앱 쪽 제한 시간이 재시도 화면을 띄운다.
  }
}
