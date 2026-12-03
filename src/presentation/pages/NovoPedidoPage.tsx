import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Search,
  X,
  LayoutGrid,
  List,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
} from 'lucide-react';
import { useCardapioFilter } from '@/presentation/features/cardapio/hooks/useCardapioFilter';
import { CardapioEmptyState } from '@/presentation/features/cardapio/components/CardapioEmptyState';
import { CategoryTabs } from '@/presentation/features/cardapio/components/CategoryTabs';
import { ProductCard } from '@/presentation/features/cardapio/components/ProductCard';
import {
  DEMO_OUT_OF_STOCK_ID,
  MOCK_CATEGORIES,
  MOCK_PRODUCTS,
} from '@/data/mock/cardapioMock';
import { COMANDAS_MOCK } from '@/data/mock/comandasMock';
import type { Product } from '@/domain/entities';

interface ItemCarrinho {
  product: Product;
  quantidade: number;
  observacao?: string;
}

export default function NovoPedidoPage() {
  const { mesaId = '5', comandaId = '' } = useParams();
  const navigate = useNavigate();

  // Busca os dados da comanda atual no mock
  const comandaAtual = useMemo(
    () => COMANDAS_MOCK.find((c) => c.id === comandaId),
    [comandaId]
  );

  // Estado dos produtos (para refletir baixa de estoque em tempo real) e do carrinho
  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [carrinho, setCarrinho] = useState<ItemCarrinho[]>([]);
  const [observacaoGeral, setObservacaoGeral] = useState('');
  const [resumoAberto, setResumoAberto] = useState(false);

  const [searchOpen, setSearchOpen] = useState(false);
  const [listView, setListView] = useState(false);

  const {
    categories: availableCategories,
    selectedCategory,
    searchTerm,
    filteredProducts,
    setCategory,
    setSearchTerm,
    clearSearch,
  } = useCardapioFilter({
    categories: MOCK_CATEGORIES,
    products,
    demoOutOfStockProductId: DEMO_OUT_OF_STOCK_ID,
  });

  // Adiciona 1 unidade do produto ao carrinho e reduz do estoque local
  const handleAddProduct = (product: Product) => {
    if (product.stockQuantity <= 0) return;

    setProducts((prev) =>
      prev.map((item) =>
        item.id === product.id
          ? { ...item, stockQuantity: Math.max(0, item.stockQuantity - 1) }
          : item
      )
    );

    setCarrinho((prev) => {
      const existente = prev.find((item) => item.product.id === product.id);
      if (existente) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantidade: item.quantidade + 1 }
            : item
        );
      }
      return [...prev, { product, quantidade: 1 }];
    });
  };

  // Remove 1 unidade ou exclui o item do carrinho e devolve ao estoque local
  const handleRemoveOne = (productId: string) => {
    setProducts((prev) =>
      prev.map((item) =>
        item.id === productId
          ? { ...item, stockQuantity: item.stockQuantity + 1 }
          : item
      )
    );

    setCarrinho((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantidade: item.quantidade - 1 }
            : item
        )
        .filter((item) => item.quantidade > 0)
    );
  };

  const totalItens = carrinho.reduce((acc, item) => acc + item.quantidade, 0);
  const valorTotal = carrinho.reduce(
    (acc, item) => acc + item.quantidade * item.product.price,
    0
  );

  const formatPrice = (value: number) =>
    value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

// Confirma o pedido, adiciona na comanda mockada e volta para a tela da mesa
  const handleConfirmarPedido = () => {
    if (carrinho.length === 0) return;

    const obs = observacaoGeral.trim();

    if (comandaAtual) {
      comandaAtual.pedidos.push({
        id: `ped-${Date.now()}`,
        status: 'EM_ANDAMENTO',
        itens: carrinho.map((item) => ({
          id: `item-${Date.now()}-${item.product.id}`,
          nome: obs ? `${item.product.name} (${obs})` : item.product.name,
          quantidade: item.quantidade,
          precoUnitario: item.product.price,
        })),
      });
    }

    navigate(`/mesas/${mesaId}/comandas`);
  };

  return (
    <div className="min-h-screen bg-background text-text-primary font-sans flex flex-col pb-32">
      {/* Header fixo com contexto da Mesa e Comanda */}
      <header className="sticky top-0 z-20 bg-background/95 backdrop-blur-md border-b border-background-tertiary">
        <div className="flex items-center justify-between px-4 h-14">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(`/mesas/${mesaId}/comandas`)}
              aria-label="Voltar para comandas da mesa"
              className="p-1.5 -ml-1.5 rounded-full text-text-primary hover:bg-background-hover focus:outline-none focus-visible:shadow-focus"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-heading-lg font-display">Novo Pedido</h1>
              <p className="text-caption text-secondary-500 leading-none">
                Mesa {mesaId} •{' '}
                {comandaAtual
                  ? `Comanda #${comandaAtual.numero} (${comandaAtual.clienteNome})`
                  : `Comanda #${comandaId}`}
              </p>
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
                placeholder="Buscar produto no cardápio..."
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

      {/* Abas de Categoria reaproveitadas do Cardápio */}
      <CategoryTabs
        categories={availableCategories}
        selectedCategory={selectedCategory}
        onSelectCategory={setCategory}
      />

      {/* Lista / Grade de Produtos */}
      <main className="flex-1">
        <div className="flex items-center justify-between px-4 py-2">
          <span className="text-caption text-text-muted">
            Toque no <strong>+</strong> para adicionar à comanda
          </span>

          <div className="flex items-center rounded-md border border-primary-900/60 p-0.5">
            <button
              type="button"
              onClick={() => setListView(false)}
              aria-label="Visualização em grade"
              aria-pressed={!listView}
              className={`rounded p-1.5 ${
                listView
                  ? 'text-text-muted'
                  : 'bg-background-hover text-text-primary'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setListView(true)}
              aria-label="Visualização em lista"
              aria-pressed={listView}
              className={`rounded p-1.5 ${
                listView
                  ? 'bg-background-hover text-text-primary'
                  : 'text-text-muted'
              }`}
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
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                variant={listView ? 'list' : 'grid'}
                showStock={true}
                onAdd={handleAddProduct}
              />
            ))}
          </div>
        )}
      </main>

      {/* Drawer / Modal de Revisão dos Itens Selecionados */}
      {resumoAberto && carrinho.length > 0 && (
        <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-2xl rounded-t-2xl border-t border-background-tertiary bg-background-secondary p-4 space-y-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-background-tertiary pb-3">
              <h2 className="text-heading-sm font-semibold">
                Itens do Pedido ({totalItens})
              </h2>
              <button
                type="button"
                onClick={() => setResumoAberto(false)}
                className="rounded-full p-1 text-text-muted hover:bg-background-hover hover:text-text-primary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {carrinho.map(({ product, quantidade }) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between rounded-lg bg-background p-3 border border-background-tertiary"
                >
                  <div className="min-w-0 pr-3">
                    <p className="text-body-sm font-semibold truncate">
                      {product.name}
                    </p>
                    <p className="text-caption text-secondary-500 font-medium">
                      {formatPrice(product.price * quantidade)} (
                      {formatPrice(product.price)} un)
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleRemoveOne(product.id)}
                      aria-label={`Remover uma unidade de ${product.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-background-tertiary text-text-primary hover:bg-background-hover"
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
                      disabled={product.stockQuantity <= 0}
                      onClick={() => handleAddProduct(product)}
                      aria-label={`Adicionar mais uma unidade de ${product.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary-500 text-text-inverse hover:bg-secondary-400 disabled:opacity-40"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div>
              <label
                htmlFor="obs-pedido"
                className="block text-caption text-text-muted mb-1"
              >
                Observações para a cozinha/bar (opcional)
              </label>
              <input
                id="obs-pedido"
                type="text"
                value={observacaoGeral}
                onChange={(e) => setObservacaoGeral(e.target.value)}
                placeholder="Ex: Sem cebola, gelo e limão..."
                className="h-10 w-full rounded-md border border-background-tertiary bg-background px-3 text-sm text-text-primary outline-none focus:border-secondary-500"
              />
            </div>

            <button
              type="button"
              onClick={handleConfirmarPedido}
              className="w-full rounded-lg bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-500 transition"
            >
              Enviar Pedido para Comanda • {formatPrice(valorTotal)}
            </button>
          </div>
        </div>
      )}

      {/* Barra Inferior Fixa do Carrinho */}
      {carrinho.length > 0 && (
        <footer className="fixed bottom-0 left-0 right-0 z-20 border-t border-background-tertiary bg-background-secondary/95 backdrop-blur-md px-4 py-3">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setResumoAberto((prev) => !prev)}
              className="flex items-center gap-3 text-left"
            >
              <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-secondary-500/20 text-secondary-500">
                <ShoppingBag className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-secondary-500 text-[11px] font-bold text-text-inverse">
                  {totalItens}
                </span>
              </div>
              <div>
                <p className="text-caption text-text-muted underline">
                  {resumoAberto ? 'Ocultar itens' : 'Ver/editar itens'}
                </p>
                <p className="text-body-sm font-bold text-text-primary">
                  {formatPrice(valorTotal)}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={handleConfirmarPedido}
              className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 shadow-sm"
            >
              Confirmar Pedido
            </button>
          </div>
        </footer>
      )}
    </div>
  );
}