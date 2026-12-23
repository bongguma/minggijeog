import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useRepository } from '@/storage/repository-context';

export const mandalartKey = (id: string) => ['mandalart', id] as const;

export function useMandalart(id: string) {
  const getRepository = useRepository();
  const queryClient = useQueryClient();

  useEffect(
    () =>
      getRepository().subscribe(id, () => {
        void queryClient.invalidateQueries({ queryKey: mandalartKey(id) });
      }),
    [getRepository, queryClient, id],
  );

  return useQuery({ queryKey: mandalartKey(id), queryFn: () => getRepository().get(id) });
}
