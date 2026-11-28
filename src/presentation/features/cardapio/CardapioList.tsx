import { useMemo, useState } from 'react'

import type { Category, Product } from '@/data/mock'
import { Button } from '@/presentation/components/ui'

import { CardapioFilters, filterProducts } from './CardapioFilters'
import { ProductCard } from './ProductCard'

export interface CardapioListProps {
  categories: Category[]
  products: Product[]
  quantitiesByProductId?: Record<string, number>
  isEditable?: boolean
  onAddItem: (productId: string) => void
}

export const CardapioList = ({
  categories,
  products,
  quantitiesByProductId = {},
  isEditable = true,
  onAddItem,
}: CardapioListProps) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null
  )
  const [searchTerm, setSearchTerm] = useState('')

  const filteredProducts = useMemo(
    () => filterProducts(products, selectedCategoryId, searchTerm),
    [products, selectedCategoryId, searchTerm]
  )

  const hasActiveFilters =
    selectedCategoryId !== null || searchTerm.trim() !== ''

  const clearFilters = () => {
    setSelectedCategoryId(null)
    setSearchTerm('')
  }

  return (
    <section className="space-y-4" aria-label="Cardápio">
      <CardapioFilters
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={setSelectedCategoryId}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
      />

      {filteredProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-md border border-background-tertiary bg-background-secondary p-6 text-center">
          <p className="text-body-md text-text-secondary">
            Nenhum produto encontrado para os filtros aplicados.
          </p>

          {hasActiveFilters && (
            <Button
              type="button"
              variant="outline"
              size="md"
              className="min-h-11"
              onClick={clearFilters}
            >
              Limpar filtros
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              quantityInOrder={quantitiesByProductId[product.id] ?? 0}
              isEditable={isEditable}
              onAddItem={onAddItem}
            />
          ))}
        </div>
      )}
    </section>
  )
}
