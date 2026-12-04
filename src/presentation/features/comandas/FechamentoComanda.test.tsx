// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useComandasMockStore } from '@/data/mock/useComandasMockStore';
import { FechamentoComanda } from '@/presentation/features/comandas/FechamentoComanda';

describe('FechamentoComanda', () => {
  beforeEach(() => {
    useComandasMockStore.getState().resetarMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('exibe resumo por pedido, total não editável e bloqueia fechamento com pedido não entregue', () => {
    render(<FechamentoComanda comandaId={4} />);

    expect(screen.getByText(/Fechar Comanda #04/i)).toBeTruthy();
    expect(screen.getByText('Pedido #101')).toBeTruthy();
    expect(screen.getByText('Pedido #102')).toBeTruthy();

    const alerta = screen.getByRole('alert');
    expect(alerta.textContent).toContain('Pedido #102');
    expect(alerta.textContent).toContain('Em Andamento');

    const total = screen.getByTestId('total-consolidado');
    expect(total.textContent).toContain('157,00');
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.queryByRole('spinbutton')).toBeNull();

    const botaoFechar = screen.getByRole('button', {
      name: 'Fechar Comanda',
    }) as HTMLButtonElement;
    expect(botaoFechar.disabled).toBe(true);
  });

  it('exige confirmação antes de finalizar e atualiza comanda e mesa após confirmar', async () => {
    const user = userEvent.setup();
    const onSucesso = vi.fn();

    render(
      <FechamentoComanda comandaId={2} onFechamentoSucesso={onSucesso} />,
    );

    const botaoFechar = screen.getByRole('button', {
      name: 'Fechar Comanda',
    }) as HTMLButtonElement;
    expect(botaoFechar.disabled).toBe(false);

    await user.click(botaoFechar);
    expect(screen.getByText(/Confirmar fechamento da/i)).toBeTruthy();
    expect(onSucesso).not.toHaveBeenCalled();
    expect(
      useComandasMockStore.getState().comandas.find((c) => c.id === 2)?.status,
    ).toBe('Aberta');

    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByText(/Confirmar fechamento da/i)).toBeNull();
    expect(
      useComandasMockStore.getState().comandas.find((c) => c.id === 2)?.status,
    ).toBe('Aberta');

    await user.click(screen.getByRole('button', { name: 'Fechar Comanda' }));
    await user.click(
      screen.getByRole('button', { name: 'Confirmar Fechamento' }),
    );

    expect(onSucesso).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/Comanda finalizada com sucesso/i)).toBeTruthy();

    const { comandas, mesas } = useComandasMockStore.getState();
    expect(comandas.find((c) => c.id === 2)?.status).toBe('Finalizada');
    expect(mesas.find((m) => m.id === 3)?.status).toBe('Livre');
  });

  it('informa na confirmação quando outra comanda mantém a mesa ocupada', async () => {
    const user = userEvent.setup();

    render(<FechamentoComanda comandaId={6} />);

    await user.click(screen.getByRole('button', { name: 'Fechar Comanda' }));
    expect(screen.getByText(/Mesa 07 continuará Ocupada/i)).toBeTruthy();

    await user.click(
      screen.getByRole('button', { name: 'Confirmar Fechamento' }),
    );

    const { comandas, mesas } = useComandasMockStore.getState();
    expect(comandas.find((c) => c.id === 6)?.status).toBe('Finalizada');
    expect(mesas.find((m) => m.id === 7)?.status).toBe('Ocupada');
  });

  it('expande pedido ao clicar e mostra horários e preço unitário dos itens', async () => {
    const user = userEvent.setup();

    render(<FechamentoComanda comandaId={4} />);

    const botaoPedido101 = screen.getByRole('button', {
      name: /Pedido #101/,
    });
    expect(botaoPedido101.getAttribute('aria-expanded')).toBe('false');

    expect(screen.queryByText('Feito às:')).toBeNull();
    expect(screen.queryByText('Chopp IPA')).toBeNull();

    await user.click(botaoPedido101);

    expect(botaoPedido101.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText('19:05')).toBeTruthy();
    expect(screen.getByText('19:28')).toBeTruthy();
    expect(screen.getByText('Chopp IPA')).toBeTruthy();
    expect(screen.getByText('Porção Batata')).toBeTruthy();

    await user.click(botaoPedido101);
    expect(botaoPedido101.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByText('Chopp IPA')).toBeNull();
  });

  it('mostra "Ainda não entregue" para pedido Em Andamento expandido', async () => {
    const user = userEvent.setup();

    render(<FechamentoComanda comandaId={4} />);

    const botaoPedido102 = screen.getByRole('button', {
      name: /Pedido #102/,
    });

    await user.click(botaoPedido102);

    expect(screen.getByText('19:40')).toBeTruthy();
    expect(screen.getByText('Ainda não entregue')).toBeTruthy();
    expect(screen.getByText('Picanha na Chapa')).toBeTruthy();
  });
});
