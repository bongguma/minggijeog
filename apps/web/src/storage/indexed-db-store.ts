import type { DocumentStore } from './document-store';

const STORE = 'documents';

function open(name: string): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(name, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function readAll(store: IDBObjectStore, keys: readonly string[], done: (values: (string | null)[]) => void) {
  const values: (string | null)[] = keys.map(() => null);
  if (keys.length === 0) return done(values);
  let left = keys.length;
  keys.forEach((key, i) => {
    const request: IDBRequest<unknown> = store.get(key);
    request.onsuccess = () => {
      if (typeof request.result === 'string') values[i] = request.result;
      left -= 1;
      if (left === 0) done(values);
    };
  });
}

export function createIndexedDbStore(name = 'mandalart'): DocumentStore {
  let opening: Promise<IDBDatabase> | undefined;
  const channel = new BroadcastChannel(name);

  const database = () => {
    opening ??= open(name).catch((error: unknown) => {
      opening = undefined; // 다음 시도에서 다시 연다
      throw error;
    });
    return opening;
  };

  return {
    async get(key) {
      const db = await database();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE);
        readAll(tx.objectStore(STORE), [key], ([value = null]) => resolve(value));
        tx.onabort = () => reject(tx.error);
      });
    },

    async update(keys, change) {
      const db = await database();
      const written = await new Promise<string[]>((resolve, reject) => {
        const tx = db.transaction(STORE, 'readwrite');
        const store = tx.objectStore(STORE);
        let documents: Record<string, string> = {};
        let failure: unknown;
        readAll(store, keys, (current) => {
          try {
            documents = change(current);
            Object.entries(documents).forEach(([key, value]) => store.put(value, key));
          } catch (error) {
            failure = error;
            tx.abort();
          }
        });
        tx.oncomplete = () => resolve(Object.keys(documents));
        tx.onabort = () => reject(failure ?? tx.error);
      });
      written.forEach((key) => channel.postMessage(key));
    },

    subscribe(onChange) {
      const listener = (event: MessageEvent<unknown>) => {
        if (typeof event.data === 'string') onChange(event.data);
      };
      channel.addEventListener('message', listener);
      return () => channel.removeEventListener('message', listener);
    },
  };
}
