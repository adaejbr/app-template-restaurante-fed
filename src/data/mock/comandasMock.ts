export interface ItemPedidoMock {
  id: string;
  nome: string;
  quantidade: number;
  precoUnitario: number;
}

export interface PedidoMock {
  id: string;
  status: 'EM_ANDAMENTO' | 'PENDENTE' | 'ENTREGUE';
  itens: ItemPedidoMock[];
}

export interface ComandaMock {
  id: string;
  numero: number;
  mesaId: string;
  clienteNome: string;
  status: 'ABERTA' | 'FINALIZADA';
  pedidos: PedidoMock[];
}

export const COMANDAS_MOCK: ComandaMock[] = [
  {
    id: 'cmd-1',
    numero: 1,
    mesaId: '1',
    clienteNome: 'Cibeli',
    status: 'ABERTA',
    pedidos: [
      {
        id: 'ped-1',
        status: 'ENTREGUE',
        itens: [{ id: 'i-1', nome: 'Batata M', quantidade: 2, precoUnitario: 18.0 }],
      },
      {
        id: 'ped-2',
        status: 'EM_ANDAMENTO',
        itens: [{ id: 'i-2', nome: 'Suco de Laranja', quantidade: 1, precoUnitario: 10.0 }],
      },
    ],
  },
  {
    id: 'cmd-2',
    numero: 1,
    mesaId: '2',
    clienteNome: 'Cliente Não Cadastrado',
    status: 'ABERTA',
    pedidos: [
      {
        id: 'ped-3',
        status: 'PENDENTE',
        itens: [{ id: 'i-3', nome: 'X-Salada', quantidade: 1, precoUnitario: 28.5 }],
      },
    ],
  },
  {
    id: 'cmd-3',
    numero: 2,
    mesaId: '2',
    clienteNome: 'Leandro',
    status: 'ABERTA',
    pedidos: [
      {
        id: 'ped-4',
        status: 'ENTREGUE',
        itens: [{ id: 'i-3', nome: 'X-Burguer', quantidade: 2, precoUnitario: 28.5 }],
      },
    ],
  },
];