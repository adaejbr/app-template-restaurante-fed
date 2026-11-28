import React from 'react';
import { Plus, AlertTriangle } from 'lucide-react';
import type { Product } from '../../../../domain/entities';

interface ProductCardProps {
  product: Product;
  onAdd: (product: Product) => void;
  variant?: 'grid' | 'list';
  showStock?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAdd,
  variant = 'grid',
  showStock = false,
}) => {
  const isInactive = product.active === false;
  const isOutOfStock = !isInactive && product.stockQuantity <= 0;
  const isUnavailable = isInactive || isOutOfStock;

  const lowStockThreshold = product.lowStockThreshold ?? 0;
  const isLowStock =
    !isUnavailable &&
    lowStockThreshold > 0 &&
    product.stockQuantity <= lowStockThreshold;

  const formatPrice = (value: number) =>
    value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const isWeightOrVolume = /^\d+\s?(g|kg|ml|l|un)$/i.test(product.unit.trim());
  const secondaryInfo = isWeightOrVolume
    ? product.unit
    : product.description || product.unit;

  const renderStockIndicator = () => {
    if (isInactive) {
      return (
        <span className="shrink-0 font-mono text-[10px] font-semibold text-stock-empty">
          Inativo
        </span>
      );
    }

    if (isOutOfStock) {
      return (
        <span className="shrink-0 font-mono text-[10px] font-semibold text-stock-empty">
          Esgotado
        </span>
      );
    }

    if (!showStock) return null;

    return (
      <span
        className={`shrink-0 inline-flex items-center gap-0.5 font-mono text-[10px] font-semibold ${
          isLowStock ? 'text-stock-low' : 'text-stock-available'
        }`}
      >
        {isLowStock && (
          <AlertTriangle className="w-2.5 h-2.5 text-stock-low shrink-0" />
        )}
        {product.stockQuantity} un
      </span>
    );
  };

  const buttonAriaLabel = isInactive
    ? `${product.name} inativo`
    : isOutOfStock
      ? `${product.name} esgotado`
      : `Adicionar ${product.name} ao pedido`;

  if (variant === 'list') {
    return (
      <article
        className={`
          flex items-center gap-3 p-2.5 rounded-md bg-background-secondary border border-background-tertiary
          ${isUnavailable ? 'grayscale opacity-60' : 'hover:border-background-hover'}
        `}
      >
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md bg-background-tertiary border border-background-hover">
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-1 flex-col justify-between min-w-0">
          <div>
            <h3 className="text-body-sm font-semibold text-text-primary line-clamp-1">
              {product.name}
            </h3>

            {secondaryInfo && (
              <p className="text-caption text-text-muted line-clamp-2 leading-snug mt-0.5">
                {secondaryInfo}
              </p>
            )}
          </div>

          <span className="text-body-sm font-bold text-secondary-500 mt-2">
            {formatPrice(product.price)}
          </span>
        </div>

        <div className="flex flex-col items-end justify-between self-stretch shrink-0">
          <div className="min-h-[16px] flex items-center">
            {renderStockIndicator()}
          </div>

          <button
            type="button"
            disabled={isUnavailable}
            aria-disabled={isUnavailable}
            aria-label={buttonAriaLabel}
            onClick={() => {
              if (!isUnavailable) onAdd(product);
            }}
            className={`
              flex h-9 w-9 items-center justify-center rounded-full shadow-sm
              focus:outline-none focus-visible:shadow-focus-secondary
              ${
                isUnavailable
                  ? 'bg-stock-disabled text-text-muted cursor-not-allowed pointer-events-none'
                  : 'bg-secondary-500 text-text-inverse active:scale-95 hover:bg-secondary-400'
              }
            `}
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
          </button>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`
        flex flex-col rounded-md
        ${isUnavailable ? 'grayscale opacity-60' : ''}
      `}
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-md bg-background-tertiary border border-background-hover shadow-xs">
        <img
          src={product.imageUrl}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover"
        />

        <button
          type="button"
          disabled={isUnavailable}
          aria-disabled={isUnavailable}
          aria-label={buttonAriaLabel}
          onClick={() => {
            if (!isUnavailable) onAdd(product);
          }}
          className={`
            absolute bottom-1.5 right-1.5 flex h-8 w-8 items-center justify-center rounded-full shadow-sm
            focus:outline-none focus-visible:shadow-focus-secondary
            ${
              isUnavailable
                ? 'bg-stock-disabled text-text-muted cursor-not-allowed pointer-events-none'
                : 'bg-secondary-500 text-text-inverse active:scale-95 hover:bg-secondary-400'
            }
          `}
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
        </button>
      </div>

      <div className="mt-1.5 flex flex-col px-0.5">
        <h3 className="text-caption font-semibold text-text-primary line-clamp-1">
          {product.name}
        </h3>

        <span className="text-caption font-bold text-secondary-500 mt-0.5">
          {formatPrice(product.price)}
        </span>

        <div className="mt-1 flex items-center justify-between gap-1.5 min-h-[18px]">
          <span
            title={secondaryInfo}
            className="text-[11px] leading-tight text-text-muted line-clamp-1 flex-1"
          >
            {secondaryInfo}
          </span>

          {renderStockIndicator()}
        </div>
      </div>
    </article>
  );
};