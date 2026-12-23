import type { WebBridge } from '@mandalart/bridge/web';
import type { DocumentStore } from './document-store';

/** 앱의 네이티브 저장소를 브리지로 쓴다. 웹뷰가 하나뿐이라 밖에서 바뀌는 일이 없다. */
export function createBridgeStore(bridge: WebBridge): DocumentStore {
  const get = (key: string) => bridge.call('store.get', { key });
  let last: Promise<unknown> = Promise.resolve();

  return {
    get,

    update(keys, change) {
      // 읽기와 쓰기가 따로 오가므로, 앞선 update가 끝난 뒤에 시작해 서로 덮어쓰지 않게 한다.
      const run = async () => {
        const documents = change(await Promise.all(keys.map(get)));
        const entries = Object.entries(documents).map(([key, value]) => ({ key, value }));
        await bridge.call('store.commit', { entries });
      };
      const result = last.then(run, run);
      last = result;
      return result;
    },

    subscribe: () => () => {},
  };
}
