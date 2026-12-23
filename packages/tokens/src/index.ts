// 만다라트 디자인시스템 값. 웹(Next.js), React Native, 홈 화면 위젯에서 함께 씁니다.
// 크기 단위: 웹 px, iOS pt, Android dp(글자는 sp).

export const colors = {
  light: {
    bg: '#ffffff',
    todo: '#f3f5ef',
    done: '#e0efc4',
    area: '#b7d984',
    goal: '#557432',
    accent: '#a8cd69',
    ink: '#1d2119',
    sub: '#5f6659',
    line: '#e6e9e0',
    control: '#7f8875',
    mark: '#557432',
    onArea: '#1d2119',
    onGoal: '#ffffff',
    onAccent: '#1d2119',
  },
  dark: {
    bg: '#12140f',
    todo: '#20241c',
    done: '#33421f',
    area: '#51702c',
    goal: '#b7d984',
    accent: '#a8cd69',
    ink: '#eef1e8',
    sub: '#a3ab99',
    line: '#2c3126',
    control: '#7a8370',
    mark: '#b7d984',
    onArea: '#f4f8ec',
    onGoal: '#1a2011',
    onAccent: '#1a2011',
  },
} as const;

// letterSpacing 은 px 값입니다(글자 크기 × em).
export const typography = {
  display: { fontSize: 32, lineHeight: 42, fontWeight: '700', letterSpacing: -0.8 },
  titleDetail: { fontSize: 28, lineHeight: 36, fontWeight: '700', letterSpacing: -0.7 },
  title: { fontSize: 24, lineHeight: 34, fontWeight: '700', letterSpacing: -0.6 },
  heading: { fontSize: 22, lineHeight: 29, fontWeight: '700', letterSpacing: -0.44 },
  selected: { fontSize: 20, lineHeight: 27, fontWeight: '600', letterSpacing: -0.4 },
  input: { fontSize: 17, lineHeight: 24, fontWeight: '400', letterSpacing: -0.17 },
  cellDetail: { fontSize: 17, lineHeight: 22, fontWeight: '700', letterSpacing: -0.34 },
  button: { fontSize: 16, lineHeight: 22, fontWeight: '600', letterSpacing: -0.16 },
  body: { fontSize: 15, lineHeight: 21, fontWeight: '400', letterSpacing: 0 },
  caption: { fontSize: 14, lineHeight: 20, fontWeight: '400', letterSpacing: 0 },
  cell: { fontSize: 13, lineHeight: 17, fontWeight: '500', letterSpacing: -0.39 },
  cellPhone: { fontSize: 10.5, lineHeight: 12.5, fontWeight: '500', letterSpacing: -0.32 },
} as const;

export const fontFamily = 'Pretendard';
export const spacing = { s2: 2, s6: 6, s8: 8, s10: 10, s12: 12, s16: 16, s24: 24, s40: 40, s48: 48 } as const;
export const radius = { cell: 3, cellWide: 5, detail: 8, control: 12 } as const;
export const size = { touch: 44, button: 52, cellWide: 78, cellPhoneMin: 44, cellPhoneMax: 58, wideBreakpoint: 1060 } as const;
export const motion = { detailMs: 260, detailEasing: [0.2, 0.8, 0.2, 1], cellMs: 180, barMs: 240 } as const;

export type ThemeName = keyof typeof colors;
export type ColorName = keyof (typeof colors)['light'];
/** 칸의 종류. 바탕색은 같은 이름의 색을 씁니다. */
export type CellTone = 'todo' | 'done' | 'area' | 'goal';
