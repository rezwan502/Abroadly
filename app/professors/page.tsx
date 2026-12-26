import { Suspense } from 'react';
import { ProfessorsClient } from '@/components/ProfessorsClient';

export default function ProfessorsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-[13px] text-light-on-surface-variant">Loading professors...</div>}>
      <ProfessorsClient />
    </Suspense>
  );
}
