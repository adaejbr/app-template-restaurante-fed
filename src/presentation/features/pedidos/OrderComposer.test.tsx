// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useRestaurantStore } from '@/data/mock'

import { OrderComposer } from './OrderComposer'

const normalizeSpaces = (text: string | null | undefined): string =>
  (text ?? '').replace(/\u00a0/g, ' ').trim()

const getButton = (name: string): HTMLButtonElement =>
  screen.getByRole('button', { name }) as HTMLButtonElement

describe('OrderComposer', () => {
  beforeEach(() => {
    useRestaurantStore.getState().resetDemoData()
  })

  afterEach(() => {
    cleanup()
  })

  it('inicia em Em Andamento, exibe mesa e comanda e bloqueia envio de pedido vazio', () => {
    render(<OrderComposer tabId="tab-demo-201" />)

    expect(screen.getByText('Mesa 2')).toBeTruthy()
    expect(screen.getByText('tab-demo-201')).toBeTruthy()
    expect(screen.getByText('Em Andamento')).toBeTruthy()

    const totalOutput = screen.getByLabelText('Valor total do pedido')
    expect(totalOutput.tagName).toBe('OUTPUT')
    expect(normalizeSpaces(totalOutput.textContent)).toBe('R$ 0,00')

    expect(getButton('Enviar pedido').disabled).toBe(true)
  })

  it('impede selecionar produto esgotado ou desativado', () => {
    useRestaurantStore.setState((state) => ({
      products: state.products.map((product) =>
        product.id === 'product-soda'
          ? { ...product, active: false }
          : product
      ),
    }))

    render(<OrderComposer tabId="tab-demo-201" />)

    expect(getButton('Adicionar Salada da estação ao pedido').disabled).toBe(
      true
    )
    expect(getButton('Adicionar Refrigerante ao pedido').disabled).toBe(true)
  })

  it('respeita estoque, quantidade mínima 1, filtros e recalcula total ao remover', async () => {
    const user = userEvent.setup()
    render(<OrderComposer tabId="tab-demo-201" />)

    await user.click(getButton('Pratos principais'))
    await user.type(screen.getByLabelText('Buscar no cardápio'), 'Pizza')

    const addPizzaButton = getButton('Adicionar Pizza margherita ao pedido')
    await user.click(addPizzaButton)

    const totalOutput = screen.getByLabelText('Valor total do pedido')
    expect(normalizeSpaces(totalOutput.textContent)).toBe('R$ 46,00')

    const decreaseButton = getButton('Diminuir quantidade de Pizza margherita')
    const increaseButton = getButton('Aumentar quantidade de Pizza margherita')

    expect(decreaseButton.disabled).toBe(true)
    expect(increaseButton.disabled).toBe(false)

    await user.click(increaseButton)
    expect(normalizeSpaces(totalOutput.textContent)).toBe('R$ 92,00')
    expect(increaseButton.disabled).toBe(true)
    expect(addPizzaButton.disabled).toBe(true)

    await user.click(decreaseButton)
    expect(normalizeSpaces(totalOutput.textContent)).toBe('R$ 46,00')
    expect(decreaseButton.disabled).toBe(true)

    await user.click(getButton('Remover Pizza margherita do pedido'))

    expect(normalizeSpaces(totalOutput.textContent)).toBe('R$ 0,00')
    expect(getButton('Enviar pedido').disabled).toBe(true)
  })

  it('preserva observações na submissão e envia pedido válido para Pendente', async () => {
    const user = userEvent.setup()
    const onOrderSubmitted = vi.fn()

    render(
      <OrderComposer
        tabId="tab-demo-201"
        onOrderSubmitted={onOrderSubmitted}
      />
    )

    await user.click(getButton('Adicionar Hambúrguer da casa ao pedido'))
    await user.click(getButton('Adicionar Refrigerante ao pedido'))

    await user.type(
      screen.getByLabelText('Observação para Hambúrguer da casa'),
      'Sem cebola'
    )
    await user.type(
      screen.getByLabelText('Observação do pedido'),
      'Trazer guardanapos'
    )

    const totalOutput = screen.getByLabelText('Valor total do pedido')
    expect(normalizeSpaces(totalOutput.textContent)).toBe('R$ 39,00')

    const submitButton = getButton('Enviar pedido')
    expect(submitButton.disabled).toBe(false)
    await user.click(submitButton)

    expect(onOrderSubmitted).toHaveBeenCalledTimes(1)
    const submittedOrder = onOrderSubmitted.mock.calls[0][0]
    expect(submittedOrder.status).toBe('Pendente')
    expect(submittedOrder.notes).toBe('Trazer guardanapos')
    expect(submittedOrder.items).toHaveLength(2)
    expect(submittedOrder.items[0].notes).toBe('Sem cebola')

    const persisted = useRestaurantStore
      .getState()
      .orders.find((order) => order.id === submittedOrder.id)
    expect(persisted?.status).toBe('Pendente')
    expect(persisted?.notes).toBe('Trazer guardanapos')
    expect(persisted?.items[0].notes).toBe('Sem cebola')
  })

  it('bloqueia edição de pedido em status Pendente ou Entregue', () => {
    const { rerender } = render(
      <OrderComposer tabId="tab-demo-201" orderId="order-demo-201b" />
    )

    expect(screen.getByText(/não permite edição/i).textContent).toContain(
      'Pedido em status Pendente não permite edição.'
    )
    expect(getButton('Adicionar Hambúrguer da casa ao pedido').disabled).toBe(
      true
    )
    expect(
      getButton('Aumentar quantidade de Brownie com sorvete').disabled
    ).toBe(true)
    expect(
      screen.queryByRole('button', {
        name: 'Remover Brownie com sorvete do pedido',
      })
    ).toBeNull()
    expect(
      (screen.getByLabelText('Observação do pedido') as HTMLTextAreaElement)
        .disabled
    ).toBe(true)
    expect(getButton('Pedido já enviado').disabled).toBe(true)

    rerender(<OrderComposer tabId="tab-demo-401" orderId="order-demo-401" />)

    expect(screen.getByText(/não permite edição/i).textContent).toContain(
      'Pedido em status Entregue não permite edição.'
    )
    expect(getButton('Adicionar Hambúrguer da casa ao pedido').disabled).toBe(
      true
    )
    expect(getButton('Aumentar quantidade de Pizza margherita').disabled).toBe(
      true
    )
    expect(getButton('Pedido já enviado').disabled).toBe(true)
  })
})
