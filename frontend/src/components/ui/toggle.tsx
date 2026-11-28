import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Toggle as TogglePrimitive } from 'radix-ui';
import { cn } from '@/shared/utils';

// Toggle de shadcn/ui adaptado a la marca: chips y segmentado (ver DESIGN.md)
const toggleVariants = cva(
  "inline-flex min-h-12 items-center justify-center gap-2 border border-borde bg-superficie px-4 text-base whitespace-nowrap text-tinta transition-colors hover:border-tannat disabled:pointer-events-none disabled:opacity-60 data-[state=on]:border-tannat data-[state=on]:bg-tannat-tenue data-[state=on]:font-semibold data-[state=on]:text-tannat [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        chip: 'rounded-full',
        segmento: 'flex-1 rounded-control',
      },
    },
    defaultVariants: {
      variant: 'chip',
    },
  },
);

function Toggle({
  className,
  variant,
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> & VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      className={cn(toggleVariants({ variant, className }))}
      {...props}
    />
  );
}

export { Toggle, toggleVariants };
