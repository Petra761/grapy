import * as React from 'react';
import { cn } from '@/shared/utils';

// Textarea de shadcn/ui adaptado a la marca
function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'field-sizing-content flex min-h-24 w-full rounded-control border border-borde bg-superficie px-3 py-2 text-base text-tinta placeholder:text-tinta-suave disabled:cursor-not-allowed disabled:opacity-60',
        'aria-invalid:border-2 aria-invalid:border-error',
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
