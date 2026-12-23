import { blockCells, homeBlock, isActionKey, progressOf, readCell } from '@mandalart/core';
import type { BlockId, CellKey, Mandalart } from '@mandalart/core';
import styles from './goal-detail.module.css';
import { CheckMark } from './icons';
import { cellHint, cellLabel } from './labels';

interface GoalDetailProps {
  mandalart: Mandalart;
  /** 크게 볼 블록. 중심 목표는 core, 세부 목표는 그 번호다. */
  block: BlockId;
  selected: CellKey;
  cellHeight: number;
  wide: boolean;
  onPick: (cell: CellKey) => void;
}

/** 목표 하나와 둘레 8칸을 9×9와 같은 자리에 크게 보여 준다. */
export function GoalDetail({ mandalart, block, selected, cellHeight, wide, onPick }: GoalDetailProps) {
  return (
    <div role="group" aria-label="목표 크게 보기" className={`${styles.grid} ${wide ? styles.wide : ''}`}>
      {blockCells(block).map((cell) => {
        const { text, done } = readCell(mandalart, cell);
        const progress = progressOf(mandalart, homeBlock(cell));
        const isAction = isActionKey(cell);
        const hasProgress = block === 'core' && cell !== 'core';
        const tone = cell === 'core' ? styles.goal : isAction ? (done ? styles.done : styles.todo) : styles.area;
        return (
          <button
            key={cell}
            type="button"
            className={`${styles.cell} ${tone} ${cell === selected ? styles.selected : ''}`}
            style={{ height: cellHeight }}
            aria-label={
              cellLabel(mandalart, cell) +
              (hasProgress ? `, ${progress.total}개 중 ${progress.done}개 완료` : '')
            }
            aria-current={cell === selected}
            onClick={() => onPick(cell)}
          >
            <span className={`${styles.text} ${text ? '' : styles.hint}`}>{text || cellHint(cell)}</span>
            {hasProgress && (
              <span className={styles.progress}>
                {progress.done}/{progress.total}
                <span className={styles.track}>
                  <span className={styles.bar} style={{ width: `${progress.percent}%` }} />
                </span>
              </span>
            )}
            {done && (
              <span className={styles.mark}>
                <CheckMark size={18} strokeWidth={1.3} />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
