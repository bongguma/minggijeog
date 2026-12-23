import { BLOCKS, blockCells, isActionKey, readCell } from '@mandalart/core';
import type { ActionKey, Mandalart } from '@mandalart/core';
import { memo } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';
import styles from './board.module.css';
import { CheckBox, CheckMark } from './icons';
import { cellHint, cellLabel } from './labels';
import type { Selection } from './selection';
import type { boardMetrics } from './use-viewport';

const ARROWS: Record<string, [row: number, column: number] | undefined> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

/** 81칸을 줄 단위로 센 자리. 화살표 이동에 쓴다. */
function cellAt(row: number, column: number): Selection | null {
  const block = BLOCKS[Math.floor(row / 3) * 3 + Math.floor(column / 3)];
  if (block === undefined || row < 0 || row > 8 || column < 0 || column > 8) return null;
  const cell = blockCells(block)[(row % 3) * 3 + (column % 3)];
  return cell ? { block, cell } : null;
}

const domId = ({ block, cell }: Selection) => `cell-${block}-${cell}`;

export const focusBoardCell = (selection: Selection) =>
  document.getElementById(domId(selection))?.focus({ preventScroll: true });

interface BoardProps {
  mandalart: Mandalart;
  selection: Selection;
  metrics: ReturnType<typeof boardMetrics>;
  wide: boolean;
  /** 화살표로 옮겨 고르기만 할 때 */
  onSelect: (selection: Selection) => void;
  /** 누르거나 Enter를 칠 때 */
  onPick: (selection: Selection) => void;
  onToggle: (cell: ActionKey) => void;
}

export function Board({ mandalart, selection, metrics, wide, onSelect, onPick, onToggle }: BoardProps) {
  const moveFocus = (event: KeyboardEvent) => {
    const step = ARROWS[event.key];
    if (!step) return;
    event.preventDefault();
    const blockAt = BLOCKS.indexOf(selection.block);
    const at = blockCells(selection.block).indexOf(selection.cell);
    const next = cellAt(
      Math.floor(blockAt / 3) * 3 + Math.floor(at / 3) + step[0],
      (blockAt % 3) * 3 + (at % 3) + step[1],
    );
    if (!next) return;
    onSelect(next);
    document.getElementById(domId(next))?.focus();
  };

  const style: CSSProperties & Record<`--${string}`, string | number> = {
    '--cell-height': `${metrics.cellHeight}px`,
    '--lines': metrics.lines,
    '--done-lines': metrics.doneLines,
  };

  return (
    <div
      role="group"
      aria-label="만다라트 9×9"
      className={`${styles.board} ${wide ? styles.wide : ''} ${metrics.small ? styles.small : ''}`}
      style={style}
      onKeyDown={moveFocus}
    >
      {BLOCKS.map((block) => (
        <div key={block} className={styles.block}>
          {blockCells(block).map((cell) => {
            const { text, done } = readCell(mandalart, cell);
            return (
              <BoardCell
                key={cell}
                block={block}
                cell={cell}
                text={text}
                done={done}
                label={cellLabel(mandalart, cell) + (cell === 'core' ? ', 크게 보기' : '')}
                selected={selection.block === block && selection.cell === cell}
                checkable={wide}
                onPick={onPick}
                onToggle={onToggle}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

interface BoardCellProps extends Selection {
  text: string;
  done: boolean;
  label: string;
  selected: boolean;
  checkable: boolean;
  onPick: BoardProps['onPick'];
  onToggle: BoardProps['onToggle'];
}

// 값만 받아서, 한 칸을 고치면 그 칸과 이어진 칸만 다시 그린다.
const BoardCell = memo(function BoardCell(props: BoardCellProps) {
  const { block, cell, text, done, label, selected, checkable, onPick, onToggle } = props;
  const isAction = isActionKey(cell);
  const tone = cell === 'core' ? styles.goal : isAction ? (done ? styles.done : styles.todo) : styles.area;
  return (
    <div className={`${styles.cell} ${tone} ${selected ? styles.selected : ''}`}>
      <button
        type="button"
        id={domId({ block, cell })}
        className={styles.pick}
        aria-label={label}
        aria-current={selected}
        tabIndex={selected ? 0 : -1}
        onClick={() => onPick({ block, cell })}
      >
        <span className={`${styles.text} ${text ? '' : styles.hint}`}>
          {text || (isAction ? '' : cellHint(cell))}
        </span>
      </button>
      {isAction && checkable && text !== '' && (
        <button
          type="button"
          className={styles.check}
          aria-label={`${text} 완료`}
          aria-pressed={done}
          tabIndex={-1}
          onClick={() => onToggle(cell)}
        >
          <CheckBox size={16} checked={done} />
        </button>
      )}
      {done && !checkable && (
        <span className={styles.mark}>
          <CheckMark size={9} strokeWidth={1.5} />
        </span>
      )}
    </div>
  );
});
