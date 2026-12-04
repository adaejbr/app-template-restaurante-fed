import { describe, expect, it } from 'vitest'
import { cn } from './cn'

describe('cn com os tokens tipográficos do design system', () => {
  it('preserva a cor do botão ao acrescentar um tamanho de texto', () => {
    expect(cn('bg-secondary-500 text-background', 'text-body-sm')).toBe(
      'bg-secondary-500 text-background text-body-sm'
    )
  })

  it('preserva o tamanho do texto ao acrescentar uma cor', () => {
    expect(cn('text-body-sm', 'text-text-info')).toBe(
      'text-body-sm text-text-info'
    )
  })

  it('continua usando o último tamanho em caso de conflito', () => {
    expect(cn('text-body-md', 'text-caption')).toBe('text-caption')
  })

  it('continua usando a última cor em caso de conflito', () => {
    expect(cn('text-primary-500', 'text-text-info')).toBe('text-text-info')
  })

  it('mantém tamanho e cor também nas variantes responsivas', () => {
    expect(cn('sm:text-body-md', 'sm:text-caption sm:text-text-primary')).toBe(
      'sm:text-caption sm:text-text-primary'
    )
  })
})
