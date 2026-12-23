import { PROTOCOL, createNativeBridge } from '@mandalart/bridge/native';
import type { Result } from '@mandalart/bridge/native';
import type { Documents } from './documents';

interface ShellSessionOptions {
  origin: string;
  documents: Promise<Documents>;
  app: Pick<Result<'app.handshake'>, 'appVersion' | 'platform'>;
  inject(js: string): void;
  onReady(): void;
}

/** 웹뷰 하나와 주고받는 동안의 상태. 화면을 다시 그릴 일이 없어 React 밖에 둔다. */
export function createShellSession({ origin, documents, app, inject, onReady }: ShellSessionOptions) {
  let ready = false;
  let canGoBack = false;
  // 열지 못한 이유는 store 요청마다 INTERNAL로 전한다. 요청 전에 경고로 뜨지 않게만 한다.
  documents.catch(() => {});

  const bridge = createNativeBridge({
    allowedOrigins: [origin],
    inject,
    handlers: {
      'app.handshake': async () => {
        ready = true;
        onReady();
        return { ...app, protocol: PROTOCOL, capabilities: bridge.capabilities };
      },
      'nav.setState': async (state) => {
        canGoBack = state.canGoBack;
        return null;
      },
      'store.get': async ({ key }) => (await documents).get(key),
      'store.commit': async ({ entries }) => {
        await (await documents).commit(entries);
        return null;
      },
    },
  });

  return {
    onMessage: bridge.onMessage,
    isReady: () => ready,
    /** 웹이 뒤로가기를 맡으면 true, 앱에서 나가도 되면 false */
    goBack() {
      if (canGoBack) bridge.emit('nav.back', null);
      return canGoBack;
    },
  };
}
