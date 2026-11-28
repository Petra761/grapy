import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { LoaderCircle } from 'lucide-react';
import { cn } from '@/shared/utils';

// Botón de shadcn/ui adaptado a la marca (ver DESIGN.md, "Componentes")
const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-control text-base font-semibold whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-60 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        principal: 'bg-tannat text-white hover:bg-tannat/90',
        confirmar: 'bg-parra text-white hover:bg-parra/90',
        secundario: 'border border-borde bg-superficie text-tannat hover:bg-tannat-tenue',
        enlace: 'text-tannat underline underline-offset-4 hover:no-underline',
      },
      size: {
        normal: 'min-h-12 px-5',
        icono: 'size-12',
      },
    },
    defaultVariants: {
      variant: 'principal',
      size: 'normal',
    },
  },
);

function Button({
  className,
  variant = 'principal',
  size = 'normal',
  asChild = false,
  ocupado = false,
  disabled,
  children,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    /** Mientras envía: muestra el indicador y no admite otro toque */
    ocupado?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : 'button';

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={disabled || ocupado}
      aria-busy={ocupado || undefined}
      {...props}
    >
      {/* Con asChild, Slot necesita un único hijo */}
      {asChild ? (
        children
      ) : (
        <>
          {ocupado && <LoaderCircle className="animate-spin" aria-hidden="true" />}
          {children}
        </>
      )}
    </Comp>
  );
}

export { Button, buttonVariants };
