import { Suspense } from 'react';
import { TrackerClient } from '@/components/TrackerClient';

export default function TrackerPage() {
  return (
    <Suspense fallback={<div className="p-10 text-[13px] text-light-on-surface-variant">Loading tracker...</div>}>
      <TrackerClient />
    </Suspense>
  );
}
