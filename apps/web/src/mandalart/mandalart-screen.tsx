'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { MandalartView } from './mandalart-view';
import { Notice } from './notice';
import { OpenLatest } from './open-latest';
import { useMandalart } from './use-mandalart';

export function MandalartScreen() {
  const params = useSearchParams();
  const id = params.get('id');
  return id ? <LoadedMandalart key={id} id={id} initialBlock={params.get('block')} /> : <OpenLatest />;
}

function LoadedMandalart({ id, initialBlock }: { id: string; initialBlock: string | null }) {
  const router = useRouter();
  const { data: mandalart, isError, refetch } = useMandalart(id);

  if (isError) {
    return (
      <Notice
        message="만다라트를 불러오지 못했어요."
        action={{ label: '다시 시도', onClick: () => void refetch() }}
      />
    );
  }
  if (mandalart === undefined) return null;
  if (mandalart === null) {
    return (
      <Notice
        message="이 기기에 없는 만다라트예요."
        action={{ label: '내 만다라트 열기', onClick: () => router.replace('/') }}
      />
    );
  }

  return <MandalartView mandalart={mandalart} initialBlock={initialBlock} />;
}
