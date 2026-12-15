import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, X, ArrowUpDown, LayoutGrid, List } from 'lucide-react';
import { useCardapioFilter } from '../hooks/useCardapioFilter';
import { CardapioEmptyState } from '../components/CardapioEmptyState';
import { CategoryTabs } from '../components/CategoryTabs';
import { ProductCard } from '../components/ProductCard';
import { mockCategories, mockProducts } from '@/data/mock';
import type { Product, Tab } from '../../../../domain/entities';
import {
  DEMO_OUT_OF_STOCK_ID,
  MOCK_CATEGORIES,
  MOCK_PRODUCTS,
  MOCK_SELECTED_TAB,
} from '@/data/mock/cardapioMock.ts';

const cardapioCategories = [...MOCK_CATEGORIES, ...mockCategories];
const cardapioProducts = [...MOCK_PRODUCTS, ...mockProducts];

export const CardapioPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>(cardapioProducts);
  const [selectedTab] = useState<Tab | null>(MOCK_SELECTED_TAB);

  const {
    categories: availableCategories,
    selectedCategory,
    searchTerm,
    filteredProducts,
    setCategory,
    setSearchTerm,
    clearSearch,
  } = useCardapioFilter({
    categories: cardapioCategories,
    products,
    demoOutOfStockProductId: DEMO_OUT_OF_STOCK_ID,
  });
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [listView, setListView] = useState(false);

  
  const handleAddProduct = (product: Product) => {
    if (product.stockQuantity <= 0) return;

    // 1. Atualiza a quantidade disponível localmente
    setProducts((prev) =>
      prev.map((item) =>
        item.id === product.id
          ? { ...item, stockQuantity: Math.max(0, item.stockQuantity - 1) }
          : item
      )
    );

    // 2. Abre o fluxo do pedido associado à comanda selecionada
    if (selectedTab) {
      navigate(`/pedidos?comanda=${selectedTab.id}&produto=${product.id}`);
    } else {
      navigate(`/pedidos?produto=${product.id}`);
    }
  };

  return (
    <div className="min-h-screen bg-background text-text-primary font-sans flex flex-col pb-24">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-background/95 backdrop-blur-md border-b border-background-tertiary">
        <div className="flex items-center justify-between px-4 h-14">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Voltar"
              className="p-1.5 -ml-1.5 rounded-full text-text-primary hover:bg-background-hover focus:outline-none focus-visible:shadow-focus"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-heading-lg font-display">Cardápio</h1>
              {selectedTab && (
                <p className="text-caption text-secondary-500 leading-none">
                  Comanda #{selectedTab.id}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Buscar no cardápio"
            className="p-2 rounded-full text-text-primary hover:bg-background-hover focus:outline-none focus-visible:shadow-focus-secondary"
          >
            <Search className="w-5 h-5" />
          </button>
        </div>

        {/* Barra de Busca */}
        {(searchOpen || searchTerm.length > 0) && (
          <div className="px-4 pb-2.5">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3 h-4 w-4 text-text-muted" />
              <input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Buscar produto"
                aria-label="Buscar produto"
                className="h-10 w-full rounded-md border border-primary-800 bg-background-secondary pl-9 pr-10 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-secondary-500"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={clearSearch}
                  aria-label="Limpar busca"
                  className="absolute right-2 rounded-full p-1.5 text-text-muted hover:bg-background-hover hover:text-text-primary"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      <CategoryTabs
        categories={availableCategories}
        selectedCategory={selectedCategory}
        onSelectCategory={setCategory}
      />

      <main className="flex-1">
        <div className="flex items-center justify-between px-4 py-2">
          <button
            type="button"
            className="flex items-center gap-1.5 rounded-md px-2 py-1 text-caption text-text-muted hover:bg-background-hover"
          >
            <ArrowUpDown className="h-4 w-4" />
            Ordenar
          </button>

          <div className="flex items-center rounded-md border border-primary-900/60 p-0.5">
            <button
              type="button"
              onClick={() => setListView(false)}
              aria-label="Visualização em grade"
              aria-pressed={!listView}
              className={`rounded p-1.5 ${listView ? 'text-text-muted' : 'bg-background-hover text-text-primary'}`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setListView(true)}
              aria-label="Visualização em lista"
              aria-pressed={listView}
              className={`rounded p-1.5 ${listView ? 'bg-background-hover text-text-primary' : 'text-text-muted'}`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <CardapioEmptyState
            termoBusca={searchTerm}
            onLimparBusca={clearSearch}
          />
        ) : (
          <div
            className={
              listView
                ? 'flex flex-col gap-3 px-4'
                : 'grid grid-cols-2 gap-x-3 gap-y-4 px-4 sm:grid-cols-3 lg:grid-cols-4'
            }
          >
            {filteredProducts.map((product) => {
              const categoryName =
                typeof selectedCategory?.name === 'string'
                  ? selectedCategory.name
                  : '';
              const isBeverageCategory =
                categoryName.toLowerCase().includes('bebida') ||
                categoryName.toLowerCase().includes('suco');

              return (
                <ProductCard
                  key={product.id}
                  product={product}
                  variant={listView ? 'list' : 'grid'}
                  showStock={Boolean(isBeverageCategory)}
                  onAdd={handleAddProduct}
                />
              );
            })}
          </div>
          
        )}
      </main>
    </div>
  );
};