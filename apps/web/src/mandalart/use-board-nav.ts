import type { BlockId } from '@mandalart/core';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAppBack } from '@/app-bridge/use-app-back';

// history.state를 그대로 넘기면 Next.js가 useSearchParams를 갱신하지 않으므로 필요한 값만 옮긴다.
const navState = () => ({
  editor: window.history.state?.editor === true,
  detail: window.history.state?.detail === true,
});

const urlWith = (patch: Record<string, string | null>) => {
  const query = new URLSearchParams(window.location.search);
  for (const [key, value] of Object.entries(patch)) {
    if (value === null) query.delete(key);
    else query.set(key, value);
  }
  return `/m/?${query}`;
};

/**
 * 방문 기록은 상세 화면과 입력창을 열 때만 쌓는다. 칸 고르기는 현재 주소만 바꿔서,
 * 뒤로가기가 입력창, 상세 화면 순서로 하나씩 닫고 그다음에는 화면을 나간다.
 */
export function useBoardNav() {
  // 지금은 중심 목표만 연다. 세부 목표도 열려면 detail=goal:3을 여기서 읽는다.
  const inDetail = useSearchParams().get('detail') === 'core';
  const [editing, setEditing] = useState(false);
  const selected = useRef<BlockId | null>(null);
  const restored = useRef(false);

  const selectBlock = useCallback((block: BlockId) => {
    selected.current = block;
    window.history.replaceState(navState(), '', urlWith({ block: String(block) }));
  }, []);

  const openDetail = useCallback(() => {
    selected.current = 'core';
    window.history.pushState({ detail: true }, '', urlWith({ block: 'core', detail: 'core' }));
  }, []);

  const openEditor = () => {
    if (!navState().editor) window.history.pushState({ ...navState(), editor: true }, '');
    setEditing(true);
  };

  const back = () => {
    if (navState().editor || navState().detail) window.history.back();
    // 상세 주소로 바로 들어와 앞선 기록이 없을 때
    else window.history.replaceState(navState(), '', urlWith({ detail: null }));
  };

  useAppBack(editing || inDetail, back);

  useEffect(() => {
    const sync = () => {
      setEditing(navState().editor);
      // 닫은 뒤의 주소에도 마지막에 고른 블록을 남긴다.
      if (selected.current !== null) {
        window.history.replaceState(navState(), '', urlWith({ block: String(selected.current) }));
      }
    };
    window.addEventListener('popstate', sync);
    // 입력창이 열린 채 새로고침하면 입력창의 기록만 남으므로 한 번 되돌린다.
    if (!restored.current && navState().editor) window.history.back();
    restored.current = true;
    return () => window.removeEventListener('popstate', sync);
  }, []);

  return { inDetail, editing, selectBlock, openDetail, openEditor, back };
}
