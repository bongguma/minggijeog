import { homeBlock, isActionKey, progressOf, readCell } from '@mandalart/core';
import type { ActionKey, CellKey, Mandalart } from '@mandalart/core';
import styles from './cell-panel.module.css';
import { cellOwner } from './labels';

interface CellPanelProps {
  mandalart: Mandalart;
  cell: CellKey;
  onToggle: (cell: ActionKey) => void;
  onEdit: () => void;
}

/** 좁은 화면 아래에 늘 붙어 있는 패널. 고른 칸을 크게 읽고 완료하거나 고친다. */
export function CellPanel({ mandalart, cell, onToggle, onEdit }: CellPanelProps) {
  const { text, done } = readCell(mandalart, cell);
  const progress = progressOf(mandalart, homeBlock(cell));
  return (
    <section aria-label="고른 칸" className={styles.panel}>
      <div>
        <p className={styles.meta}>
          <span>{cellOwner(mandalart, cell)}</span>
          <span>
            {progress.done}/{progress.total}
          </span>
        </p>
        <p aria-live="polite" className={`${styles.text} ${text ? '' : styles.empty}`}>
          {text || '비어 있어요'}
        </p>
      </div>
      <div className={styles.actions}>
        {isActionKey(cell) && text !== '' && (
          <button
            type="button"
            className={`${styles.button} ${done ? styles.done : styles.primary}`}
            onClick={() => onToggle(cell)}
          >
            {done ? '완료 취소' : '완료'}
          </button>
        )}
        <button
          type="button"
          className={`${styles.button} ${text ? styles.soft : styles.primary} ${isActionKey(cell) && text ? styles.narrow : ''}`}
          onClick={onEdit}
        >
          {text ? '수정' : '적기'}
        </button>
      </div>
    </section>
  );
}
