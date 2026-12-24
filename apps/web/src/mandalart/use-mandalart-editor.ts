import { applyChanges, createId, invertEdit } from '@mandalart/core';
import type { CellEdit, CellKey, Mandalart } from '@mandalart/core';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useRef, useState } from 'react';
import { useRepository } from '@/storage/repository-context';
import { createSaveQueue } from './save-queue';
import { mandalartKey } from './use-mandalart';

const UNDO_LIMIT = 50;
/** 같은 칸을 이 시간 안에 이어서 고치면 실행 취소 한 번으로 묶는다. */
const MERGE_WINDOW_MS = 1500;

/** 만다라트를 고치는 유일한 길. 화면에 먼저 반영하고 저장은 뒤따라 한다. */
export function useMandalartEditor(id: string) {
  const getRepository = useRepository();
  const queryClient = useQueryClient();
  const [undoStack, setUndoStack] = useState<CellEdit[][]>([]);
  const [saveFailed, setSaveFailed] = useState(false);
  const lastTyped = useRef<{ cell: CellKey; at: number } | null>(null);

  const [queue] = useState(() =>
    createSaveQueue({
      apply: (changes) => getRepository().apply(id, changes),
      onSaved: (mandalart) => {
        queryClient.setQueryData(mandalartKey(id), mandalart);
        setSaveFailed(false);
      },
      onFailed: () => setSaveFailed(true),
    }),
  );

  const commit = useCallback(
    (edits: readonly CellEdit[]) => {
      const at = new Date().toISOString();
      const changes = edits.map((edit) => ({ ...edit, opId: createId(), mandalartId: id, at }));
      queryClient.setQueryData<Mandalart | null>(mandalartKey(id), (current) =>
        current ? applyChanges(current, changes) : current,
      );
      void queue.push(changes);
    },
    [id, queryClient, queue],
  );

  const edit = useCallback(
    (next: CellEdit) => {
      const before = queryClient.getQueryData<Mandalart | null>(mandalartKey(id));
      if (!before) return;
      const now = Date.now();
      const last = lastTyped.current;
      const continues =
        next.field === 'text' && last?.cell === next.cell && now - last.at < MERGE_WINDOW_MS;
      lastTyped.current = next.field === 'text' ? { cell: next.cell, at: now } : null;
      if (!continues) {
        const undo = invertEdit(before, next);
        setUndoStack((stack) => [...stack, undo].slice(-UNDO_LIMIT));
      }
      commit([next]);
    },
    [commit, id, queryClient],
  );

  const undo = () => {
    const last = undoStack.at(-1);
    if (!last) return;
    lastTyped.current = null;
    setUndoStack(undoStack.slice(0, -1));
    commit(last);
  };

  return { edit, undo, canUndo: undoStack.length > 0, saveFailed, retrySave: () => void queue.flush() };
}
