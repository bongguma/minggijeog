import { SLOTS, isActionKey, parseCellKey } from './cell';
import type { ActionKey, BlockId, CellKey } from './cell';

export const MAX_TEXT_LENGTH = 30;

export interface Action {
  text: string;
  done: boolean;
}

export interface Mandalart {
  schemaVersion: 1;
  id: string;
  core: string;
  /** 길이 8 */
  goals: string[];
  /** 8 × 8. 바깥 순서는 goals와 같다. */
  actions: Action[][];
  updatedAt: string;
}

/** 칸 하나를 어떻게 바꾸는지. */
export type CellEdit =
  | { cell: CellKey; field: 'text'; value: string }
  | { cell: ActionKey; field: 'done'; value: boolean };

/** 모든 변경은 이 형태로 저장한다. 저장소, 위젯, 서버가 같은 타입을 쓴다. */
export type CellChange = { opId: string; mandalartId: string; at: string } & CellEdit;

export interface Progress {
  done: number;
  /** 글이 있는 실천 항목 수 */
  total: number;
  percent: number;
}

export function createMandalart(id: string, at: string): Mandalart {
  return {
    schemaVersion: 1,
    id,
    core: '',
    goals: SLOTS.map(() => ''),
    actions: SLOTS.map(() => SLOTS.map(() => ({ text: '', done: false }))),
    updatedAt: at,
  };
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;
const isEight = (value: unknown): value is unknown[] =>
  Array.isArray(value) && value.length === SLOTS.length;
const isAction = (value: unknown): value is Action =>
  isRecord(value) && typeof value.text === 'string' && typeof value.done === 'boolean';

/** 저장소에서 읽은 값을 검사한다. 모양이 다르면 false이고, 호출한 쪽이 덮어쓰지 않아야 한다. */
export function isMandalart(value: unknown): value is Mandalart {
  return (
    isRecord(value) &&
    value.schemaVersion === 1 &&
    typeof value.id === 'string' &&
    typeof value.core === 'string' &&
    typeof value.updatedAt === 'string' &&
    isEight(value.goals) &&
    value.goals.every((goal) => typeof goal === 'string') &&
    isEight(value.actions) &&
    value.actions.every((row) => isEight(row) && row.every(isAction))
  );
}

/** 칸의 글과 완료 여부. 중심 목표와 세부 목표의 done은 항상 false다. */
export function readCell(mandalart: Mandalart, key: CellKey): Action {
  const ref = parseCellKey(key);
  if (ref.kind === 'core') return { text: mandalart.core, done: false };
  if (ref.kind === 'goal') return { text: mandalart.goals[ref.goal] ?? '', done: false };
  return mandalart.actions[ref.goal]?.[ref.action] ?? { text: '', done: false };
}

function writeAction(mandalart: Mandalart, key: CellKey, next: Action): Mandalart {
  const ref = parseCellKey(key);
  if (ref.kind !== 'action') return mandalart;
  const actions = mandalart.actions.map((row, goal) =>
    goal === ref.goal ? row.map((action, slot) => (slot === ref.action ? next : action)) : row,
  );
  return { ...mandalart, actions };
}

function writeText(mandalart: Mandalart, key: CellKey, value: string): Mandalart {
  const text = value.trim().slice(0, MAX_TEXT_LENGTH);
  const ref = parseCellKey(key);
  if (ref.kind === 'core') return { ...mandalart, core: text };
  if (ref.kind === 'goal') {
    return { ...mandalart, goals: mandalart.goals.map((goal, i) => (i === ref.goal ? text : goal)) };
  }
  return writeAction(mandalart, key, { text, done: text !== '' && readCell(mandalart, key).done });
}

/**
 * 변경을 순서대로 적용한 새 만다라트를 돌려준다. 다른 만다라트의 변경은 무시한다.
 * 글을 비우면 완료 표시도 사라지고, 글이 없는 칸은 완료할 수 없다.
 */
export function applyChanges(mandalart: Mandalart, changes: readonly CellChange[]): Mandalart {
  return changes.reduce((current, change) => {
    if (change.mandalartId !== current.id) return current;
    const cell = readCell(current, change.cell);
    if (change.field === 'done' && cell.text === '') return current;
    const next =
      change.field === 'text'
        ? writeText(current, change.cell, change.value)
        : writeAction(current, change.cell, { ...cell, done: change.value });
    return { ...next, updatedAt: change.at };
  }, mandalart);
}

/** 블록을 주면 그 세부 목표의, 'core'를 주면 전체의 진행률이다. */
export function progressOf(mandalart: Mandalart, block: BlockId): Progress {
  const actions = block === 'core' ? mandalart.actions.flat() : (mandalart.actions[block] ?? []);
  const total = actions.filter((action) => action.text !== '').length;
  const done = actions.filter((action) => action.done).length;
  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}

/** edit을 적용하기 전으로 되돌리는 변경. 글을 비워 사라질 완료 표시도 되살린다. */
export function invertEdit(before: Mandalart, edit: CellEdit): CellEdit[] {
  const { text, done } = readCell(before, edit.cell);
  if (edit.field === 'done') return [{ ...edit, value: done }];
  const restored: CellEdit[] = [{ ...edit, value: text }];
  if (done && isActionKey(edit.cell)) restored.push({ cell: edit.cell, field: 'done', value: true });
  return restored;
}
