import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Search,
  X,
  LayoutGrid,
  List,
  ShoppingBag,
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
import { BackIconButton } from '@/presentation/components/ui/BackIconButton';
import { QuantityControl } from '@/presentation/features/pedidos/QuantityControl';
import { Button } from '../components/ui';
import { Input } from '../components/forms/Input';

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
            <BackIconButton
              onClick={() => navigate(`/mesas/${mesaId}/comandas`)}
              ariaLabel="Voltar para comandas da mesa"
            />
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

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Buscar no cardápio"
            className="rounded-full p-2"
          >
            <Search className="w-5 h-5" />
          </Button>
        </div>

        {/* Barra de Busca */}
        {(searchOpen || searchTerm.length > 0) && (
          <div className="px-4 pb-2.5">
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3 z-10 h-4 w-4 text-text-muted" />
              <Input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Buscar produto no cardápio..."
                aria-label="Buscar produto"
                className="w-full pl-9 pr-10"
              />
              {searchTerm && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearSearch}
                  aria-label="Limpar busca"
                  className="absolute right-1 rounded-full p-1.5"
                >
                  <X className="h-4 w-4" />
                </Button>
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

          <div className="flex items-center gap-1 rounded-md border border-primary-900/60 p-0.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setListView(false)}
              aria-label="Visualização em grade"
              aria-pressed={!listView}
              className={`p-1.5 ${
                !listView ? 'bg-background-hover text-text-primary' : 'text-text-muted'
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setListView(true)}
              aria-label="Visualização em lista"
              aria-pressed={listView}
              className={`p-1.5 ${
                listView ? 'bg-background-hover text-text-primary' : 'text-text-muted'
              }`}
            >
              <List className="h-4 w-4" />
            </Button>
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
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setResumoAberto(false)}
                aria-label="Fechar resumo do pedido"
                className="rounded-full p-1"
              >
                <X className="h-5 w-5" />
              </Button>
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

                  <QuantityControl
                    productName={product.name}
                    quantidade={quantidade}
                    disableAdd={product.stockQuantity <= 0}
                    onDecrease={() => handleRemoveOne(product.id)}
                    onIncrease={() => handleAddProduct(product)}
                  />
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
              <Input
                id="obs-pedido"
                type="text"
                value={observacaoGeral}
                onChange={(e) => setObservacaoGeral(e.target.value)}
                placeholder="Ex: Sem cebola, gelo e limão..."
                className="w-full"
              />
            </div>

            <Button
              type="button"
              variant="success"
              size="lg"
              onClick={handleConfirmarPedido}
              className="w-full font-bold"
            >
              Enviar Pedido para Comanda • {formatPrice(valorTotal)}
            </Button>
          </div>
        </div>
      )}

      {/* Barra Inferior Fixa do Carrinho */}
      {carrinho.length > 0 && (
        <footer className="fixed bottom-0 left-0 right-0 z-20 border-t border-background-tertiary bg-background-secondary/95 backdrop-blur-md px-4 py-3">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setResumoAberto((prev) => !prev)}
              className="flex items-center gap-3 p-1 text-left hover:bg-transparent"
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
            </Button>

            <Button
              type="button"
              variant="success"
              onClick={handleConfirmarPedido}
              className="font-semibold shadow-sm"
            >
              Confirmar Pedido
            </Button>
          </div>
        </footer>
      )}
    </div>
  );
}