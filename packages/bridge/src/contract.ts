import * as z from 'zod';

/** 메시지 형태 자체가 바뀔 때만 올린다. 메서드를 더하는 것은 capabilities로 알린다. */
export const PROTOCOL = 1;

/**
 * 웹 → 앱 요청. 새 웹이 옛 앱에서도 돌아야 하므로 이미 출시한 메서드의 의미는 바꾸지 않는다.
 * 필수 입력이 바뀌면 store.commit2처럼 새 메서드를 만든다.
 */
export const methods = {
  /** 화면이 뜬 직후 한 번. 앱은 이 요청을 받으면 시작 화면을 닫는다. */
  'app.handshake': {
    params: z.object({ protocol: z.number() }),
    result: z.object({
      protocol: z.number(),
      appVersion: z.string(),
      platform: z.enum(['ios', 'android']),
      capabilities: z.array(z.string()),
    }),
  },
  /** Android 뒤로가기를 웹이 처리할지, 앱에서 나갈지 정한다. */
  'nav.setState': { params: z.object({ canGoBack: z.boolean() }), result: z.null() },
  'store.get': { params: z.object({ key: z.string() }), result: z.string().nullable() },
  /** 여러 문서를 한 트랜잭션으로 저장한다. */
  'store.commit': {
    params: z.object({ entries: z.array(z.object({ key: z.string(), value: z.string() })) }),
    result: z.null(),
  },
} as const;

/** 앱 → 웹 이벤트. 응답이 없다. */
export const events = {
  'nav.back': z.null(),
} as const;

export type Method = keyof typeof methods;
export type Params<M extends Method> = z.input<(typeof methods)[M]['params']>;
export type Result<M extends Method> = z.output<(typeof methods)[M]['result']>;
export type EventName = keyof typeof events;
export type EventData<E extends EventName> = z.output<(typeof events)[E]>;

export const isMethod = (name: string): name is Method => Object.hasOwn(methods, name);
export const isEventName = (name: string): name is EventName => Object.hasOwn(events, name);

export const ErrorCode = z.enum(['UNSUPPORTED', 'INVALID', 'TIMEOUT', 'INTERNAL']);

export const Request = z.object({
  kind: z.literal('req'),
  id: z.string(),
  method: z.string(),
  params: z.unknown(),
});

export const Inbound = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('res'), id: z.string(), result: z.unknown() }),
  z.object({ kind: z.literal('err'), id: z.string(), code: ErrorCode, message: z.string() }),
  z.object({ kind: z.literal('evt'), name: z.string(), data: z.unknown() }),
]);
export type Inbound = z.infer<typeof Inbound>;

export class BridgeError extends Error {
  constructor(
    readonly code: z.infer<typeof ErrorCode>,
    message: string,
  ) {
    super(message);
  }
}
