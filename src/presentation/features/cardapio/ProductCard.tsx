import { selectProductStockStatus } from '@/data/mock'
import type { Product, ProductStockStatus } from '@/data/mock'
import { Button } from '@/presentation/components/ui'
import { cn } from '@/shared/utils/cn'

export interface ProductCardProps {
  product: Product
  quantityInOrder?: number
  isEditable?: boolean
  onAddItem: (productId: string) => void
}

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

const stockBadgeStyles: Record<ProductStockStatus, string> = {
  Disponível: 'bg-stock-available/15 text-stock-available',
  Baixo: 'bg-stock-low/15 text-stock-low',
  Esgotado: 'bg-stock-empty/15 text-stock-empty',
}

export const ProductCard = ({
  product,
  quantityInOrder = 0,
  isEditable = true,
  onAddItem,
}: ProductCardProps) => {
  const stockStatus = selectProductStockStatus(product)
  const isDeactivated = product.active === false
  const isOutOfStock = product.stockQuantity <= 0
  const remainingStock = Math.max(0, product.stockQuantity - quantityInOrder)
  const isLimitReached =
    !isDeactivated && !isOutOfStock && remainingStock === 0
  const isUnavailable = isDeactivated || isOutOfStock
  const isDisabled = !isEditable || isUnavailable || isLimitReached

  const badgeLabel = isDeactivated ? 'Desativado' : stockStatus
  const badgeClassName = isDeactivated
    ? 'bg-stock-disabled/20 text-stock-disabled'
    : stockBadgeStyles[stockStatus]

  const getButtonLabel = (): string => {
    if (isDeactivated) return 'Desativado'
    if (isOutOfStock) return 'Esgotado'
    if (isLimitReached) return 'Limite no pedido'
    if (!isEditable) return 'Pedido bloqueado'
    return 'Adicionar'
  }

  return (
    <article
      className={cn(
        'flex flex-col justify-between gap-4 rounded-md border border-background-tertiary bg-background-secondary p-4 shadow-sm transition-colors',
        isUnavailable && 'opacity-60'
      )}
    >
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-heading-sm text-text-primary">{product.name}</h3>
          <span
            className={cn(
              'shrink-0 rounded-full px-2.5 py-0.5 text-caption font-medium',
              badgeClassName
            )}
          >
            {badgeLabel}
          </span>
        </div>

        <p className="text-body-sm text-text-secondary">{product.description}</p>
      </div>

      <div className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <span className="text-heading-md text-secondary-400">
              {currencyFormatter.format(product.price)}
            </span>
            <span className="ml-1 text-caption text-text-muted">
              / {product.unit}
            </span>
          </div>

          <span className="text-caption text-text-muted">
            {isUnavailable
              ? 'Sem disponibilidade'
              : `Estoque: ${remainingStock} disp.`}
          </span>
        </div>

        {quantityInOrder > 0 && (
          <p className="text-caption font-medium text-primary-300">
            No pedido: {quantityInOrder}{' '}
            {quantityInOrder === 1 ? 'unidade' : 'unidades'}
          </p>
        )}

        <Button
          type="button"
          variant="primary"
          size="md"
          disabled={isDisabled}
          className="min-h-11 w-full"
          aria-label={`Adicionar ${product.name} ao pedido`}
          onClick={() => onAddItem(product.id)}
        >
          {getButtonLabel()}
        </Button>
      </div>
    </article>
  )
}
