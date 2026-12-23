'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useRepository } from '@/storage/repository-context';
import { Notice } from './notice';

/** 마지막에 고친 만다라트로 보낸다. 처음 온 사람에게는 빈 만다라트를 만들어 준다. */
export function OpenLatest() {
  const router = useRouter();
  const getRepository = useRepository();
  const { data: id, isError, refetch } = useQuery({
    queryKey: ['latest'],
    queryFn: async () => {
      const [latest] = await getRepository().list();
      return (latest ?? (await getRepository().create())).id;
    },
    gcTime: 0,
  });

  useEffect(() => {
    if (id) router.replace(`/m/?id=${id}`);
  }, [id, router]);

  if (!isError) return null;
  return (
    <Notice
      message="저장된 만다라트를 불러오지 못했어요."
      action={{ label: '다시 시도', onClick: () => void refetch() }}
    />
  );
}
