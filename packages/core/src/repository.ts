import type { CellChange, Mandalart } from './mandalart';

/** 화면이 아는 유일한 저장 창구. 브라우저, 앱, 나중의 동기화는 이 인터페이스 뒤에서만 바뀐다. */
export interface MandalartRepository {
  /** 최근에 고친 것부터 */
  list(): Promise<Mandalart[]>;
  get(id: string): Promise<Mandalart | null>;
  create(): Promise<Mandalart>;
  /** 저장된 최신 문서에 변경을 적용하고, 저장된 결과를 돌려준다. */
  apply(id: string, changes: readonly CellChange[]): Promise<Mandalart>;
  /** 다른 탭처럼 이 저장소 밖에서 바뀌었을 때 알린다. */
  subscribe(id: string, onExternalChange: () => void): () => void;
}
