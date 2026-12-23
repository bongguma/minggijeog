import { applyChanges, createMandalart } from '@mandalart/core';
import type { CellChange } from '@mandalart/core';
import { expect, test, vi } from 'vitest';
import { createSaveQueue } from './save-queue';

const empty = createMandalart('m', '2026-01-01T00:00:00.000Z');
const goal = (slot: 0 | 1 | 2, value: string): CellChange => ({
  opId: value, mandalartId: 'm', at: empty.updatedAt, cell: `goal:${slot}`, field: 'text', value,
});

test('저장하는 동안 들어온 변경도 순서대로 모두 저장하고 한 번만 알린다', async () => {
  let stored = empty;
  const onSaved = vi.fn();
  const queue = createSaveQueue({
    apply: async (changes) => (stored = applyChanges(stored, changes)),
    onSaved,
    onFailed: vi.fn(),
  });
  const first = queue.push([goal(0, 'a')]);
  void queue.push([goal(1, 'b')]);
  void queue.push([goal(0, 'c')]);
  await first;
  expect(stored.goals.slice(0, 2)).toEqual(['c', 'b']);
  expect(onSaved).toHaveBeenCalledExactlyOnceWith(stored);
});

test('저장에 실패한 변경은 다시 시도할 때 함께 저장한다', async () => {
  let stored = empty;
  let broken = true;
  const onFailed = vi.fn();
  const queue = createSaveQueue({
    apply: async (changes) => {
      if (broken) throw new Error('저장 공간 부족');
      return (stored = applyChanges(stored, changes));
    },
    onSaved: vi.fn(),
    onFailed,
  });
  await queue.push([goal(0, 'a')]);
  expect(onFailed).toHaveBeenCalledOnce();
  broken = false;
  await queue.push([goal(1, 'b')]);
  expect(stored.goals.slice(0, 2)).toEqual(['a', 'b']);
});
