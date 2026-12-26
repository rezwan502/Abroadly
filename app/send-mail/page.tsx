import { Suspense } from 'react';
import { SendMailClient } from '@/components/SendMailClient';

export default function SendMailPage() {
  return (
    <Suspense fallback={<div className="p-10 text-[13px] text-light-on-surface-variant">Loading mail composer...</div>}>
      <SendMailClient />
    </Suspense>
  );
}
