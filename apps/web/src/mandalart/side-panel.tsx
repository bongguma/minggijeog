import { MAX_TEXT_LENGTH, homeBlock, isActionKey, progressOf, readCell } from '@mandalart/core';
import type { ActionKey, BlockId, CellKey, Mandalart } from '@mandalart/core';
import { CheckBox } from './icons';
import { cellHint } from './labels';
import { editOrder } from './selection';
import styles from './side-panel.module.css';
import { isPlainEnter, useDraft } from './use-draft';

const inputId = (cell: CellKey) => `input-${cell}`;

export const focusSidePanel = (cell: CellKey) => document.getElementById(inputId(cell))?.focus();

interface SidePanelProps {
  mandalart: Mandalart;
  block: BlockId;
  selected: CellKey;
  onSelect: (cell: CellKey) => void;
  onToggle: (cell: ActionKey) => void;
  onSave: (cell: CellKey, text: string) => void;
}

/** 넓은 화면 오른쪽의 편집 패널. 고른 블록의 아홉 칸을 한 번에 고친다. */
export function SidePanel({ mandalart, block, selected, onSelect, onToggle, onSave }: SidePanelProps) {
  const cells = editOrder(block);
  const total = progressOf(mandalart, block);
  return (
    <section aria-label="블록 편집" className={styles.panel}>
      <p className={styles.meta}>
        <span>{cellHint(block === 'core' ? 'core' : `goal:${block}`)}</span>
        <span>
          {total.done}/{total.total}
        </span>
      </p>
      {cells.map((cell, i) => {
        const { text, done } = readCell(mandalart, cell);
        const progress = progressOf(mandalart, homeBlock(cell));
        return (
          <div
            key={cell}
            className={`${i === 0 ? styles.head : styles.row} ${cell === selected ? styles.selected : ''}`}
          >
            {isActionKey(cell) && (
              <button
                type="button"
                className={styles.check}
                aria-label={`${text || cellHint(cell)} 완료`}
                aria-pressed={done}
                disabled={text === ''}
                onClick={() => onToggle(cell)}
              >
                <CheckBox size={22} checked={done} />
              </button>
            )}
            <CellInput
              cell={cell}
              text={text}
              onSave={onSave}
              onFocus={() => onSelect(cell)}
              onEnter={() => focusSidePanel(cells[(i + 1) % cells.length] ?? cell)}
            />
            {block === 'core' && i > 0 && (
              <span className={styles.count}>
                {progress.done}/{progress.total}
              </span>
            )}
          </div>
        );
      })}
    </section>
  );
}

interface CellInputProps {
  cell: CellKey;
  text: string;
  onSave: SidePanelProps['onSave'];
  onFocus: () => void;
  onEnter: () => void;
}

function CellInput({ cell, text, onSave, onFocus, onEnter }: CellInputProps) {
  const draft = useDraft(cell, text, onSave);
  return (
    <input
      {...draft.inputProps}
      id={inputId(cell)}
      className={styles.input}
      type="text"
      autoComplete="off"
      maxLength={MAX_TEXT_LENGTH}
      placeholder={cellHint(cell)}
      aria-label={cellHint(cell)}
      value={draft.text}
      onFocus={onFocus}
      onKeyDown={(event) => {
        if (!isPlainEnter(event)) return;
        event.preventDefault();
        onEnter();
      }}
    />
  );
}
