'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { RepositoryProvider } from '@/storage/repository-context';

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
  return (
    <QueryClientProvider client={queryClient}>
      <RepositoryProvider>{children}</RepositoryProvider>
    </QueryClientProvider>
  );
}
