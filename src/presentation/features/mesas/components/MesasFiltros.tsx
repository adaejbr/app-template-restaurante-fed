import type { Ref } from 'react'
import { Input } from '@/presentation/components/forms/Input'
import { Button } from '@/presentation/components/ui'
import { cn } from '@/shared/utils/cn'
import { NO_AREA, tableStatuses } from '../model'
import { tableStatusStyles } from '../statusStyles'
import type { useMesas } from '../hooks/useMesas'

type MesasFiltrosProps = Pick<
  ReturnType<typeof useMesas>,
  | 'query'
  | 'area'
  | 'areas'
  | 'status'
  | 'statusCounts'
  | 'setFilter'
  | 'hasFilters'
  | 'clearFilters'
> & {
  searchOpen: boolean
  searchRef: Ref<HTMLInputElement>
  onCloseSearch: () => void
}

export function MesasFiltros({
  query,
  area,
  areas,
  status,
  statusCounts,
  setFilter,
  hasFilters,
  clearFilters,
  searchOpen,
  searchRef,
  onCloseSearch
}: MesasFiltrosProps) {
  return (
    <section aria-label="Filtros de mesas" className="space-y-3">
      <div
        id="mesas-search"
        hidden={!searchOpen}
        className="space-y-2"
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            onCloseSearch()
          }
        }}
      >
        <label htmlFor="table-search" className="sr-only">
          Buscar mesa ou cliente
        </label>
        <Input
          ref={searchRef}
          id="table-search"
          type="search"
          value={query}
          onChange={(event) => setFilter('q', event.target.value)}
          placeholder="Mesa, nome ou CPF do cliente"
          className="m-0 min-h-12 w-full rounded-lg bg-background-secondary text-body-sm text-text-primary placeholder:text-text-muted hover:bg-background-secondary focus-visible:ring-offset-background"
          aria-controls="tables-grid"
        />
        <div className="flex items-center gap-3">
          <label htmlFor="table-area" className="sr-only">
            Área
          </label>
          <select
            id="table-area"
            value={area}
            onChange={(event) => setFilter('area', event.target.value)}
            aria-controls="tables-grid"
            className="min-h-12 min-w-0 flex-1 rounded-lg border border-background-tertiary bg-background px-3 text-caption text-text-primary focus-ring"
          >
            <option value="">Todas as áreas</option>
            {areas.map((option) => (
              <option key={option} value={option}>
                {option === NO_AREA ? 'Sem área definida' : option}
              </option>
            ))}
          </select>
          {hasFilters && (
            <Button
              variant="unstyled"
              type="button"
              onClick={clearFilters}
              className="min-h-12 shrink-0 rounded-md px-2 text-caption font-normal text-text-muted focus-ring"
            >
              Limpar filtros
            </Button>
          )}
        </div>
      </div>
      <div
        role="group"
        aria-label="Filtrar por status"
        className="grid grid-cols-4 gap-1 sm:gap-2"
      >
        {['', ...tableStatuses].map((option) => {
          const selected = status === option
          const label =
            option === 'Pedindo a conta'
              ? 'Conta'
              : option === 'Livre'
                ? 'Livres'
                : option === 'Ocupada'
                  ? 'Ocupadas'
                  : 'Todas'
          const count = option
            ? statusCounts[option as keyof typeof statusCounts]
            : statusCounts.all
          return (
            <Button
              variant="unstyled"
              key={option}
              type="button"
              aria-pressed={selected}
              aria-controls="tables-grid"
              onClick={() => setFilter('status', option)}
              className={cn(
                'min-h-12 gap-1 whitespace-nowrap rounded-full border px-1 py-2 text-[11px] font-normal transition-colors focus-ring sm:text-caption',
                selected
                  ? 'border-text-primary bg-text-primary font-medium text-background'
                  : cn(
                      'border-text-muted/30 hover:bg-background-secondary',
                      option
                        ? tableStatusStyles[
                            option as keyof typeof tableStatusStyles
                          ].accent
                        : 'text-text-secondary'
                    )
              )}
            >
              {label} <span className="tabular-nums">{count}</span>
            </Button>
          )
        })}
      </div>
    </section>
  )
}
