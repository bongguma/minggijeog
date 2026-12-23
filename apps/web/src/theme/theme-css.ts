import { colors, typography } from '@mandalart/tokens';

const kebab = (name: string) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
const declare = (entries: [name: string, value: string][]) =>
  entries.map(([name, value]) => `--${kebab(name)}:${value}`).join(';');

const typeVariables = Object.entries(typography).flatMap(([name, style]): [string, string][] => [
  [`type-${name}`, `${style.fontWeight} ${style.fontSize}px/${style.lineHeight}px var(--font-family)`],
  [`tracking-${name}`, `${style.letterSpacing}px`],
]);

/** @mandalart/tokens의 값을 CSS 변수로 바꾼다. 예: --on-area, --type-cell-phone, --tracking-title */
export const themeCss = [
  `:root{color-scheme:light dark;${declare(Object.entries(colors.light))};${declare(typeVariables)}}`,
  `@media (prefers-color-scheme:dark){:root{${declare(Object.entries(colors.dark))}}}`,
].join('');
