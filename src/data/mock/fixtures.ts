import type { Comanda, Mesa, Pedido } from '@/data/mock/types';

export const MESAS_INICIAIS: Mesa[] = [
    { id: 1, numero: 1, area: 'Salão', status: 'Livre' },
    { id: 2, numero: 2, area: 'Salão', status: 'Ocupada' },
    { id: 3, numero: 3, area: 'Área Externa', status: 'Ocupada' },
    { id: 5, numero: 5, area: 'Salão', status: 'Ocupada' },
    { id: 7, numero: 7, area: 'Área Externa', status: 'Ocupada' },
];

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
];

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
];
