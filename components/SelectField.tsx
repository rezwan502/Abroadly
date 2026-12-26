'use client';

import React from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SelectFieldProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  wrapperClassName?: string;
  iconClassName?: string;
  fullWidth?: boolean;
}

export function SelectField({
  className,
  wrapperClassName,
  iconClassName,
  fullWidth = false,
  children,
  ...props
}: SelectFieldProps) {
  return (
    <div
      className={cn(
        'relative inline-flex items-center min-w-0',
        fullWidth && 'w-full flex',
        wrapperClassName
      )}
    >
      <select
        {...props}
        className={cn(
          'appearance-none bg-none pr-8 min-w-0',
          fullWidth && 'w-full',
          className
        )}
      >
        {children}
      </select>
      <ChevronDown
        className={cn(
          'w-3.5 h-3.5 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 shrink-0 opacity-75',
          iconClassName
        )}
        aria-hidden="true"
      />
    </div>
  );
}
