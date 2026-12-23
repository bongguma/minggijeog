/**
 * 문자열 문서를 키로 저장하는 가장 작은 창구. 만다라트 규칙은 모른다.
 * 환경마다 이 인터페이스만 구현하면 createDocumentRepository를 그대로 쓴다.
 */
export interface DocumentStore {
  get(key: string): Promise<string | null>;
  /** keys를 읽고 change가 돌려준 문서를 쓰는 일을 끊기지 않는 한 번의 작업으로 한다. */
  update(
    keys: readonly string[],
    change: (current: (string | null)[]) => Record<string, string>,
  ): Promise<void>;
  /** 다른 탭처럼 이 저장소 객체 밖에서 바뀐 키를 알린다. */
  subscribe(onChange: (key: string) => void): () => void;
}
