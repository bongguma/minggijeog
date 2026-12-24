import 'fake-indexeddb/auto';
import { expect, test } from 'vitest';
import { createDocumentRepository } from './document-repository';
import { createIndexedDbStore } from './indexed-db-store';
import { testExternalChange, testRepositoryContract } from './repository-contract';

let databases = 0;
const openPair = () => {
  const name = `test-${++databases}`;
  return {
    first: createDocumentRepository(createIndexedDbStore(name)),
    second: createDocumentRepository(createIndexedDbStore(name)),
  };
};

testRepositoryContract(openPair);
testExternalChange(openPair);

test('읽을 수 없는 문서는 오류로 알리고 덮어쓰지 않는다', async () => {
  const store = createIndexedDbStore('broken');
  const repository = createDocumentRepository(store);
  await store.update([], () => ({ 'mandalart/x': '{"schemaVersion":99}' }));
  await expect(repository.get('x')).rejects.toThrow();
  await expect(repository.apply('x', [])).rejects.toThrow();
  expect(await store.get('mandalart/x')).toBe('{"schemaVersion":99}');
});
