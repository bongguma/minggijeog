export const SLOTS = [0, 1, 2, 3, 4, 5, 6, 7] as const;
export type Slot = (typeof SLOTS)[number];

/** 3×3 블록 하나. 가운데 블록은 core, 바깥 블록은 세부 목표 번호다. */
export type BlockId = 'core' | Slot;

export type GoalKey = `goal:${Slot}`;
export type ActionKey = `action:${Slot}:${Slot}`;

/** 칸 주소. 화면, 저장, 위젯, 동기화가 모두 이 주소를 쓴다. */
export type CellKey = 'core' | GoalKey | ActionKey;

export type CellRef =
  | { kind: 'core' }
  | { kind: 'goal'; goal: Slot }
  | { kind: 'action'; goal: Slot; action: Slot };

export const isSlot = (value: unknown): value is Slot => SLOTS.some((slot) => slot === value);

export function parseCellKey(key: CellKey): CellRef {
  if (key === 'core') return { kind: 'core' };
  const [kind, first, second] = key.split(':');
  const goal = Number(first);
  const action = Number(second);
  if (kind === 'goal' && isSlot(goal)) return { kind: 'goal', goal };
  if (kind === 'action' && isSlot(goal) && isSlot(action)) return { kind: 'action', goal, action };
  throw new Error(`알 수 없는 칸 주소: ${key}`);
}

export const isActionKey = (key: CellKey): key is ActionKey => key.startsWith('action:');

/** 3×3에서 둘레 8칸이 놓이는 순서. 가운데(4번째)에는 center가 들어간다. */
function ring<Center, Around>(center: Center, around: (slot: Slot) => Around): (Center | Around)[] {
  const cells = SLOTS.map(around);
  return [...cells.slice(0, 4), center, ...cells.slice(4)];
}

/** 9×9를 이루는 블록 9개. 왼쪽 위부터 한 줄씩 센다. */
export const BLOCKS: readonly BlockId[] = ring<BlockId, BlockId>('core', (slot) => slot);

/** 블록 하나를 이루는 칸 9개. 왼쪽 위부터 한 줄씩 센다. */
export function blockCells(block: BlockId): CellKey[] {
  return block === 'core'
    ? ring<CellKey, CellKey>('core', (slot) => `goal:${slot}`)
    : ring<CellKey, CellKey>(`goal:${block}`, (slot) => `action:${block}:${slot}`);
}

/** 칸이 원래 속한 블록. 세부 목표는 가운데 블록에도 보이지만 자기 블록을 돌려준다. */
export function homeBlock(key: CellKey): BlockId {
  const ref = parseCellKey(key);
  return ref.kind === 'core' ? 'core' : ref.goal;
}
