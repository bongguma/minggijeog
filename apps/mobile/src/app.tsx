import { colors } from '@mandalart/tokens';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { useColorScheme } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { RetryScreen } from './retry-screen';
import { WebShell } from './web-shell';
import { resolveWebUrl } from './web-url';

void SplashScreen.preventAutoHideAsync();

const WEB_URL = resolveWebUrl(process.env.EXPO_PUBLIC_WEB_URL, __DEV__);

export function App() {
  const palette = useColorScheme() === 'dark' ? colors.dark : colors.light;
  // run이 바뀌면 웹뷰를 새로 만든다.
  const [{ run, url, failed }, setShell] = useState({ run: 0, url: WEB_URL, failed: false });

  const open = (nextUrl: string) =>
    setShell((shell) => ({ run: shell.run + 1, url: nextUrl, failed: false }));

  const fail = () => {
    SplashScreen.hide();
    setShell((shell) => ({ ...shell, failed: true }));
  };

  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <SafeAreaView style={{ flex: 1, backgroundColor: palette.bg }}>
        {failed ? (
          <RetryScreen palette={palette} onRetry={() => open(url)} />
        ) : (
          <WebShell
            key={run}
            url={url}
            backgroundColor={palette.bg}
            onReady={() => SplashScreen.hide()}
            onFail={fail}
            onCrash={open}
          />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
