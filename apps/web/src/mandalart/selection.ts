import { BLOCKS, SLOTS, blockCells, readCell } from '@mandalart/core';
import type { BlockId, CellKey, Mandalart } from '@mandalart/core';

/** 고른 칸. 세부 목표는 화면에 두 번 나오므로 어느 블록에서 골랐는지도 안다. */
export interface Selection {
  block: BlockId;
  cell: CellKey;
}

export const centerOf = (block: BlockId): CellKey => (block === 'core' ? 'core' : `goal:${block}`);

/** 패널과 "다음 칸"이 따르는 순서. 블록의 가운데가 먼저다. */
export const editOrder = (block: BlockId): CellKey[] => {
  const center = centerOf(block);
  return [center, ...blockCells(block).filter((cell) => cell !== center)];
};

function firstTodo(mandalart: Mandalart, block: BlockId): Selection | null {
  if (block === 'core') return null;
  const cell = editOrder(block)
    .slice(1)
    .find((key) => {
      const { text, done } = readCell(mandalart, key);
      return text !== '' && !done;
    });
  return cell ? { block, cell } : null;
}

/** 처음 고를 칸. 주소에 블록이 있으면 그 블록에서, 없으면 전체에서 끝내지 않은 첫 항목이다. */
export function initialSelection(mandalart: Mandalart, blockParam: string | null): Selection {
  const block = BLOCKS.find((id) => String(id) === blockParam);
  if (block !== undefined) return firstTodo(mandalart, block) ?? { block, cell: centerOf(block) };
  for (const slot of SLOTS) {
    const todo = firstTodo(mandalart, slot);
    if (todo) return todo;
  }
  return { block: 'core', cell: 'core' };
}
