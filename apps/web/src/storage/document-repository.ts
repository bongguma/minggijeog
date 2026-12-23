import { applyChanges, createId, createMandalart, isMandalart } from '@mandalart/core';
import type { Mandalart, MandalartRepository } from '@mandalart/core';
import type { DocumentStore } from './document-store';

const INDEX_KEY = 'mandalart/index';
const keyOf = (id: string) => `mandalart/${id}`;

// 읽을 수 없는 문서는 빈 문서로 바꾸지 않고 오류로 알린다. 덮어쓰면 글을 잃는다.
function parseMandalart(json: string): Mandalart {
  const value: unknown = JSON.parse(json);
  if (!isMandalart(value)) throw new Error('저장된 만다라트의 형식을 읽을 수 없습니다.');
  return value;
}

function parseIndex(json: string | null): string[] {
  if (json === null) return [];
  const value: unknown = JSON.parse(json);
  if (!Array.isArray(value) || !value.every((id) => typeof id === 'string')) {
    throw new Error('저장된 만다라트 목록의 형식을 읽을 수 없습니다.');
  }
  return value;
}

export function createDocumentRepository(store: DocumentStore): MandalartRepository {
  const get = async (id: string) => {
    const json = await store.get(keyOf(id));
    return json === null ? null : parseMandalart(json);
  };

  return {
    get,

    async list() {
      const ids = parseIndex(await store.get(INDEX_KEY));
      const found = await Promise.all(ids.map(get));
      return found
        .filter((mandalart) => mandalart !== null)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
    },

    async create() {
      const mandalart = createMandalart(createId(), new Date().toISOString());
      await store.update([INDEX_KEY], ([index = null]) => ({
        [INDEX_KEY]: JSON.stringify([...parseIndex(index), mandalart.id]),
        [keyOf(mandalart.id)]: JSON.stringify(mandalart),
      }));
      return mandalart;
    },

    async apply(id, changes) {
      let saved: Mandalart | undefined;
      await store.update([keyOf(id)], ([json = null]) => {
        if (json === null) throw new Error('저장할 만다라트를 찾을 수 없습니다.');
        saved = applyChanges(parseMandalart(json), changes);
        return { [keyOf(id)]: JSON.stringify(saved) };
      });
      if (!saved) throw new Error('저장이 끝나지 않았습니다.');
      return saved;
    },

    subscribe: (id, onExternalChange) =>
      store.subscribe((key) => {
        if (key === keyOf(id)) onExternalChange();
      }),
  };
}
