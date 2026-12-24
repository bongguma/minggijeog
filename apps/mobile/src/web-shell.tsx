import Constants from 'expo-constants';
import { openDatabaseAsync } from 'expo-sqlite';
import { useEffect, useRef } from 'react';
import { BackHandler, Linking, Platform } from 'react-native';
import { WebView } from 'react-native-webview';
import { openDocuments } from './documents';
import { createShellSession } from './shell-session';
import { routeUrl } from './web-url';

/** 이 시간 안에 웹이 준비를 알리지 않으면 실패로 본다. */
const READY_TIMEOUT_MS = 10_000;

interface WebShellProps {
  url: string;
  backgroundColor: string;
  onReady(): void;
  onFail(): void;
  /** 쓰던 중에 웹뷰 프로세스가 죽었다. 마지막 주소로 다시 연다. */
  onCrash(lastUrl: string): void;
}

/** 웹뷰 하나의 수명. 다시 열 때는 key를 바꿔 새로 만든다. */
export function WebShell({ url, backgroundColor, onReady, onFail, onCrash }: WebShellProps) {
  const webView = useRef<WebView<object>>(null);
  const lastUrl = useRef(url);
  const session = useRef<ReturnType<typeof createShellSession>>(null);
  const { origin } = new URL(url);

  useEffect(() => {
    const current = createShellSession({
      origin,
      documents: openDatabaseAsync('mandalart.db').then(openDocuments),
      app: {
        appVersion: Constants.expoConfig?.version ?? '',
        platform: Platform.OS === 'ios' ? 'ios' : 'android',
      },
      inject: (js) => webView.current?.injectJavaScript(js),
      onReady,
    });
    session.current = current;
    const timer = setTimeout(() => {
      if (!current.isReady()) onFail();
    }, READY_TIMEOUT_MS);
    const back = BackHandler.addEventListener('hardwareBackPress', current.goBack);
    return () => {
      clearTimeout(timer);
      back.remove();
    };
    // 웹뷰와 수명이 같다. 만들 때 한 번만 실행한다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Android는 화면 안의 요청이 실패해도 알린다. 이미 뜬 화면은 그대로 둔다.
  const failBeforeReady = () => {
    if (!session.current?.isReady()) onFail();
  };

  // 뜨기도 전에 죽으면 다시 열어도 반복되므로 재시도 화면으로 보낸다.
  const handleCrash = () => (session.current?.isReady() ? onCrash(lastUrl.current) : onFail());

  return (
    <WebView<object>
      ref={webView}
      source={{ uri: url }}
      style={{ flex: 1, backgroundColor }}
      // 목록에 없는 주소는 라이브러리가 바로 OS로 넘긴다. 모두 받아 아래에서 직접 고른다.
      originWhitelist={['*']}
      onShouldStartLoadWithRequest={(request) => {
        const route = routeUrl(request.url, origin);
        if (route === 'browser') void Linking.openURL(request.url);
        return route === 'webview';
      }}
      onNavigationStateChange={(state) => {
        if (routeUrl(state.url, origin) === 'webview') lastUrl.current = state.url;
      }}
      onMessage={(event) => session.current?.onMessage(event)}
      onError={failBeforeReady}
      onHttpError={({ nativeEvent }) => {
        if (nativeEvent.statusCode >= 500) failBeforeReady();
      }}
      onContentProcessDidTerminate={handleCrash}
      onRenderProcessGone={handleCrash}
      // 수정 버튼을 누르면 입력칸에 바로 키보드가 뜨게 한다(iOS).
      keyboardDisplayRequiresUserAction={false}
      setSupportMultipleWindows={false}
      allowFileAccess={false}
      webviewDebuggingEnabled={__DEV__}
    />
  );
}
