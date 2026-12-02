import type { Category, Product, Tab } from '../../domain/entities';

export const DEMO_OUT_OF_STOCK_ID = 'prod-demo-esgotado';

export const MOCK_CATEGORIES: Category[] = [
  {
    id: 'cat-1',
    name: 'Hambúrguer e Espetinhos',
    description: 'Lanches artesanais e espetinhos na brasa',
    imageUrl: '',
  },
  {
    id: 'cat-2',
    name: 'Porções e combos',
    description: 'Porções individuais e combos para compartilhar',
    imageUrl: '',
  },
  {
    id: 'cat-3',
    name: 'Sucos e Bebidas',
    description: 'Sucos naturais, refrigerantes e cervejas',
    imageUrl: '',
  },
];

export const MOCK_PRODUCTS: Product[] = [
  // =========================================================================
  // CATEGORIA 1: HAMBÚRGUER E ESPETINHOS (5 visíveis + 1 inativo)
  // =========================================================================
  {
    id: 'prod-hamb-1',
    categoryId: 'cat-1',
    name: 'X-Burger Artesanal',
    description: 'Pão brioche, blend 180g, cheddar e molho da casa',
    unit: '1 un',
    price: 28.0,
    stockQuantity: 30, // Estoque Alto
    lowStockThreshold: 5,
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80',
    active: false, // Inativo (não aparece)
  },
  {
    id: 'prod-hamb-2',
    categoryId: 'cat-1',
    name: 'X-Bacon Duplo',
    description: 'Dois blends 150g, bacon crocante, cheddar e cebola caramelizada',
    unit: '1 un',
    price: 36.9,
    stockQuantity: 4, // Estoque Baixo/Médio (<= 5)
    lowStockThreshold: 5,
    imageUrl: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=400&q=80',
    active: true,
  },
  {
    id: 'prod-hamb-3',
    categoryId: 'cat-1',
    name: 'X-Salada Clássico',
    description: 'Blend 160g, queijo prato, alface, tomate e maionese verde',
    unit: '1 un',
    price: 25.5,
    stockQuantity: 22, // Estoque Alto
    lowStockThreshold: 5,
    imageUrl: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400&q=80',
    active: true,
  },
  {
    id: 'prod-hamb-4',
    categoryId: 'cat-1',
    name: 'Espetinho de Alcatra',
    description: 'Carne macia na brasa, acompanha farofa e vinagrete',
    unit: '180g',
    price: 16.0,
    stockQuantity: 3, // Estoque Baixo/Médio
    lowStockThreshold: 5,
    imageUrl: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&q=80',
    active: true,
  },
  {
    id: 'prod-hamb-5',
    categoryId: 'cat-1',
    name: 'Espetinho de Frango com Bacon',
    description: 'Cubos de peito de frango enrolados no bacon',
    unit: '180g',
    price: 14.5,
    stockQuantity: 18, // Estoque Alto
    lowStockThreshold: 5,
    imageUrl: 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400&q=80',
    active: true,
  },
  {
    id: 'prod-hamb-esgotado',
    categoryId: 'cat-1',
    name: 'Espetinho de Picanha (Esgotado)',
    description: 'Picanha fatiada na brasa',
    unit: '200g',
    price: 24.0,
    stockQuantity: 0, // Esgotado comum (fica oculto pelo filtro)
    lowStockThreshold: 5,
    imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400&q=80',
    active: true,
  },
  {
    id: 'prod-hamb-inativo',
    categoryId: 'cat-1',
    name: 'Smash Burger Triplo (Inativo)',
    description: 'Item fora de linha no cardápio',
    unit: '1 un',
    price: 39.0,
    stockQuantity: 10,
    lowStockThreshold: 5,
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&q=80',
    active: false, // Inativo (não aparece)
  },

  // =========================================================================
  // CATEGORIA 2: PORÇÕES E COMBOS (6 visíveis incluindo demo esgotado + 1 inativo)
  // =========================================================================
  {
    id: 'prod-porc-1',
    categoryId: 'cat-2',
    name: 'Batata Frita M',
    description: 'Porção média crocante',
    unit: '300g',
    price: 22.9,
    stockQuantity: 42, // Estoque Alto
    lowStockThreshold: 5,
    imageUrl: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400&q=80',
    active: true,
  },
  {
    id: 'prod-porc-2',
    categoryId: 'cat-2',
    name: 'Frango a Passarinho',
    description: 'Iscas e pedaços de frango crocantes com alho',
    unit: '500g',
    price: 38.0,
    stockQuantity: 4, // Estoque Baixo/Médio
    lowStockThreshold: 5,
    imageUrl: 'https://images.unsplash.com/photo-1562967914-608f82629710?w=400&q=80',
    active: true,
  },
  {
    id: 'prod-porc-3',
    categoryId: 'cat-2',
    name: 'Tilápia em Tiras',
    description: 'Filé de tilápia empanado com molho tártaro',
    unit: '500g',
    price: 46.5,
    stockQuantity: 15, // Estoque Alto
    lowStockThreshold: 5,
    imageUrl: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400&q=80',
    active: true,
  },
  {
    id: 'prod-porc-4',
    categoryId: 'cat-2',
    name: 'Anel de Cebola',
    description: 'Onion rings empanados',
    unit: '400g',
    price: 27.5,
    stockQuantity: 3, // Estoque Baixo/Médio
    lowStockThreshold: 5,
    imageUrl: 'https://images.unsplash.com/photo-1639024471283-03518883512d?w=400&q=80',
    active: true,
  },
  {
    id: 'prod-porc-5',
    categoryId: 'cat-2',
    name: 'Combo Família',
    description: 'Frango, batata frita e tilápia',
    unit: 'Frango, batata, peixe',
    price: 78.9,
    stockQuantity: 12, // Estoque Alto
    lowStockThreshold: 3,
    imageUrl: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=400&q=80',
    active: true,
  },
  {
    id: DEMO_OUT_OF_STOCK_ID,
    categoryId: 'cat-2',
    name: 'Batata Rústica',
    description: 'Com alecrim e páprica',
    unit: '500g',
    price: 29.9,
    stockQuantity: 0, // Item esgotado de demonstração (permanece visível em cinza)
    lowStockThreshold: 5,
    imageUrl: 'https://images.unsplash.com/photo-1518013431117-eb1465fa5752?w=400&q=80',
    active: true,
  },
  {
    id: 'prod-porc-inativo',
    categoryId: 'cat-2',
    name: 'Polenta Frita (Inativo)',
    description: 'Item pausado no cardápio',
    unit: '400g',
    price: 21.0,
    stockQuantity: 20,
    lowStockThreshold: 5,
    imageUrl: 'https://images.unsplash.com/photo-1598514982205-f36b96d1e8d4?w=400&q=80',
    active: false, // Inativo (não aparece)
  },

  // =========================================================================
  // CATEGORIA 3: SUCOS E BEBIDAS (5 visíveis + 1 esgotado oculto + 1 inativo)
  // =========================================================================
  {
    id: 'prod-beb-1',
    categoryId: 'cat-3',
    name: 'Suco de Laranja Natural',
    description: 'Copo 500ml gelado',
    unit: '500ml',
    price: 12.0,
    stockQuantity: 35, // Estoque Alto
    lowStockThreshold: 5,
    imageUrl: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=400&q=80',
    active: true,
  },
  {
    id: 'prod-beb-2',
    categoryId: 'cat-3',
    name: 'Coca-Cola Lata',
    description: 'Lata 350ml bem gelada',
    unit: '350ml',
    price: 7.5,
    stockQuantity: 4, // Estoque Baixo/Médio (dispara alerta amarelo)
    lowStockThreshold: 6,
    imageUrl: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400&q=80',
    active: true,
  },
  {
    id: 'prod-beb-3',
    categoryId: 'cat-3',
    name: 'Suco de Morango com Leite',
    description: 'Batido na hora',
    unit: '500ml',
    price: 14.0,
    stockQuantity: 19, // Estoque Alto
    lowStockThreshold: 5,
    imageUrl: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=400&q=80',
    active: true,
  },
  {
    id: 'prod-beb-4',
    categoryId: 'cat-3',
    name: 'Cerveja Long Neck',
    description: 'Garrafa 330ml estupidamente gelada',
    unit: '330ml',
    price: 11.9,
    stockQuantity: 2, // Estoque Baixo/Médio
    lowStockThreshold: 5,
    imageUrl: 'https://images.unsplash.com/photo-1608270586620-248524c67de9?w=400&q=80',
    active: true,
  },
  {
    id: 'prod-beb-5',
    categoryId: 'cat-3',
    name: 'Água Mineral com Gás',
    description: 'Garrafa 500ml',
    unit: '500ml',
    price: 5.0,
    stockQuantity: 48, // Estoque Alto
    lowStockThreshold: 10,
    imageUrl: 'https://images.unsplash.com/photo-1560023907-5f339617ea30?w=400&q=80',
    active: true,
  },
  {
    id: 'prod-beb-esgotado',
    categoryId: 'cat-3',
    name: 'Suco de Abacaxi com Hortelã',
    description: 'Copo 500ml',
    unit: '500ml',
    price: 12.5,
    stockQuantity: 0, // Esgotado comum (oculto pelo filtro)
    lowStockThreshold: 5,
    imageUrl: 'https://images.unsplash.com/photo-1546173159-315724a31696?w=400&q=80',
    active: true,
  },
  {
    id: 'prod-beb-inativo',
    categoryId: 'cat-3',
    name: 'Refrigerante Guaraná 2L (Inativo)',
    description: 'Descontinuado do salão',
    unit: '2000ml',
    price: 15.0,
    stockQuantity: 12,
    lowStockThreshold: 4,
    imageUrl: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=400&q=80',
    active: false, // Inativo (não aparece)
  },
];

export const MOCK_SELECTED_TAB: Tab = {
  id: '104',
  tableId: 'mesa-04',
  customerId: 'cli-01',
  status: 'Aberta',
  paymentMethodId: null,
  openedAt: new Date().toISOString(),
  closedAt: null,
};