import type { Category, Product } from '@/data/mock'
import { Button } from '@/presentation/components/ui'

export interface CardapioFiltersProps {
  categories: Category[]
  selectedCategoryId: string | null
  onSelectCategory: (categoryId: string | null) => void
  searchTerm: string
  onSearchChange: (value: string) => void
}

export const filterProducts = (
  products: Product[],
  selectedCategoryId: string | null,
  searchTerm: string
): Product[] => {
  const normalizedTerm = searchTerm.trim().toLowerCase()
  let filteredProducts = products

  if (selectedCategoryId !== null) {
    filteredProducts = filteredProducts.filter(
      (product) => product.categoryId === selectedCategoryId
    )
  }

  if (normalizedTerm !== '') {
    filteredProducts = filteredProducts.filter(
      (product) =>
        product.name.toLowerCase().includes(normalizedTerm) ||
        product.description.toLowerCase().includes(normalizedTerm)
    )
  }

  return filteredProducts
}

export const CardapioFilters = ({
  categories,
  selectedCategoryId,
  onSelectCategory,
  searchTerm,
  onSearchChange,
}: CardapioFiltersProps) => {
  return (
    <div className="space-y-3">
      {/* TODO: Campo de busca (RF023)
          - <input type="search" value={searchTerm} onChange={...} />
          - Botão opcional para limpar quando searchTerm não estiver vazio */}
      <div className="relative">
        <input
          type="search"
          value={searchTerm}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Buscar no cardápio..."
          aria-label="Buscar no cardápio"
          className="w-full min-h-11 rounded-md border border-border bg-background px-4 py-2 text-body-md text-text-primary"
        />
      </div>

      {/* TODO: Seletor de categorias (Mobile First - NFR003)
          - Botão "Todas" (selectedCategoryId === null)
          - Mapear categories renderizando um Button por categoria
          - Alternar variant entre 'primary' (selecionada) e 'outline'
          - Passar aria-pressed para acessibilidade */}
      <div
        className="flex gap-2 overflow-x-auto pb-1"
        role="group"
        aria-label="Filtrar por categoria"
      >
        <Button
          type="button"
          size="md"
          variant={selectedCategoryId === null ? 'primary' : 'outline'}
          aria-pressed={selectedCategoryId === null}
          className="min-h-11 whitespace-nowrap"
          onClick={() => onSelectCategory(null)}
        >
          Todas
        </Button>

        {categories.map((category) => {
          const isSelected = selectedCategoryId === category.id

          return (
            <Button
              key={category.id}
              type="button"
              size="md"
              variant={isSelected ? 'primary' : 'outline'}
              aria-pressed={isSelected}
              className="min-h-11 whitespace-nowrap"
              onClick={() => onSelectCategory(category.id)}
            >
              {category.name}
            </Button>
          )
        })}
      </div>
    </div>
  )
}
