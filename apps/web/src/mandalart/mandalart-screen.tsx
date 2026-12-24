'use client';

import { progressOf } from '@mandalart/core';
import { useRouter, useSearchParams } from 'next/navigation';
import { Notice } from './notice';
import { OpenLatest } from './open-latest';
import { useMandalart } from './use-mandalart';

export function MandalartScreen() {
  const id = useSearchParams().get('id');
  return id ? <LoadedMandalart key={id} id={id} /> : <OpenLatest />;
}

function LoadedMandalart({ id }: { id: string }) {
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

  const { done, total } = progressOf(mandalart, 'core');
  return (
    <main>
      <h1>{mandalart.core || '중심 목표를 적어 주세요'}</h1>
      <p>{total === 0 ? '아직 적어 둔 실천 항목이 없어요' : `${total}개 중 ${done}개 완료`}</p>
    </main>
  );
}
