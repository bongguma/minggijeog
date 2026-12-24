import { DatabaseSync } from 'node:sqlite';
import { expect, test } from 'vitest';
import { openDocuments } from './documents';
import type { Database } from './documents';

/** 같은 SQL을 Node의 SQLite로 실행한다. */
function nodeDatabase(sqlite = new DatabaseSync(':memory:')): Database {
  return {
    execAsync: async (sql) => sqlite.exec(sql),
    getFirstAsync: async <Row>(sql: string, params: string[]) =>
      (sqlite.prepare(sql).get(...params) as Row | undefined) ?? null,
    runAsync: async (sql, params) => sqlite.prepare(sql).run(...params),
  };
}

test('여러 문서를 저장하고, 앱을 다시 열어도 읽는다', async () => {
  const database = nodeDatabase();
  const documents = await openDocuments(database);
  await documents.commit([
    { key: 'a', value: `'따옴표'; DROP TABLE documents; 🏃` },
    { key: 'b', value: '2' },
  ]);
  await documents.commit([{ key: 'b', value: '3' }]);

  const reopened = await openDocuments(database);
  expect(await reopened.get('a')).toBe(`'따옴표'; DROP TABLE documents; 🏃`);
  expect(await reopened.get('b')).toBe('3');
  expect(await reopened.get('없는 키')).toBeNull();
});

test('하나라도 저장할 수 없으면 아무것도 바꾸지 않는다', async () => {
  const documents = await openDocuments(nodeDatabase());
  await documents.commit([{ key: 'a', value: '이전' }]);
  await expect(
    documents.commit([
      { key: 'a', value: '이후' },
      { key: 'b', value: null as never },
    ]),
  ).rejects.toThrow();
  expect(await documents.get('a')).toBe('이전');
});

test('저장할 것이 없으면 그냥 끝난다', async () => {
  const documents = await openDocuments(nodeDatabase());
  await expect(documents.commit([])).resolves.toBeUndefined();
});
