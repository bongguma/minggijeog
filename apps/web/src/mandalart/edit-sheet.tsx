import { MAX_TEXT_LENGTH, isActionKey, readCell } from '@mandalart/core';
import type { BlockId, CellKey, Mandalart } from '@mandalart/core';
import { useEffect, useRef } from 'react';
import styles from './edit-sheet.module.css';
import { cellHint, cellOwner } from './labels';
import { editOrder } from './selection';
import { isPlainEnter, useDraft } from './use-draft';

interface EditSheetProps {
  mandalart: Mandalart;
  block: BlockId;
  cell: CellKey;
  onSelect: (cell: CellKey) => void;
  onSave: (cell: CellKey, text: string) => void;
  onClose: () => void;
}

/** 좁은 화면의 입력창. 키보드에 가리지 않게 화면 위쪽에 연다. */
export function EditSheet({ mandalart, block, cell, onSelect, onSave, onClose }: EditSheetProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const draft = useDraft(cell, readCell(mandalart, cell).text, onSave);
  const title = isActionKey(cell) ? `${cellOwner(mandalart, cell)}, ${cellHint(cell)}` : cellHint(cell);

  useEffect(() => {
    dialog.current?.showModal();
    input.current?.focus();
  }, []);

  // 입력칸 하나로 칸을 옮겨 다닌다. 새로 만들면 iOS에서 키보드가 내려간다.
  const move = (step: 1 | -1) => {
    const cells = editOrder(block);
    const next = cells[(cells.indexOf(cell) + step + cells.length) % cells.length];
    draft.finish();
    if (next) onSelect(next);
    input.current?.focus();
  };

  return (
    <dialog
      ref={dialog}
      className={styles.sheet}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={styles.body}>
        <p className={styles.meta}>
          <span>{title}</span>
          <span>
            {draft.text.length}/{MAX_TEXT_LENGTH}
          </span>
        </p>
        <div className={styles.field}>
          <input
            {...draft.inputProps}
            ref={input}
            className={styles.input}
            type="text"
            autoComplete="off"
            enterKeyHint="next"
            maxLength={MAX_TEXT_LENGTH}
            placeholder="짧게 적어 주세요"
            aria-label={title}
            value={draft.text}
            onKeyDown={(event) => {
              if (!isPlainEnter(event)) return;
              event.preventDefault();
              move(1);
            }}
          />
          <button type="button" className={styles.save} onClick={onClose}>
            저장
          </button>
        </div>
        <div className={styles.moves}>
          <button type="button" onClick={() => move(-1)}>
            이전 칸
          </button>
          <button type="button" onClick={() => move(1)}>
            다음 칸
          </button>
        </div>
      </div>
    </dialog>
  );
}
