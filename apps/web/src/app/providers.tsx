'use client';

import { QueryClient, QueryClientProvider, notifyManager } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { announceReady } from '@/app-bridge/app-bridge';
import { RepositoryProvider } from '@/storage/repository-context';

// 기본값(setTimeout)이면 입력을 마친 순간 예전 글이 한 프레임 보인다. 같은 프레임에 반영한다.
notifyManager.setScheduler(queueMicrotask);

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          // 원본이 기기에 있으므로 오프라인에서도 실행하고, 시간이 지났다고 다시 읽지 않는다.
          queries: { networkMode: 'always', staleTime: Infinity, gcTime: Infinity, retry: false },
        },
      }),
  );
  useEffect(() => void announceReady(), []);

  return (
    <QueryClientProvider client={queryClient}>
      <RepositoryProvider>{children}</RepositoryProvider>
    </QueryClientProvider>
  );
}
