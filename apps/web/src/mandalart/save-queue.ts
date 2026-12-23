import type { CellChange, Mandalart } from '@mandalart/core';

interface SaveQueueOptions {
  apply(changes: readonly CellChange[]): Promise<Mandalart>;
  /** 밀린 변경이 모두 저장됐을 때 */
  onSaved(mandalart: Mandalart): void;
  onFailed(): void;
}

/** 변경을 들어온 순서대로 하나씩 저장한다. 실패한 변경은 버리지 않고 다음 저장 때 함께 보낸다. */
export function createSaveQueue({ apply, onSaved, onFailed }: SaveQueueOptions) {
  let waiting: CellChange[] = [];
  let saving = false;

  async function flush() {
    if (saving || waiting.length === 0) return;
    saving = true;
    try {
      let saved: Mandalart | undefined;
      while (waiting.length > 0) {
        const batch = waiting;
        saved = await apply(batch);
        waiting = waiting.slice(batch.length);
      }
      if (saved) onSaved(saved);
    } catch {
      onFailed();
    } finally {
      saving = false;
    }
  }

  return {
    flush,
    push(changes: readonly CellChange[]) {
      waiting = [...waiting, ...changes];
      return flush();
    },
  };
}
