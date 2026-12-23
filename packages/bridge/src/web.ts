import { BridgeError, Inbound, events, isEventName, methods } from './contract';
import type { EventData, EventName, Method, Params, Result } from './contract';

export { BridgeError, PROTOCOL } from './contract';

type Port = { postMessage(json: string): void };
type Pending = {
  method: Method;
  resolve(value: unknown): void;
  reject(error: Error): void;
  timer: ReturnType<typeof setTimeout>;
};

export type WebBridge = ReturnType<typeof createWebBridge>;

/** 웹 쪽 창구. port는 앱이 넣어 주는 window.ReactNativeWebView다. */
export function createWebBridge(port: Port) {
  const pending = new Map<string, Pending>();
  const listeners = new Map<string, Set<(data: unknown) => void>>();
  let sent = 0;

  function call<M extends Method>(method: M, params: Params<M>, timeoutMs = 5_000): Promise<Result<M>> {
    return new Promise((resolve, reject) => {
      const id = `${Date.now()}-${++sent}`;
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new BridgeError('TIMEOUT', method));
      }, timeoutMs);
      // receive가 이 메서드의 결과 스키마로 검사한 값만 넘긴다.
      pending.set(id, { method, resolve: resolve as (value: unknown) => void, reject, timer });
      port.postMessage(JSON.stringify({ kind: 'req', id, method, params }));
    });
  }

  function on<E extends EventName>(name: E, listener: (data: EventData<E>) => void) {
    const registered = listener as (data: unknown) => void;
    const set = listeners.get(name) ?? new Set();
    listeners.set(name, set.add(registered));
    return () => void set.delete(registered);
  }

  /** 앱이 injectJavaScript로 부르는 유일한 입구 */
  function receive(json: string) {
    const message = Inbound.parse(JSON.parse(json));
    if (message.kind === 'evt') {
      if (!isEventName(message.name)) return; // 새 앱이 보낸 모르는 이벤트
      const data = events[message.name].parse(message.data);
      listeners.get(message.name)?.forEach((listener) => listener(data));
      return;
    }
    const request = pending.get(message.id);
    if (!request) return;
    pending.delete(message.id);
    clearTimeout(request.timer);
    if (message.kind === 'err') return request.reject(new BridgeError(message.code, message.message));
    const result = methods[request.method].result.safeParse(message.result);
    if (result.success) request.resolve(result.data);
    else request.reject(new BridgeError('INVALID', request.method));
  }

  return { call, on, receive };
}
