import { progressOf, readCell } from '@mandalart/core';
import type { ActionKey, CellKey, Mandalart } from '@mandalart/core';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';
import type { CSSProperties } from 'react';
import { flushSync } from 'react-dom';
import { Board } from './board';
import { CellPanel } from './cell-panel';
import { EditSheet } from './edit-sheet';
import { UndoIcon } from './icons';
import { summaryText } from './labels';
import styles from './mandalart-view.module.css';
import { initialSelection } from './selection';
import type { Selection } from './selection';
import { SidePanel, focusSidePanel } from './side-panel';
import { useBoardNav } from './use-board-nav';
import { mandalartKey } from './use-mandalart';
import { useMandalartEditor } from './use-mandalart-editor';
import { boardMetrics, useViewport } from './use-viewport';

interface MandalartViewProps {
  mandalart: Mandalart;
  initialBlock: string | null;
}

export function MandalartView({ mandalart, initialBlock }: MandalartViewProps) {
  const { id } = mandalart;
  const queryClient = useQueryClient();
  const { edit, undo, canUndo, saveFailed, retrySave } = useMandalartEditor(id);
  const { editing, selectBlock, openEditor, back } = useBoardNav();
  const viewport = useViewport();
  const { wide } = viewport;
  const metrics = boardMetrics(viewport);
  const [selection, setSelection] = useState(() => initialSelection(mandalart, initialBlock));

  const select = useCallback(
    (next: Selection) => {
      setSelection(next);
      selectBlock(next.block);
    },
    [selectBlock],
  );

  const pick = useCallback(
    (next: Selection) => {
      // 누른 칸의 입력칸은 이번 선택이 그려져야 생기므로 바로 그린다.
      flushSync(() => select(next));
      if (wide) focusSidePanel(next.cell);
    },
    [select, wide],
  );

  const toggle = useCallback(
    (cell: ActionKey) => {
      const current = queryClient.getQueryData<Mandalart | null>(mandalartKey(id));
      if (current) edit({ cell, field: 'done', value: !readCell(current, cell).done });
    },
    [edit, id, queryClient],
  );

  const saveText = useCallback(
    (cell: CellKey, value: string) => {
      const current = queryClient.getQueryData<Mandalart | null>(mandalartKey(id));
      if (current && readCell(current, cell).text !== value.trim()) edit({ cell, field: 'text', value });
    },
    [edit, id, queryClient],
  );

  const selectInBlock = (cell: CellKey) => {
    if (cell !== selection.cell) select({ block: selection.block, cell });
  };

  const progress = progressOf(mandalart, 'core');
  const title = <h1 className={styles.title}>{mandalart.core || '중심 목표를 적어 주세요'}</h1>;
  const undoButton = (
    <button type="button" className={styles.undo} aria-label="실행 취소" disabled={!canUndo} onClick={undo}>
      <UndoIcon />
    </button>
  );
  const summary = (
    <>
      <p className={styles.summary}>
        <span>{summaryText(progress)}</span>
        <strong>{progress.percent}%</strong>
      </p>
      {saveFailed && (
        <p role="alert" className={styles.failed}>
          저장하지 못했어요.
          <button type="button" onClick={retrySave}>
            다시 시도
          </button>
        </p>
      )}
    </>
  );
  const board = (
    <Board
      mandalart={mandalart}
      selection={selection}
      metrics={metrics}
      wide={wide}
      onSelect={select}
      onPick={pick}
      onToggle={toggle}
    />
  );

  if (wide) {
    return (
      <main className={styles.wide}>
        <div className={styles.bar}>
          <span className={styles.brand}>만다라트</span>
          {undoButton}
        </div>
        <div className={styles.columns}>
          <div className={styles.content}>
            {title}
            {summary}
            <div className={styles.board}>{board}</div>
          </div>
          <SidePanel
            mandalart={mandalart}
            block={selection.block}
            selected={selection.cell}
            onSelect={selectInBlock}
            onToggle={toggle}
            onSave={saveText}
          />
        </div>
      </main>
    );
  }

  const inset: CSSProperties & Record<'--inset', string> = { '--inset': metrics.small ? '12px' : '20px' };
  return (
    <main className={styles.narrow} style={inset}>
      <div className={styles.page}>
        <div className={styles.bar}>
          {title}
          {undoButton}
        </div>
        {summary}
        <div className={styles.board}>{board}</div>
      </div>
      <div className={styles.dock}>
        <CellPanel mandalart={mandalart} cell={selection.cell} onToggle={toggle} onEdit={openEditor} />
      </div>
      {editing && (
        <EditSheet
          mandalart={mandalart}
          block={selection.block}
          cell={selection.cell}
          onSelect={selectInBlock}
          onSave={saveText}
          onClose={back}
        />
      )}
    </main>
  );
}
