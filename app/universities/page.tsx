import { Suspense } from 'react';
import { UniversitiesClient } from '@/components/UniversitiesClient';

export default function UniversitiesPage() {
  return (
    <Suspense fallback={<div className="p-10 text-[13px] text-light-on-surface-variant">Loading universities...</div>}>
      <UniversitiesClient />
    </Suspense>
  );
}
