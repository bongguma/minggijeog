import { useCallback, useEffect, useRef, useState } from 'react';
import type { CellKey } from '@mandalart/core';

const SAVE_DELAY_MS = 500;

interface Draft {
  cell: CellKey;
  text: string;
}

/**
 * 입력 중인 글. 멈춘 뒤 500ms, 칸을 벗어날 때, 화면이 가려질 때 저장한다.
 * 한글을 조합하는 동안에는 저장하지 않는다.
 */
export function useDraft(cell: CellKey, savedText: string, onSave: (cell: CellKey, text: string) => void) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const unsaved = useRef<Draft | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const save = useCallback(() => {
    clearTimeout(timer.current);
    const last = unsaved.current;
    unsaved.current = null;
    if (last) onSave(last.cell, last.text);
  }, [onSave]);

  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden') save();
    };
    document.addEventListener('visibilitychange', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      save();
    };
  }, [save]);

  const saveSoon = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(save, SAVE_DELAY_MS);
  };

  const finish = () => {
    save();
    setDraft(null);
  };

  return {
    text: draft?.cell === cell ? draft.text : savedText,
    /** 저장하고 입력을 끝낸다. 같은 입력칸으로 다른 칸을 이어서 고치기 전에도 부른다. */
    finish,
    inputProps: {
      onChange(event: React.ChangeEvent<HTMLInputElement>) {
        const next = { cell, text: event.target.value };
        setDraft(next);
        unsaved.current = next;
        clearTimeout(timer.current);
        const composing = event.nativeEvent instanceof InputEvent && event.nativeEvent.isComposing;
        if (!composing) saveSoon();
      },
      onCompositionEnd: saveSoon,
      onBlur: finish,
    },
  };
}

/** 한글 조합을 끝내는 Enter는 칸 이동으로 보지 않는다. */
export function isPlainEnter(event: React.KeyboardEvent) {
  return event.key === 'Enter' && !event.nativeEvent.isComposing && event.keyCode !== 229;
}
