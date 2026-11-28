import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Los tamaños de texto propios del tema, para que no se confundan con colores al combinar clases
const twMerge = extendTailwindMerge({
  extend: { theme: { text: ['codigo', 'titulo', 'fila', 'ayuda'] } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
