import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Category } from '../../../../domain/entities';

interface CategoryTabsProps {
  categories: Category[];
  selectedCategory: Category | null;
  onSelectCategory: (category: Category) => void;
}

export const CategoryTabs: React.FC<CategoryTabsProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScrollEdges = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 2);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 2);
  }, []);

  useEffect(() => {
    checkScrollEdges();
    window.addEventListener('resize', checkScrollEdges);
    return () => window.removeEventListener('resize', checkScrollEdges);
  }, [categories, checkScrollEdges]);

  const handleScrollBy = (direction: 'left' | 'right') => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const offset = direction === 'left' ? -180 : 180;
    el.scrollBy({ left: offset, behavior: 'smooth' });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;

    if (e.key === 'ArrowRight') {
      nextIndex = (index + 1) % categories.length;
    } else if (e.key === 'ArrowLeft') {
      nextIndex = (index - 1 + categories.length) % categories.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = categories.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      const targetTab = tabRefs.current[nextIndex];
      const targetCategory = categories[nextIndex];
      if (targetTab && targetCategory) {
        targetTab.focus();
        targetTab.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        onSelectCategory(targetCategory);
      }
    }
  };

  return (
    <div className="relative flex items-center">
      {/* Seta Esquerda (aparece apenas quando há mais categorias para trás) */}
      {canScrollLeft && (
        <div className="absolute left-0 z-10 flex items-center h-full pl-1 pr-3 bg-gradient-to-r from-background via-background/90 to-transparent">
          <button
            type="button"
            onClick={() => handleScrollBy('left')}
            aria-label="Ver categorias anteriores"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-background-tertiary text-text-primary border border-background-hover shadow-sm hover:bg-background-hover focus:outline-none focus-visible:shadow-focus-secondary"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Lista de Abas sem barra de rolagem */}
      <div
        ref={scrollContainerRef}
        onScroll={checkScrollEdges}
        role="tablist"
        aria-label="Categorias do cardápio"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar px-4 py-2 scroll-smooth w-full"
      >
        {categories.map((category, index) => {
          const isSelected = selectedCategory?.id === category.id;

          return (
            <button
              key={category.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              role="tab"
              type="button"
              aria-selected={isSelected}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onSelectCategory(category)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={`
                flex items-center gap-1.5 px-3.5 py-2 rounded-md text-button whitespace-nowrap
                transition-colors shrink-0 focus:outline-none focus-visible:shadow-focus-secondary
                ${
                  isSelected
                    ? 'bg-secondary-800 text-secondary-100 border border-secondary-600'
                    : 'bg-background-secondary text-text-primary border border-primary-900/60 hover:bg-background-hover hover:border-primary-700'
                }
              `}
            >
              {isSelected && (
                <Check className="w-4 h-4 text-secondary-400 shrink-0" aria-hidden="true" />
              )}
              <span>{category.name}</span>
            </button>
          );
        })}
      </div>

      {/* Seta Direita (aparece apenas quando há mais categorias à frente) */}
      {canScrollRight && (
        <div className="absolute right-0 z-10 flex items-center h-full pr-1 pl-3 bg-gradient-to-l from-background via-background/90 to-transparent">
          <button
            type="button"
            onClick={() => handleScrollBy('right')}
            aria-label="Ver próximas categorias"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-background-tertiary text-text-primary border border-background-hover shadow-sm hover:bg-background-hover focus:outline-none focus-visible:shadow-focus-secondary"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};