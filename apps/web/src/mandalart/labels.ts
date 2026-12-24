import { parseCellKey, readCell } from '@mandalart/core';
import type { CellKey, Mandalart, Progress } from '@mandalart/core';

/** 칸의 종류와 번호. 빈 칸의 안내 글로도 쓴다. */
export function cellHint(key: CellKey): string {
  const ref = parseCellKey(key);
  if (ref.kind === 'core') return '중심 목표';
  if (ref.kind === 'goal') return `세부 목표 ${ref.goal + 1}`;
  return `실천 항목 ${ref.action + 1}`;
}

/** 실천 항목이면 속한 세부 목표, 아니면 칸의 종류 */
export function cellOwner(mandalart: Mandalart, key: CellKey): string {
  const ref = parseCellKey(key);
  if (ref.kind !== 'action') return cellHint(key);
  const goal: CellKey = `goal:${ref.goal}`;
  return readCell(mandalart, goal).text || cellHint(goal);
}

/** 화면 읽기 도구가 읽는 칸 이름. 위치, 내용, 완료 여부를 모두 담는다. */
export function cellLabel(mandalart: Mandalart, key: CellKey): string {
  const { text, done } = readCell(mandalart, key);
  const owner = parseCellKey(key).kind === 'action' ? `${cellOwner(mandalart, key)}, ` : '';
  return `${owner}${cellHint(key)}: ${text || '비어 있음'}${done ? ', 완료' : ''}`;
}

export const summaryText = ({ done, total }: Progress) =>
  total === 0 ? '아직 적어 둔 실천 항목이 없어요' : `${total}개 중 ${done}개 완료`;
