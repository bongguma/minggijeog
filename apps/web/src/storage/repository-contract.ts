import { expect, test, vi } from 'vitest';
import type { CellChange, Mandalart, MandalartRepository } from '@mandalart/core';

const setCore = (mandalart: Mandalart, value: string): CellChange => ({
  opId: value,
  mandalartId: mandalart.id,
  at: new Date().toISOString(),
  cell: 'core',
  field: 'text',
  value,
});

/**
 * 저장 구현이 모두 지켜야 하는 약속.
 * openPair는 같은 데이터를 보는 저장소 두 개(탭 두 개, 다시 연 앱)를 만든다.
 */
export function testRepositoryContract(
  openPair: () => { first: MandalartRepository; second: MandalartRepository },
) {
  test('만든 만다라트를 다시 열어도 읽을 수 있다', async () => {
    const { first, second } = openPair();
    expect(await first.list()).toEqual([]);
    const created = await first.create();
    await first.apply(created.id, [setCore(created, '완주')]);
    expect((await second.get(created.id))?.core).toBe('완주');
    expect((await second.list()).map((m) => m.id)).toEqual([created.id]);
  });

  test('목록은 최근에 고친 것부터 나온다', async () => {
    const { first } = openPair();
    const a = await first.create();
    const b = await first.create();
    await first.apply(a.id, [{ ...setCore(a, '나중'), at: '2999-01-01T00:00:00.000Z' }]);
    expect((await first.list()).map((m) => m.id)).toEqual([a.id, b.id]);
  });

  test('동시에 저장한 서로 다른 칸이 모두 남는다', async () => {
    const { first } = openPair();
    const { id } = await first.create();
    const change = { opId: 'x', mandalartId: id, at: new Date().toISOString(), field: 'text' } as const;
    await Promise.all([
      first.apply(id, [{ ...change, cell: 'goal:0', value: '거리' }]),
      first.apply(id, [{ ...change, cell: 'goal:1', value: '속도' }]),
    ]);
    expect((await first.get(id))?.goals.slice(0, 2)).toEqual(['거리', '속도']);
  });

  test('없는 만다라트는 null이고, 저장하면 실패한다', async () => {
    const { first } = openPair();
    expect(await first.get('none')).toBeNull();
    await expect(first.apply('none', [])).rejects.toThrow();
  });
}

export function testExternalChange(
  openPair: () => { first: MandalartRepository; second: MandalartRepository },
) {
  test('다른 탭에서 바뀌면 그 만다라트를 보던 쪽에만 알린다', async () => {
    const { first, second } = openPair();
    const watched = await first.create();
    const other = await first.create();
    const own = vi.fn();
    const external = vi.fn();
    first.subscribe(watched.id, own);
    const stop = second.subscribe(watched.id, external);

    await first.apply(other.id, [setCore(other, '다른 것')]);
    await first.apply(watched.id, [setCore(watched, '완주')]);
    await vi.waitFor(() => expect(external).toHaveBeenCalledTimes(1));
    expect(own).not.toHaveBeenCalled();
    stop();
  });
}
