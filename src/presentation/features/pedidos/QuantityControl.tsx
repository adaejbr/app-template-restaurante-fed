import { Minus, Plus, Trash2 } from 'lucide-react';

interface QuantityControlProps {
  productName: string;
  quantidade: number;
  disableAdd?: boolean;
  onDecrease: () => void;
  onIncrease: () => void;
}

export function QuantityControl({
  productName,
  quantidade,
  disableAdd = false,
  onDecrease,
  onIncrease,
}: QuantityControlProps) {
  return (
    <div className="flex shrink-0 items-center gap-2">
      <button
        type="button"
        onClick={onDecrease}
        aria-label={`Remover uma unidade de ${productName}`}
        className="flex h-8 w-8 items-center justify-center rounded-full bg-background-tertiary text-text-primary transition-colors hover:bg-background-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
      >
        {quantidade === 1 ? (
          <Trash2 className="h-4 w-4 text-red-400" />
        ) : (
          <Minus className="h-4 w-4" />
        )}
      </button>

      <span className="w-6 text-center font-mono text-sm font-bold">
        {quantidade}
      </span>

      <button
        type="button"
        disabled={disableAdd}
        onClick={onIncrease}
        aria-label={`Adicionar mais uma unidade de ${productName}`}
        className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary-500 text-text-inverse transition-colors hover:bg-secondary-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-500 disabled:opacity-40"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}