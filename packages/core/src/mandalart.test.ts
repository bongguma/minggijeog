import { expect, test } from 'vitest';
import { applyChanges, createId, createMandalart, invertEdit, isMandalart, progressOf, readCell } from './index';
import type { ActionKey, CellChange, CellKey } from './index';

const at = '2026-01-01T00:00:00.000Z';
const empty = createMandalart('m1', at);
const base = { opId: 'op', mandalartId: 'm1', at };
const text = (cell: CellKey, value: string): CellChange => ({ ...base, cell, field: 'text', value });
const done = (cell: ActionKey, value: boolean): CellChange => ({ ...base, cell, field: 'done', value });

test('중심 목표, 세부 목표, 실천 항목의 글을 고친다', () => {
  const next = applyChanges(empty, [text('core', '완주'), text('goal:2', '근력'), text('action:2:5', '코어')]);
  expect(readCell(next, 'core').text).toBe('완주');
  expect(readCell(next, 'goal:2').text).toBe('근력');
  expect(readCell(next, 'action:2:5').text).toBe('코어');
  expect(readCell(empty, 'core').text).toBe('');
});

test('글의 앞뒤 공백을 지우고 30자까지만 남긴다', () => {
  expect(readCell(applyChanges(empty, [text('core', '  완주 ')]), 'core').text).toBe('완주');
  expect(readCell(applyChanges(empty, [text('core', '가'.repeat(31))]), 'core').text).toHaveLength(30);
});

test('완료는 글이 있는 칸에만 남고, 글을 비우면 사라진다', () => {
  expect(readCell(applyChanges(empty, [done('action:0:0', true)]), 'action:0:0').done).toBe(false);

  const checked = applyChanges(empty, [text('action:0:0', '3km'), done('action:0:0', true)]);
  expect(readCell(checked, 'action:0:0').done).toBe(true);
  expect(readCell(applyChanges(checked, [text('action:0:0', '5km')]), 'action:0:0').done).toBe(true);

  const cleared = applyChanges(checked, [text('action:0:0', '   '), text('action:0:0', '5km')]);
  expect(readCell(cleared, 'action:0:0')).toEqual({ text: '5km', done: false });
});

test('같은 변경을 두 번 적용해도 결과가 같다', () => {
  const changes = [text('action:1:1', '스쿼트'), done('action:1:1', true)];
  const once = applyChanges(empty, changes);
  expect(applyChanges(once, changes)).toEqual(once);
});

test('다른 만다라트의 변경은 무시한다', () => {
  expect(applyChanges(empty, [{ ...text('core', '완주'), mandalartId: 'm2' }])).toEqual(empty);
});

test('진행률은 글이 있는 항목만 센다', () => {
  expect(progressOf(empty, 'core')).toEqual({ done: 0, total: 0, percent: 0 });

  const some = applyChanges(empty, [
    text('action:0:0', 'a'), text('action:0:1', 'b'), text('action:3:0', 'c'), done('action:0:0', true),
  ]);
  expect(progressOf(some, 'core')).toEqual({ done: 1, total: 3, percent: 33 });
  expect(progressOf(some, 0)).toEqual({ done: 1, total: 2, percent: 50 });
  expect(progressOf(some, 3)).toEqual({ done: 0, total: 1, percent: 0 });

  const all = applyChanges(some, [done('action:0:1', true), done('action:3:0', true)]);
  expect(progressOf(all, 'core').percent).toBe(100);
});

test('되돌리면 고치기 전과 같고, 글을 비워 사라진 완료 표시도 돌아온다', () => {
  const before = applyChanges(empty, [text('action:0:0', '3km'), done('action:0:0', true)]);
  const edits = [text('action:0:0', ''), text('action:0:0', '5km'), done('action:0:0', false), text('core', '완주')];
  for (const edit of edits) {
    const undo = invertEdit(before, edit).map((inverse) => ({ ...base, ...inverse }));
    expect(applyChanges(applyChanges(before, [edit]), undo)).toEqual(before);
  }
});

test('저장된 값의 모양을 검사한다', () => {
  expect(isMandalart(JSON.parse(JSON.stringify(empty)))).toBe(true);
  expect(isMandalart({ ...empty, schemaVersion: 2 })).toBe(false);
  expect(isMandalart({ ...empty, goals: ['하나'] })).toBe(false);
  expect(isMandalart(null)).toBe(false);
});

test('UUID v4 형식의 id를 만든다', () => {
  expect(createId()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  expect(createId()).not.toBe(createId());
});
