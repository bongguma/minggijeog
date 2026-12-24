import type { Params } from '@mandalart/bridge/native';

/** expo-sqlite의 SQLiteDatabase 중 여기서 쓰는 부분 */
export interface Database {
  execAsync(sql: string): Promise<void>;
  getFirstAsync<Row>(sql: string, params: string[]): Promise<Row | null>;
  runAsync(sql: string, params: string[]): Promise<unknown>;
}

export type Documents = Awaited<ReturnType<typeof openDocuments>>;

/** 만다라트 원본을 두는 키-값 저장소. 내용의 형식은 웹의 저장 코드가 정한다. */
export async function openDocuments(database: Database) {
  await database.execAsync(
    'CREATE TABLE IF NOT EXISTS documents (key TEXT PRIMARY KEY NOT NULL, value TEXT NOT NULL)',
  );

  return {
    async get(key: string) {
      const row = await database.getFirstAsync<{ value: string }>(
        'SELECT value FROM documents WHERE key = ?',
        [key],
      );
      return row?.value ?? null;
    },

    /** 한 문장으로 쓰므로 중간에 앱이 꺼져도 일부만 저장되지 않는다. */
    async commit(entries: Params<'store.commit'>['entries']) {
      if (entries.length === 0) return;
      const rows = entries.map(() => '(?, ?)').join(', ');
      await database.runAsync(
        `INSERT INTO documents (key, value) VALUES ${rows}
         ON CONFLICT (key) DO UPDATE SET value = excluded.value`,
        entries.flatMap(({ key, value }) => [key, value]),
      );
    },
  };
}
