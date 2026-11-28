import * as React from 'react';
import { type VariantProps } from 'class-variance-authority';
import { Check } from 'lucide-react';
import { ToggleGroup as ToggleGroupPrimitive } from 'radix-ui';
import { cn } from '@/shared/utils';
import { toggleVariants } from './toggle';

// ToggleGroup de shadcn/ui adaptado a la marca. La opción elegida lleva un check: no depende solo del color.
const ToggleGroupContext = React.createContext<VariantProps<typeof toggleVariants>>({
  variant: 'chip',
});

function ToggleGroup({
  className,
  variant,
  children,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Root> & VariantProps<typeof toggleVariants>) {
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      data-variant={variant}
      className={cn('flex flex-wrap gap-2', className)}
      {...props}
    >
      <ToggleGroupContext.Provider value={{ variant }}>{children}</ToggleGroupContext.Provider>
    </ToggleGroupPrimitive.Root>
  );
}

function ToggleGroupItem({
  className,
  children,
  variant,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Item> & VariantProps<typeof toggleVariants>) {
  const context = React.useContext(ToggleGroupContext);

  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={cn(
        'group/opcion',
        toggleVariants({ variant: context.variant || variant }),
        className,
      )}
      {...props}
    >
      <Check className="hidden group-data-[state=on]/opcion:block" aria-hidden="true" />
      {children}
    </ToggleGroupPrimitive.Item>
  );
}

export { ToggleGroup, ToggleGroupItem };
