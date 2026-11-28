import { create } from 'zustand';

import {
    COMANDAS_INICIAIS,
    MESAS_INICIAIS,
    PEDIDOS_INICIAIS,
} from '@/data/mock/fixtures';

import type {
    Comanda,
    Mesa,
    Pedido,
    ValidacaoFechamento,
} from '@/data/mock/types';

function clonarEstadoInicial(): {
    mesas: Mesa[];
    comandas: Comanda[];
    pedidos: Pedido[];
} {
    return {
    mesas: MESAS_INICIAIS.map((mesa) => ({ ...mesa })),
    comandas: COMANDAS_INICIAIS.map((comanda) => ({ ...comanda })),
    pedidos: PEDIDOS_INICIAIS.map((pedido) => ({
        ...pedido,
        itens: pedido.itens.map((item) => ({ ...item })),
    })),
    };
}

/**
 * Calcula o valor total de um pedido a partir dos seus itens (RN005).
 */
export function calcularTotalPedido(pedido: Pedido): number {
    return pedido.itens.reduce(
    (total, item) => total + item.quantidade * item.precoUnitario,
    0,
    );
}

/**
 * Consolida o valor total de todos os pedidos vinculados a uma comanda.
 */
export function calcularTotalComanda(
    comandaId: number,
    pedidos: Pedido[],
): number {
    return pedidos
    .filter((pedido) => pedido.comandaId === comandaId)
    .reduce((total, pedido) => total + calcularTotalPedido(pedido), 0);
}

/**
 * Valida se uma comanda pode ser fechada segundo RF017 e RN009.
 * Bloqueia caso a comanda não esteja aberta ou exista pedido diferente de "Entregue".
 */
export function validarFechamentoComanda(
    comanda: Comanda | undefined,
    pedidos: Pedido[],
): ValidacaoFechamento {
    if (!comanda) {
    return {
        podeFechar: false,
        motivo: 'Comanda não encontrada nos dados locais.',
    };
    }

    if (comanda.status !== 'Aberta') {
    return {
        podeFechar: false,
        motivo:
        comanda.status === 'Finalizada'
            ? `A Comanda #${String(comanda.numero).padStart(2, '0')} já está Finalizada.`
            : `A Comanda #${String(comanda.numero).padStart(2, '0')} não está elegível para fechamento (status: ${comanda.status}).`,
    };
    }

    const pedidosVinculados = pedidos.filter(
    (pedido) => pedido.comandaId === comanda.id,
    );

    const pedidoBloqueador = pedidosVinculados.find(
    (pedido) => pedido.status !== 'Entregue',
    );

    if (pedidoBloqueador) {
    return {
        podeFechar: false,
        motivo: `Fechamento bloqueado o Pedido #${pedidoBloqueador.numero} ainda está "${pedidoBloqueador.status}". Todos os pedidos devem estar "Entregue".`,
        pedidoBloqueador,
    };
    }

    return { podeFechar: true };
}

export interface ComandasMockState {
    mesas: Mesa[];
    comandas: Comanda[];
    pedidos: Pedido[];
    fecharComanda: (comandaId: number) => ValidacaoFechamento;
    resetarMocks: () => void;
}

export const useComandasMockStore = create<ComandasMockState>()((set, get) => ({
    ...clonarEstadoInicial(),

    fecharComanda: (comandaId: number): ValidacaoFechamento => {
    const { comandas, mesas, pedidos } = get();
    const comandaAlvo = comandas.find((comanda) => comanda.id === comandaId);

    const validacao = validarFechamentoComanda(comandaAlvo, pedidos);
    if (!validacao.podeFechar || !comandaAlvo) {
        return validacao;
    }

    const comandasAtualizadas: Comanda[] = comandas.map((comanda) =>
        comanda.id === comandaId
        ? { ...comanda, status: 'Finalizada' }
        : comanda,
    );

    const aindaTemComandaAbertaNaMesa = comandasAtualizadas.some(
        (comanda) =>
        comanda.mesaId === comandaAlvo.mesaId && comanda.status === 'Aberta',
    );

    const mesasAtualizadas: Mesa[] = mesas.map((mesa) =>
        mesa.id === comandaAlvo.mesaId
        ? {
            ...mesa,
            status: aindaTemComandaAbertaNaMesa ? 'Ocupada' : 'Livre',
            }
        : mesa,
    );

    set({
        comandas: comandasAtualizadas,
        mesas: mesasAtualizadas,
    });

    return { podeFechar: true };
    },

    resetarMocks: () => {
    set(clonarEstadoInicial());
    },
}));
