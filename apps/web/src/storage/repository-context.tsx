'use client';

import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type { MandalartRepository } from '@mandalart/core';
import { getAppBridge } from '@/app-bridge/app-bridge';
import { createBridgeStore } from './bridge-store';
import { createDocumentRepository } from './document-repository';
import { createIndexedDbStore } from './indexed-db-store';

/** 앱에서는 네이티브 저장소, 브라우저에서는 IndexedDB */
function openRepository(): MandalartRepository {
  const bridge = getAppBridge();
  return createDocumentRepository(bridge ? createBridgeStore(bridge) : createIndexedDbStore());
}

const RepositoryContext = createContext<(() => MandalartRepository) | null>(null);

/** 저장 위치를 고르는 유일한 곳. 화면은 useRepository만 쓴다. */
export function RepositoryProvider({ children }: { children: ReactNode }) {
  // 서버에서 미리 그릴 때는 브라우저 저장소가 없으므로 처음 쓸 때 만든다.
  const [getRepository] = useState(() => {
    let repository: MandalartRepository | undefined;
    return () => (repository ??= openRepository());
  });
  return <RepositoryContext value={getRepository}>{children}</RepositoryContext>;
}

export function useRepository(): () => MandalartRepository {
  const getRepository = useContext(RepositoryContext);
  if (!getRepository) throw new Error('RepositoryProvider가 필요합니다.');
  return getRepository;
}
