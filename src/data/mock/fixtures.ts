import type { Comanda, Mesa, Pedido } from '@/data/mock/types'
import type {
  Category,
  Customer,
  DiningTable,
  Order,
  PaymentMethod,
  Product,
  RestaurantData,
  Tab,
} from './types'

export const MESAS_INICIAIS: Mesa[] = [
  { id: 1, numero: 1, area: 'Salão', status: 'Livre' },
  { id: 2, numero: 2, area: 'Salão', status: 'Ocupada' },
  { id: 3, numero: 3, area: 'Área Externa', status: 'Ocupada' },
  { id: 5, numero: 5, area: 'Salão', status: 'Ocupada' },
  { id: 7, numero: 7, area: 'Área Externa', status: 'Ocupada' },
]

export const COMANDAS_INICIAIS: Comanda[] = [
  // Mesa 03: 1 comanda pronta para fechamento (todos os pedidos Entregue)
  {
    id: 2,
    numero: 2,
    mesaId: 3,
    clienteNome: 'Maria Souza',
    status: 'Aberta',
  },
  // Mesa 02: 1 comanda bloqueada por pedido Pendente
  {
    id: 3,
    numero: 3,
    mesaId: 2,
    clienteNome: 'Carlos Lima',
    status: 'Aberta',
  },
  // Mesa 05: 1 comanda bloqueada por pedido Em Andamento (cenário do protótipo)
  {
    id: 4,
    numero: 4,
    mesaId: 5,
    clienteNome: 'João Silva',
    status: 'Aberta',
  },
  // Mesa 07: 2 comandas abertas simultaneamente (RN003 + RN009)
  {
    id: 6,
    numero: 6,
    mesaId: 7,
    clienteNome: 'Ana Costa',
    status: 'Aberta',
  },
  {
    id: 7,
    numero: 7,
    mesaId: 7,
    clienteNome: 'Consumidor Final',
    status: 'Aberta',
  },
]

export const PEDIDOS_INICIAIS: Pedido[] = [
  // Comanda #04 (Mesa 05) -> 1 Entregue + 1 Em Andamento = R$ 157,00 (bloqueada)
  {
    id: 101,
    numero: 101,
    comandaId: 4,
    status: 'Entregue',
    criadoEm: '19:05',
    entregueEm: '19:28',
    itens: [
      { id: 1, nome: 'Chopp IPA', quantidade: 2, precoUnitario: 18 },
      { id: 2, nome: 'Porção Batata', quantidade: 1, precoUnitario: 32 },
    ],
  },
  {
    id: 102,
    numero: 102,
    comandaId: 4,
    status: 'Em Andamento',
    criadoEm: '19:40',
    itens: [
      { id: 3, nome: 'Picanha na Chapa', quantidade: 1, precoUnitario: 89 },
    ],
  },
  // Comanda #03 (Mesa 02) -> Pendente (bloqueada)
  {
    id: 103,
    numero: 103,
    comandaId: 3,
    status: 'Pendente',
    criadoEm: '20:10',
    itens: [
      { id: 4, nome: 'X-Salada Artesanal', quantidade: 2, precoUnitario: 34 },
    ],
  },
  // Comanda #02 (Mesa 03) -> Todos Entregue (pronta para fechar e liberar Mesa 03)
  {
    id: 104,
    numero: 104,
    comandaId: 2,
    status: 'Entregue',
    criadoEm: '18:30',
    entregueEm: '18:55',
    itens: [
      { id: 5, nome: 'Refrigerante Lata', quantidade: 2, precoUnitario: 8 },
      { id: 6, nome: 'Porção Calabresa', quantidade: 1, precoUnitario: 42 },
    ],
  },
  {
    id: 105,
    numero: 105,
    comandaId: 2,
    status: 'Entregue',
    criadoEm: '19:10',
    entregueEm: '19:25',
    itens: [
      { id: 7, nome: 'Petit Gateau', quantidade: 1, precoUnitario: 26 },
    ],
  },
  // Comanda #06 (Mesa 07) -> Todos Entregue (fechar mantém Mesa 07 Ocupada)
  {
    id: 106,
    numero: 106,
    comandaId: 6,
    status: 'Entregue',
    criadoEm: '20:00',
    entregueEm: '20:15',
    itens: [
      { id: 8, nome: 'Caipirinha Limão', quantidade: 2, precoUnitario: 24 },
    ],
  },
  // Comanda #07 (Mesa 07) -> Todos Entregue (última comanda da Mesa 07 -> libera para Livre)
  {
    id: 107,
    numero: 107,
    comandaId: 7,
    status: 'Entregue',
    criadoEm: '20:05',
    entregueEm: '20:22',
    itens: [
      { id: 9, nome: 'Água com Gás', quantidade: 1, precoUnitario: 7 },
      { id: 10, nome: 'Isca de Frango', quantidade: 1, precoUnitario: 39 },
    ],
  },
]

const productImage = '/images/mock/product-placeholder.svg'

export const mockCategories: Category[] = [
  {
    id: 'category-starters',
    name: 'Entradas',
    description: 'Para começar a refeição.',
    imageUrl: productImage,
  },
  {
    id: 'category-mains',
    name: 'Pratos principais',
    description: 'Pratos feitos na hora.',
    imageUrl: productImage,
  },
  {
    id: 'category-drinks',
    name: 'Bebidas',
    description: 'Bebidas geladas e quentes.',
    imageUrl: productImage,
  },
  {
    id: 'category-desserts',
    name: 'Sobremesas',
    description: 'Uma opção para fechar a refeição.',
    imageUrl: productImage,
  },
]

export const mockProducts: Product[] = [
  {
    id: 'product-burger',
    name: 'Hambúrguer da casa',
    description: 'Hambúrguer artesanal, queijo, alface e molho da casa.',
    imageUrl: productImage,
    price: 32.5,
    categoryId: 'category-mains',
    unit: 'unidade',
    stockQuantity: 12,
    lowStockThreshold: 4,
  },
  {
    id: 'product-pizza',
    name: 'Pizza margherita',
    description: 'Molho de tomate, muçarela, tomate e manjericão.',
    imageUrl: productImage,
    price: 46,
    categoryId: 'category-mains',
    unit: 'unidade',
    stockQuantity: 2,
    lowStockThreshold: 4,
  },
  {
    id: 'product-salad',
    name: 'Salada da estação',
    description: 'Folhas frescas, tomate e molho cítrico.',
    imageUrl: productImage,
    price: 24,
    categoryId: 'category-starters',
    unit: 'porção',
    stockQuantity: 0,
    lowStockThreshold: 3,
  },
  {
    id: 'product-soda',
    name: 'Refrigerante',
    description: 'Lata de refrigerante, servida gelada.',
    imageUrl: productImage,
    price: 6.5,
    categoryId: 'category-drinks',
    unit: 'lata',
    stockQuantity: 30,
    lowStockThreshold: 8,
  },
  {
    id: 'product-brownie',
    name: 'Brownie com sorvete',
    description: 'Brownie de chocolate servido com sorvete.',
    imageUrl: productImage,
    price: 18,
    categoryId: 'category-desserts',
    unit: 'porção',
    stockQuantity: 6,
    lowStockThreshold: 2,
  },
  {
    id: 'product-pasta',
    name: 'Penne ao molho',
    description: 'Penne com molho de tomate e parmesão.',
    imageUrl: productImage,
    price: 29,
    categoryId: 'category-mains',
    unit: 'porção',
    stockQuantity: 3,
    lowStockThreshold: 4,
  },
]

export const mockTables: DiningTable[] = [
  { id: 'table-1', name: 'Mesa 1', seats: 2, area: 'Salão', active: true },
  { id: 'table-2', name: 'Mesa 2', seats: 4, area: 'Salão', active: true },
  { id: 'table-3', name: 'Mesa 3', seats: 4, area: 'Varanda', active: true },
  { id: 'table-4', name: 'Mesa 4', seats: 6, area: 'Salão', active: true },
  { id: 'table-5', name: 'Mesa 5', seats: 2, area: 'Varanda', active: true },
  { id: 'table-10', name: 'Mesa 10', seats: 4, area: null, active: true },
  { id: 'table-6', name: 'Mesa 6', seats: 2, area: 'Varanda', active: true },
  { id: 'table-12', name: 'Mesa 12', seats: 4, area: 'Salão', active: true },
  {
    id: 'table-99',
    name: 'Mesa 99',
    seats: 2,
    area: 'Depósito',
    active: false,
  },
]

export const mockCustomers: Customer[] = [
  {
    id: 'customer-final',
    name: 'Consumidor Final',
    phone: '',
    idNumber: '123.456.876-52'
  },
  {
    id: 'customer-ana',
    name: 'Ana Ribeiro',
    phone: '(11) 99999-1001',
    idNumber: '529.982.247-25',
  },
  {
    id: 'customer-bruno',
    name: 'Bruno Costa',
    phone: '(11) 99999-1002',
    idNumber: '123.654.756-10'
  },
  {
    id: 'customer-clara',
    name: 'Clara Martins',
    phone: '(11) 99999-1003',
    idNumber: '123.456.789-09',
  },
]

export const mockPaymentMethods: PaymentMethod[] = [
  { id: 'payment-pix', name: 'Pix' },
  { id: 'payment-card', name: 'Cartão' },
  { id: 'payment-cash', name: 'Dinheiro' },
]

export const mockTabs: Tab[] = [
  {
    id: 'tab-demo-201',
    tableId: 'table-2',
    customerId: 'customer-clara',
    status: 'Aberta',
    paymentMethodId: null,
    openedAt: '2026-11-28T11:30:00.000Z',
    closedAt: null,
  },
  {
    id: 'tab-demo-301',
    tableId: 'table-3',
    customerId: 'customer-ana',
    status: 'Pedindo a conta',
    paymentMethodId: null,
    openedAt: '2026-11-28T11:45:00.000Z',
    closedAt: null,
  },
  {
    id: 'tab-demo-401',
    tableId: 'table-4',
    customerId: 'customer-final',
    status: 'Pedindo a conta',
    paymentMethodId: null,
    openedAt: '2026-11-28T12:00:00.000Z',
    closedAt: null,
  },
  {
    id: 'tab-demo-402',
    tableId: 'table-4',
    customerId: 'customer-bruno',
    status: 'Aberta',
    paymentMethodId: null,
    openedAt: '2026-11-28T12:05:00.000Z',
    closedAt: null,
  },
  {
    id: 'tab-demo-501',
    tableId: 'table-5',
    customerId: 'customer-final',
    status: 'Fechada',
    paymentMethodId: 'payment-pix',
    openedAt: '2026-11-28T10:00:00.000Z',
    closedAt: '2026-11-28T10:40:00.000Z',
  },
]

export const mockOrders: Order[] = [
  {
    id: 'order-demo-201a',
    tabId: 'tab-demo-201',
    status: 'Em Andamento',
    notes: 'Servir as bebidas primeiro.',
    createdAt: '2026-11-28T11:35:00.000Z',
    items: [
      {
        id: 'item-demo-201a-1',
        productId: 'product-burger',
        quantity: 2,
        unitPrice: 32.5,
        notes: 'Um sem cebola.',
        cancelled: false,
      },
      {
        id: 'item-demo-201a-2',
        productId: 'product-soda',
        quantity: 2,
        unitPrice: 6.5,
        notes: '',
        cancelled: false,
      },
    ],
  },
  {
    id: 'order-demo-201b',
    tabId: 'tab-demo-201',
    status: 'Pendente',
    notes: '',
    createdAt: '2026-11-28T11:50:00.000Z',
    items: [
      {
        id: 'item-demo-201b-1',
        productId: 'product-brownie',
        quantity: 1,
        unitPrice: 18,
        notes: 'Sem calda.',
        cancelled: false,
      },
    ],
  },
  {
    id: 'order-demo-301',
    tabId: 'tab-demo-301',
    status: 'Em Andamento',
    notes: 'Alergia a amendoim.',
    createdAt: '2026-11-28T11:55:00.000Z',
    items: [
      {
        id: 'item-demo-301-1',
        productId: 'product-burger',
        quantity: 1,
        unitPrice: 32.5,
        notes: 'Pão bem tostado.',
        cancelled: false,
      },
      {
        id: 'item-demo-301-2',
        productId: 'product-soda',
        quantity: 1,
        unitPrice: 6.5,
        notes: '',
        cancelled: false,
      },
    ],
  },
  {
    id: 'order-demo-401',
    tabId: 'tab-demo-401',
    status: 'Entregue',
    notes: '',
    createdAt: '2026-11-28T12:10:00.000Z',
    items: [
      {
        id: 'item-demo-401-1',
        productId: 'product-pizza',
        quantity: 1,
        unitPrice: 46,
        notes: 'Cortar em oito pedaços.',
        cancelled: false,
      },
      {
        id: 'item-demo-401-2',
        productId: 'product-soda',
        quantity: 1,
        unitPrice: 6.5,
        notes: '',
        cancelled: false,
      },
    ],
  },
  {
    id: 'order-demo-402',
    tabId: 'tab-demo-402',
    status: 'Pendente',
    notes: 'Verificar ponto antes de enviar.',
    createdAt: '2026-11-28T12:12:00.000Z',
    items: [
      {
        id: 'item-demo-402-1',
        productId: 'product-burger',
        quantity: 1,
        unitPrice: 32.5,
        notes: 'Bem passado.',
        cancelled: false,
      },
      {
        id: 'item-demo-402-2',
        productId: 'product-brownie',
        quantity: 2,
        unitPrice: 18,
        notes: '',
        cancelled: false,
      },
    ],
  },
  {
    id: 'order-demo-501',
    tabId: 'tab-demo-501',
    status: 'Entregue',
    notes: '',
    createdAt: '2026-11-28T10:10:00.000Z',
    items: [
      {
        id: 'item-demo-501-1',
        productId: 'product-pasta',
        quantity: 1,
        unitPrice: 29,
        notes: '',
        cancelled: false,
      },
    ],
  },
]

export const createInitialRestaurantData = (): RestaurantData => ({
  categories: mockCategories.map((category) => ({ ...category })),
  products: mockProducts.map((product) => ({ ...product })),
  tables: mockTables.map((table) => ({ ...table })),
  customers: mockCustomers.map((customer) => ({ ...customer })),
  paymentMethods: mockPaymentMethods.map((method) => ({ ...method })),
  tabs: mockTabs.map((tab) => ({ ...tab })),
  orders: mockOrders.map((order) => ({
    ...order,
    items: order.items.map((item) => ({ ...item })),
  })),
})
