import { Suspense } from 'react';
import { MandalartScreen } from '@/mandalart/mandalart-screen';

export default function MandalartPage() {
  return (
    <Suspense>
      <MandalartScreen />
    </Suspense>
  );
}
