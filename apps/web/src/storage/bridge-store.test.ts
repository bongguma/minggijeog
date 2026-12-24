import { createNativeBridge } from '@mandalart/bridge/native';
import { createWebBridge } from '@mandalart/bridge/web';
import type { WebBridge } from '@mandalart/bridge/web';
import { createBridgeStore } from './bridge-store';
import { createDocumentRepository } from './document-repository';
import { testRepositoryContract } from './repository-contract';

const ORIGIN = 'https://app.example.com';

/** 앱 저장소 하나에 새 웹뷰를 붙인다. */
function openWebView(documents: Map<string, string>) {
  const native = createNativeBridge({
    allowedOrigins: [ORIGIN],
    handlers: {
      'store.get': async ({ key }) => documents.get(key) ?? null,
      'store.commit': async ({ entries }) => {
        entries.forEach(({ key, value }) => documents.set(key, value));
        return null;
      },
    },
    inject: (js) => new Function('window', js)({ __bridge: web }),
  });
  const web: WebBridge = createWebBridge({
    postMessage: (data) => void native.onMessage({ nativeEvent: { url: ORIGIN, data } }),
  });
  return createDocumentRepository(createBridgeStore(web));
}

testRepositoryContract(() => {
  const documents = new Map<string, string>();
  return { first: openWebView(documents), second: openWebView(documents) };
});
