export type StatusPedido = 'Em Andamento' | 'Pendente' | 'Entregue';
export type StatusDeComanda = 'Aberta' | 'Finalizada' | 'Cancelada';
export type StatusDeMesa = 'Livre' | 'Ocupada';

export interface ItemPedido {
    id: number;
    nome: string;
    quantidade: number;
    precoUnitario: number;
}

export interface Pedido {
    id: number;
    numero: number;
    comandaId: number;
    status: StatusPedido;
    itens: ItemPedido[];
    criadoEm: string;
    entregueEm?: string;
}

export interface Comanda {
    id: number;
    numero: number;
    mesaId: number;
    clienteNome: string;
    status: StatusDeComanda;
}

export interface Mesa {
    id: number;
    numero: number;
    area?: string;
    status: StatusDeMesa;
}

export type ValidacaoFechamento =
    | { podeFechar: true }
    | { podeFechar: false;
        motivo: string;
        pedidoBloqueador?: Pedido;
    };

