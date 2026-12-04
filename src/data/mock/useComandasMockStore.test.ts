import { beforeEach, describe, expect, it } from 'vitest';

import {
  calcularTotalComanda,
  calcularTotalPedido,
  useComandasMockStore,
} from '@/data/mock/useComandasMockStore';

describe('useComandasMockStore - fechamento de comanda ', () => {
  beforeEach(() => {
    useComandasMockStore.getState().resetarMocks();
  });

  it('calcula o total por pedido e o total consolidado da comanda a partir dos itens mockados', () => {
    const { pedidos } = useComandasMockStore.getState();
    const pedido101 = pedidos.find((p) => p.id === 101);

    expect(pedido101).toBeDefined();
    expect(calcularTotalPedido(pedido101!)).toBe(68);
    expect(calcularTotalComanda(4, pedidos)).toBe(157);
    expect(calcularTotalComanda(2, pedidos)).toBe(84);
  });

  it('bloqueia o fechamento quando existe pedido Em Andamento e mantém os dados intactos', () => {
    const resultado = useComandasMockStore.getState().fecharComanda(4);

    expect(resultado.podeFechar).toBe(false);
    if (!resultado.podeFechar && 'motivo' in resultado) {
      expect(resultado.motivo).toContain('Pedido #102');
      expect(resultado.motivo).toContain('Em Andamento');
      expect(resultado.pedidoBloqueador?.id).toBe(102);
    }

    const { comandas, mesas } = useComandasMockStore.getState();
    expect(comandas.find((c) => c.id === 4)?.status).toBe('Aberta');
    expect(mesas.find((m) => m.id === 5)?.status).toBe('Ocupada');
  });

  it('bloqueia o fechamento quando existe pedido Pendente e mantém os dados intactos', () => {
    const resultado = useComandasMockStore.getState().fecharComanda(3);

    expect(resultado.podeFechar).toBe(false);
    if (!resultado.podeFechar && 'motivo' in resultado) {
      expect(resultado.motivo).toContain('Pedido #103');
      expect(resultado.motivo).toContain('Pendente');
      expect(resultado.pedidoBloqueador?.id).toBe(103);
    }

    const { comandas, mesas } = useComandasMockStore.getState();
    expect(comandas.find((c) => c.id === 3)?.status).toBe('Aberta');
    expect(mesas.find((m) => m.id === 2)?.status).toBe('Ocupada');
  });

  it('finaliza a comanda e libera a mesa para Livre quando era a última comanda aberta', () => {
    const resultado = useComandasMockStore.getState().fecharComanda(2);

    expect(resultado).toEqual({ podeFechar: true });

    const { comandas, mesas } = useComandasMockStore.getState();
    expect(comandas.find((c) => c.id === 2)?.status).toBe('Finalizada');
    expect(mesas.find((m) => m.id === 3)?.status).toBe('Livre');
  });

  it('mantém a mesa Ocupada enquanto houver outra comanda aberta e só libera na última', () => {
    const primeiroFechamento = useComandasMockStore.getState().fecharComanda(6);
    expect(primeiroFechamento).toEqual({ podeFechar: true });

    let state = useComandasMockStore.getState();
    expect(state.comandas.find((c) => c.id === 6)?.status).toBe('Finalizada');
    expect(state.comandas.find((c) => c.id === 7)?.status).toBe('Aberta');
    expect(state.mesas.find((m) => m.id === 7)?.status).toBe('Ocupada');

    const segundoFechamento = useComandasMockStore.getState().fecharComanda(7);
    expect(segundoFechamento).toEqual({ podeFechar: true });

    state = useComandasMockStore.getState();
    expect(state.comandas.find((c) => c.id === 7)?.status).toBe('Finalizada');
    expect(state.mesas.find((m) => m.id === 7)?.status).toBe('Livre');
  });

  it('impede fechar novamente uma comanda já finalizada ou inexistente', () => {
    expect(useComandasMockStore.getState().fecharComanda(2)).toEqual({
      podeFechar: true,
    });

    const repetido = useComandasMockStore.getState().fecharComanda(2);
    expect(repetido.podeFechar).toBe(false);
    if (!repetido.podeFechar && 'motivo' in repetido) {
      expect(repetido.motivo).toContain('Finalizada');
    }

    const inexistente = useComandasMockStore.getState().fecharComanda(999);
    expect(inexistente.podeFechar).toBe(false);
  });
});
