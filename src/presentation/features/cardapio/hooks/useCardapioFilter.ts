import { useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Category, Product } from '@/domain/entities';

interface UseCardapioFilterProps {
  categories: Category[];
  products: Product[];
  /** ID do produto esgotado de demonstração que deve permanecer visível em cinza */
  demoOutOfStockProductId?: string;
}

export function useCardapioFilter({
  categories,
  products,
  demoOutOfStockProductId,
}: UseCardapioFilterProps) {
  const [searchParams, setSearchParams] = useSearchParams();

  // Categoria selecionada via URL (?categoria=id) ou primeira categoria disponível como padrão
  const selectedCategory = useMemo(() => {
    const paramCat = searchParams.get('categoria');
    if (paramCat) {
      const found = categories.find((c) => c.id === paramCat);
      if (found) return found;
    }
    return categories[0] ?? null;
  }, [searchParams, categories]);

  const searchTerm = searchParams.get('q') ?? '';

  const setCategory = useCallback(
    (category: Category) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set('categoria', category.id);
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const setSearchTerm = useCallback(
    (value: string) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (value.trim()) {
            next.set('q', value);
          } else {
            next.delete('q');
          }
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const clearSearch = useCallback(() => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete('q');
        return next;
      },
      { replace: true }
    );
  }, [setSearchParams]);

  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return products.filter((product) => {
     

      // 2. Ocultar produtos sem estoque, exceto o item esgotado de demonstração
      const isOutOfStock = product.stockQuantity <= 0;
      const isDemoOutOfStock =
        demoOutOfStockProductId !== undefined && product.id === demoOutOfStockProductId;

      if (isOutOfStock && !isDemoOutOfStock) return false;

      // 3. Filtro por categoria selecionada
      if (selectedCategory && product.categoryId !== selectedCategory.id) {
        return false;
      }

      // 4. Busca filtra nome e demais campos disponíveis nos dados mockados (description, unit)
      if (query) {
        const matchName = product.name.toLowerCase().includes(query);
        const matchDescription = product.description.toLowerCase().includes(query);
        const matchUnit = product.unit.toLowerCase().includes(query);
        return matchName || matchDescription || matchUnit;
      }

      return true;
    });
  }, [products, selectedCategory, searchTerm, demoOutOfStockProductId]);

  return {
    categories,
    selectedCategory,
    searchTerm,
    filteredProducts,
    setCategory,
    setSearchTerm,
    clearSearch,
  };
}