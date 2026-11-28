import React from 'react';
import { SearchX } from 'lucide-react';

interface CardapioEmptyStateProps {
  termoBusca: string;
  onLimparBusca: () => void;
}

export const CardapioEmptyState: React.FC<CardapioEmptyStateProps> = ({
  termoBusca,
  onLimparBusca,
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-background-secondary text-text-muted mb-3">
        <SearchX className="h-6 w-6" />
      </div>
      <h2 className="text-heading-sm text-text-primary">
        Nenhum produto encontrado
      </h2>
      <p className="mt-1 text-caption text-text-muted max-w-xs">
        {termoBusca
          ? `Não encontramos itens disponíveis para "${termoBusca}" nesta categoria.`
          : 'Não há produtos disponíveis nesta categoria no momento.'}
      </p>
      {termoBusca && (
        <button
          type="button"
          onClick={onLimparBusca}
          className="mt-4 rounded-md bg-secondary-500 px-4 py-2 text-button text-text-inverse hover:bg-secondary-400 focus:outline-none focus-visible:shadow-focus-secondary"
        >
          Limpar busca
        </button>
      )}
    </div>
  );
};