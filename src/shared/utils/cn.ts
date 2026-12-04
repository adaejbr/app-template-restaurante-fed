import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// Os tokens de fontSize em tailwind.config.ts precisam ser reconhecidos como tamanho.
// Sem isso, twMerge('text-background', 'text-body-sm') remove a cor text-background.
const mergeClasses = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [
        {
          text: [
            'display-xl',
            'display-lg',
            'display-md',
            'heading-xl',
            'heading-lg',
            'heading-md',
            'heading-sm',
            'body-lg',
            'body-md',
            'body-sm',
            'caption',
            'button'
          ]
        }
      ]
    }
  }
})

export function cn(...inputs: ClassValue[]) {
  return mergeClasses(clsx(inputs))
}
