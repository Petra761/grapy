import * as React from 'react';
import { cn } from '@/shared/utils';

// Input de shadcn/ui adaptado a la marca: 48 px de alto y nunca menos de 1rem de texto
function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        'min-h-12 w-full min-w-0 rounded-control border border-borde bg-superficie px-3 text-base text-tinta placeholder:text-tinta-suave disabled:cursor-not-allowed disabled:opacity-60',
        'aria-invalid:border-2 aria-invalid:border-error',
        className,
      )}
      {...props}
    />
  );
}

export { Input };
