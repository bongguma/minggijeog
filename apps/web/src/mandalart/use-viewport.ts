import { size, typography } from '@mandalart/tokens';
import { useSyncExternalStore } from 'react';

const isTyping = () => document.activeElement instanceof HTMLInputElement;

function subscribe(onChange: () => void) {
  // 키보드가 올라와 줄어든 높이로 칸을 다시 재지 않는다.
  const onResize = () => {
    if (!isTyping()) onChange();
  };
  window.addEventListener('resize', onResize);
  window.addEventListener('focusout', onChange);
  return () => {
    window.removeEventListener('resize', onResize);
    window.removeEventListener('focusout', onChange);
  };
}

let last = '1280x800';
const read = () => {
  if (!isTyping() || Number(last.split('x')[0]) !== window.innerWidth) {
    last = `${window.innerWidth}x${window.innerHeight}`;
  }
  return last;
};

export function useViewport() {
  const [width = 0, height = 0] = useSyncExternalStore(subscribe, read, () => last)
    .split('x')
    .map(Number);
  return { width, height, wide: width >= size.wideBreakpoint };
}

const PHONE_MAX = 480;

/** chrome은 9×9 칸을 뺀 나머지(제목, 여백, 패널)의 높이, padding은 칸 안에서 글을 뺀 높이다. */
const LAYOUTS = {
  wide: { chrome: 211, min: 52, max: size.cellWide, padding: 13, mark: 0, text: typography.cell },
  tablet: { chrome: 322, min: size.cellPhoneMin, max: size.cellWide, padding: 6, mark: 10, text: typography.cell },
  phone: { chrome: 322, min: size.cellPhoneMin, max: size.cellPhoneMax, padding: 6, mark: 10, text: typography.cellPhone },
};

/** 9×9가 되도록 한 화면에 들어오는 칸 높이와, 그 안에 들어가는 글 줄 수 */
export function boardMetrics({ width, height, wide }: ReturnType<typeof useViewport>) {
  const small = width < PHONE_MAX;
  const layout = LAYOUTS[wide ? 'wide' : small ? 'phone' : 'tablet'];
  const fitted = Math.floor((height - layout.chrome) / 9);
  const cellHeight = Math.max(layout.min, Math.min(layout.max, fitted));
  const linesIn = (room: number) => Math.max(1, Math.floor(room / layout.text.lineHeight));
  return {
    small,
    cellHeight,
    lines: linesIn(cellHeight - layout.padding),
    doneLines: linesIn(cellHeight - layout.padding - layout.mark),
  };
}

/** 상세 화면 3×3의 칸 높이 */
export function detailCellHeight({ height, wide }: ReturnType<typeof useViewport>) {
  const [min, max, chrome] = wide ? [150, 242, 187] : [104, 172, 340];
  return Math.max(min, Math.min(max, Math.floor((height - chrome) / 3)));
}
