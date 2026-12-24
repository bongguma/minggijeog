import { radius, size, spacing, typography } from '@mandalart/tokens';
import type { colors } from '@mandalart/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Palette = (typeof colors)['light' | 'dark'];

export function RetryScreen({ palette, onRetry }: { palette: Palette; onRetry(): void }) {
  return (
    <View style={styles.screen}>
      <Text accessibilityRole="header" style={[typography.heading, { color: palette.ink }]}>
        화면을 불러오지 못했어요
      </Text>
      <Text style={[typography.body, { color: palette.sub }]}>
        저장한 내용은 이 기기에 그대로 있어요. 인터넷 연결을 확인하고 다시 시도해 주세요.
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={onRetry}
        style={[styles.button, { backgroundColor: palette.accent }]}
      >
        <Text style={[typography.button, { color: palette.onAccent }]}>다시 시도</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', padding: spacing.s24, gap: spacing.s12 },
  button: {
    minHeight: size.button,
    marginTop: spacing.s12,
    borderRadius: radius.control,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
