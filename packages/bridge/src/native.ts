import { BridgeError, Request, isMethod, methods } from './contract';
import type { EventData, EventName, Inbound, Method, Params, Result } from './contract';

export { PROTOCOL } from './contract';
export type { Params, Result } from './contract';

export type Handlers = { [M in Method]?: (params: Params<M>) => Promise<Result<M>> };

interface NativeBridgeOptions {
  /** 이 출처의 화면이 보낸 메시지만 받는다. */
  allowedOrigins: readonly string[];
  handlers: Handlers;
  inject(js: string): void;
}

const originOf = (url: string) => {
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
};

const parseJson = (json: string): unknown => {
  try {
    return JSON.parse(json);
  } catch {
    return undefined;
  }
};

/** 앱 쪽 창구. onMessage를 WebView의 onMessage에 연결한다. */
export function createNativeBridge({ allowedOrigins, handlers, inject }: NativeBridgeOptions) {
  const send = (message: Inbound) =>
    inject(`window.__bridge?.receive(${JSON.stringify(JSON.stringify(message))}); true;`);

  async function run(method: string, params: unknown): Promise<unknown> {
    const handler = isMethod(method) ? handlers[method] : undefined;
    if (!isMethod(method) || !handler) throw new BridgeError('UNSUPPORTED', method);
    const parsed = methods[method].params.safeParse(params);
    if (!parsed.success) throw new BridgeError('INVALID', method);
    // 같은 메서드의 스키마로 검사했으므로 입력 타입이 맞다.
    return (handler as (params: unknown) => Promise<unknown>)(parsed.data);
  }

  async function onMessage(event: { nativeEvent: { url: string; data: string } }) {
    const { url, data } = event.nativeEvent;
    const origin = originOf(url);
    if (origin === null || !allowedOrigins.includes(origin)) return;
    const request = Request.safeParse(parseJson(data));
    if (!request.success) return;
    const { id, method, params } = request.data;
    try {
      send({ kind: 'res', id, result: await run(method, params) });
    } catch (error) {
      // 앱 내부 오류의 원문은 웹에 넘기지 않는다.
      const { code, message } =
        error instanceof BridgeError ? error : new BridgeError('INTERNAL', 'native error');
      send({ kind: 'err', id, code, message });
    }
  }

  return {
    onMessage,
    emit: <E extends EventName>(name: E, data: EventData<E>) => send({ kind: 'evt', name, data }),
    capabilities: Object.keys(handlers),
  };
}
