import * as React from 'react';
import { Label as LabelPrimitive } from 'radix-ui';
import { cn } from '@/shared/utils';

// Label de shadcn/ui adaptado a la marca: siempre visible, arriba del campo
function Label({ className, ...props }: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn('text-ayuda text-tinta-suave select-none', className)}
      {...props}
    />
  );
}

export { Label };
