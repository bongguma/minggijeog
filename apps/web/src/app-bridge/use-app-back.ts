import { useEffect, useEffectEvent } from 'react';
import { getAppBridge } from './app-bridge';

/** Android 뒤로가기를 화면의 뒤로가기와 잇는다. 브라우저에서는 아무 일도 하지 않는다. */
export function useAppBack(canGoBack: boolean, back: () => void) {
  const onBack = useEffectEvent(back);

  useEffect(() => getAppBridge()?.on('nav.back', () => onBack()), []);

  useEffect(() => {
    getAppBridge()
      ?.call('nav.setState', { canGoBack })
      .catch(() => {
        // 옛 앱이 모르는 메서드여도 화면 안의 뒤로 버튼은 그대로 쓸 수 있다.
      });
  }, [canGoBack]);
}
