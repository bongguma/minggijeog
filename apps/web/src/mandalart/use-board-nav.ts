import type { BlockId } from '@mandalart/core';
import { useCallback, useEffect, useRef, useState } from 'react';

// history.state를 그대로 넘기면 Next.js가 useSearchParams를 갱신하지 않으므로 필요한 값만 옮긴다.
const navState = () => ({ editor: window.history.state?.editor === true });

const urlWithBlock = (block: BlockId) => {
  const query = new URLSearchParams(window.location.search);
  query.set('block', String(block));
  return `/m/?${query}`;
};

/**
 * 방문 기록은 입력창을 열 때만 쌓는다. 칸 고르기는 현재 주소만 바꿔서,
 * 뒤로가기를 한 번 누르면 입력창이 닫히고 그다음에는 화면을 나간다.
 */
export function useBoardNav() {
  const [editing, setEditing] = useState(false);
  const selected = useRef<BlockId | null>(null);
  const restored = useRef(false);

  const selectBlock = useCallback((block: BlockId) => {
    selected.current = block;
    window.history.replaceState(navState(), '', urlWithBlock(block));
  }, []);

  const openEditor = () => {
    if (!navState().editor) window.history.pushState({ editor: true }, '');
    setEditing(true);
  };

  const back = () => {
    if (navState().editor) window.history.back();
  };

  useEffect(() => {
    const sync = () => {
      setEditing(navState().editor);
      // 입력창에서 칸을 옮겼다면 닫은 뒤의 주소에도 그 블록을 남긴다.
      if (selected.current !== null) {
        window.history.replaceState(navState(), '', urlWithBlock(selected.current));
      }
    };
    window.addEventListener('popstate', sync);
    // 입력창이 열린 채 새로고침하면 입력창의 기록만 남으므로 한 번 되돌린다.
    if (!restored.current && navState().editor) window.history.back();
    restored.current = true;
    return () => window.removeEventListener('popstate', sync);
  }, []);

  return { editing, selectBlock, openEditor, back };
}
