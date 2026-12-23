import { expect, test } from 'vitest';
import { BLOCKS, blockCells, homeBlock } from './index';

test('9×9는 81칸이고, 세부 목표 8개만 두 번 나온다', () => {
  const cells = BLOCKS.flatMap(blockCells);
  expect(cells).toHaveLength(81);
  expect(new Set(cells).size).toBe(73);
  expect(cells.filter((cell) => cell === 'goal:3')).toHaveLength(2);
});

test('정가운데 칸은 중심 목표이고, 세부 목표는 자기 블록과 같은 자리에 놓인다', () => {
  expect(BLOCKS[4]).toBe('core');
  expect(blockCells('core')).toEqual([
    'goal:0', 'goal:1', 'goal:2',
    'goal:3', 'core', 'goal:4',
    'goal:5', 'goal:6', 'goal:7',
  ]);
  expect(BLOCKS[5]).toBe(4);
  expect(blockCells(4)[4]).toBe('goal:4');
});

test('칸이 속한 블록을 찾는다', () => {
  expect(homeBlock('core')).toBe('core');
  expect(homeBlock('goal:6')).toBe(6);
  expect(homeBlock('action:2:7')).toBe(2);
});
