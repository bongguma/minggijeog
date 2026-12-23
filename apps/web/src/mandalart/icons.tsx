const line = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

export function BackIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
      <path {...line} d="M13 5.5L7.5 11l5.5 5.5" />
    </svg>
  );
}

export function UndoIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
      <path {...line} d="M7.5 4.5L4 8l3.5 3.5M4.5 8H13a4.75 4.75 0 0 1 0 9.5H8.5" />
    </svg>
  );
}

export function CheckMark({ size, strokeWidth }: { size: number; strokeWidth: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 9 9" aria-hidden="true">
      <path {...line} stroke="var(--mark)" strokeWidth={strokeWidth} d="M1.5 4.8l2.1 2.1 4-4.6" />
    </svg>
  );
}

export function CheckBox({ size, checked }: { size: number; checked: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" aria-hidden="true">
      {checked ? (
        <path {...line} stroke="var(--mark)" strokeWidth="2.2" d="M5 11.6l4 4 8-9" />
      ) : (
        <rect {...line} stroke="var(--control)" strokeWidth="1.4" x="1.5" y="1.5" width="19" height="19" rx="5" />
      )}
    </svg>
  );
}
