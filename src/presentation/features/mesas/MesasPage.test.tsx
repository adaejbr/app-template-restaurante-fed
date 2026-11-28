import { beforeEach, describe, expect, it } from 'vitest'
import { act, render, screen, within } from '@testing-library/react/pure'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { useRestaurantStore } from '@/data/mock'
import MesasPage from './MesasPage'
import MesaPage from './MesaPage'

function CurrentLocation() {
  const { pathname, search } = useLocation()
  return <output data-testid="current-location">{pathname + search}</output>
}

function renderMesas(path = '/mesas') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <CurrentLocation />
      <Routes>
        <Route path="/mesas" element={<MesasPage />} />
        <Route path="/mesas/:tableId" element={<MesaPage />} />
      </Routes>
    </MemoryRouter>
  )
}

const tableLinks = () => screen.getAllByRole('link', { name: /^Mesa \d+,/ })

describe('mapa e navegação de mesas', () => {
  beforeEach(() => useRestaurantStore.getState().resetDemoData())

  it('exibe identificação, área, status e contagem de todas as mesas ativas', () => {
    renderMesas()
    expect(
      tableLinks().map((link) =>
        within(link).getByRole('heading').getAttribute('aria-label')
      )
    ).toEqual([
      'Mesa 1',
      'Mesa 2',
      'Mesa 4',
      'Mesa 12',
      'Mesa 3',
      'Mesa 5',
      'Mesa 6',
      'Mesa 10'
    ])
    const occupied = screen.getByRole('link', {
      name: 'Mesa 4, Pedindo a conta, 2 comandas abertas'
    })
    expect(within(occupied).queryByText(/Salão/)).not.toBeInTheDocument()
    expect(
      within(screen.getByRole('region', { name: 'Salão' })).getAllByRole('link')
    ).toContain(occupied)
    expect(within(occupied).getByTitle('R$ 121,00')).toBeInTheDocument()
    expect(within(occupied).getByText('2 comandas')).toBeInTheDocument()
    expect(
      screen.getByRole('link', {
        name: 'Mesa 3, Pedindo a conta, 1 comanda aberta'
      })
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('link', { name: /Mesa 99/ })
    ).not.toBeInTheDocument()
    const free = screen.getByRole('link', {
      name: 'Mesa 1, Livre, 0 comandas abertas'
    })
    expect(within(free).queryByText(/comanda/)).not.toBeInTheDocument()
    expect(within(free).queryByText(/R\$/)).not.toBeInTheDocument()
  })

  it('abre a busca por ícone, encontra cliente e recolhe com Escape sem apagar filtros', async () => {
    const user = userEvent.setup()
    const initial = useRestaurantStore.getState()
    renderMesas()
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('combobox', { name: 'Área' })
    ).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Abrir busca' }))
    const search = screen.getByRole('searchbox', {
      name: 'Buscar mesa ou cliente'
    })
    expect(search).toHaveFocus()
    await user.type(search, 'Clára')
    expect(tableLinks()).toHaveLength(1)
    expect(tableLinks()[0]).toHaveAccessibleName(
      'Mesa 2, Ocupada, 1 comanda aberta'
    )
    expect(screen.getByRole('button', { name: 'Todas 1' })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Ocupadas 1' })
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Conta 0' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Abrir busca' })).toHaveFocus()
    expect(tableLinks()).toHaveLength(1)
    await user.click(screen.getByRole('button', { name: 'Abrir busca' }))
    expect(screen.getByRole('searchbox')).toHaveValue('Clára')
    expect(useRestaurantStore.getState().tables).toBe(initial.tables)
    expect(useRestaurantStore.getState().tabs).toBe(initial.tabs)
    expect(useRestaurantStore.getState().orders).toBe(initial.orders)
  })

  it('mantém contagens dos outros estados ao filtrar e usa o alerta como atalho para contas', async () => {
    const user = userEvent.setup()
    renderMesas()
    expect(screen.getByRole('button', { name: 'Todas 8' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    await user.click(screen.getByRole('button', { name: 'Livres 5' }))
    expect(tableLinks()).toHaveLength(5)
    expect(
      screen.getByRole('button', { name: 'Ocupadas 1' })
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Conta 2' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Todas 8' }))
    await user.click(
      screen.getByRole('button', { name: 'Ver mesas pedindo conta' })
    )
    expect(tableLinks()).toHaveLength(2)
    expect(screen.getByRole('button', { name: 'Conta 2' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    expect(
      screen.getByRole('heading', { level: 1, name: 'Mesas' })
    ).toHaveFocus()
    expect(
      tableLinks().every((link) =>
        link.getAttribute('aria-label')?.includes('Pedindo a conta')
      )
    ).toBe(true)
  })

  it('combina busca e área sem alterar mesas ou comandas, e permite limpar', async () => {
    const user = userEvent.setup()
    const initial = useRestaurantStore.getState()
    renderMesas()
    await user.click(screen.getByRole('button', { name: 'Abrir busca' }))
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Área' }),
      'Varanda'
    )
    await user.type(
      screen.getByRole('searchbox', { name: 'Buscar mesa ou cliente' }),
      'mesa 3'
    )
    expect(tableLinks()).toHaveLength(1)
    expect(tableLinks()[0]).toHaveAccessibleName(
      'Mesa 3, Pedindo a conta, 1 comanda aberta'
    )
    expect(useRestaurantStore.getState().tables).toBe(initial.tables)
    expect(useRestaurantStore.getState().tabs).toBe(initial.tabs)
    await user.click(screen.getByRole('button', { name: 'Limpar filtros' }))
    expect(tableLinks()).toHaveLength(8)
  })

  it('trata nenhum resultado e oferece opção para mesas sem área', async () => {
    const user = userEvent.setup()
    renderMesas('/mesas?q=inexistente')
    expect(
      screen.getByRole('heading', { name: 'Nenhuma mesa encontrada' })
    ).toBeInTheDocument()
    await user.click(
      screen.getAllByRole('button', { name: 'Limpar filtros' })[0]
    )
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Área' }),
      '__sem_area__'
    )
    expect(tableLinks()).toHaveLength(1)
    expect(tableLinks()[0]).toHaveAccessibleName(
      'Mesa 10, Livre, 0 comandas abertas'
    )
  })

  it('trata ausência de mesas ativas e protege links diretos inválidos', () => {
    useRestaurantStore.setState((state) => ({
      tables: state.tables.map((table) => ({ ...table, active: false }))
    }))
    renderMesas()
    expect(
      screen.getByRole('heading', { name: 'Nenhuma mesa ativa' })
    ).toBeInTheDocument()
  })

  it.each(['/mesas/table-99', '/mesas/missing'])(
    'informa mesa indisponível em %s',
    (path) => {
      renderMesas(path)
      expect(
        screen.getByRole('heading', { name: 'Mesa indisponível' })
      ).toBeInTheDocument()
      expect(
        screen.getByRole('link', { name: 'Voltar ao mapa' })
      ).toBeInTheDocument()
      expect(
        screen.queryByRole('button', { name: 'Abrir comanda' })
      ).not.toBeInTheDocument()
    }
  )

  it('abre comanda em mesa livre e reflete a ocupação ao voltar, preservando filtros', async () => {
    const user = userEvent.setup()
    renderMesas('/mesas?area=Sal%C3%A3o&q=Mesa+1')
    await user.click(
      screen.getByRole('link', { name: 'Mesa 1, Livre, 0 comandas abertas' })
    )
    expect(
      screen.getByRole('heading', { name: 'Mesa pronta para receber' })
    ).toBeInTheDocument()
    expect(screen.getByText('Livre')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Nova comanda' }))
    expect(
      screen.getByRole('dialog', { name: 'Nova comanda' })
    ).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Cliente' })).toHaveFocus()
    await user.click(screen.getByRole('button', { name: 'Abrir comanda' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Nova comanda' })).toHaveFocus()
    expect(
      screen.getByRole('article', { name: 'Comanda de Consumidor Final' })
    ).toBeInTheDocument()
    expect(screen.getByText('Ocupada')).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'Voltar ao mapa' }))
    expect(
      screen.getByRole('searchbox', { name: 'Buscar mesa ou cliente' })
    ).toHaveValue('Mesa 1')
    expect(screen.getByRole('combobox', { name: 'Área' })).toHaveValue('Salão')
    expect(
      screen.getByRole('link', { name: 'Mesa 1, Ocupada, 1 comanda aberta' })
    ).toBeInTheDocument()
  })

  it('navega por teclado e filtra por status', async () => {
    const user = userEvent.setup()
    renderMesas()
    screen.getByRole('button', { name: 'Conta 2' }).focus()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('button', { name: 'Conta 2' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    expect(tableLinks()).toHaveLength(2)
    screen
      .getByRole('link', { name: 'Mesa 3, Pedindo a conta, 1 comanda aberta' })
      .focus()
    await user.keyboard('{Enter}')
    expect(
      screen.getByRole('heading', { level: 1, name: 'Mesa 3' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('article', { name: 'Comanda de Ana Ribeiro' })
    ).toBeInTheDocument()
  })

  it('permite comanda adicional em mesa ocupada e solicitar conta', async () => {
    const user = userEvent.setup()
    renderMesas('/mesas/table-4')
    await user.click(screen.getByRole('button', { name: 'Nova comanda' }))
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Cliente' }),
      'customer-ana'
    )
    await user.click(screen.getByRole('button', { name: 'Abrir comanda' }))
    const card = screen.getByRole('article', { name: 'Comanda de Ana Ribeiro' })
    await user.click(
      within(card).getByRole('button', {
        name: 'Expandir comanda de Ana Ribeiro'
      })
    )
    await user.click(screen.getByRole('button', { name: 'Solicitar conta' }))
    await user.click(screen.getByRole('link', { name: 'Voltar ao mapa' }))
    expect(
      screen.getByRole('link', {
        name: 'Mesa 4, Pedindo a conta, 3 comandas abertas'
      })
    ).toBeInTheDocument()
  })

  it('expande os pedidos com seus valores e informa o bloqueio de fechamento', async () => {
    const user = userEvent.setup()
    const initialOrders = useRestaurantStore.getState().orders
    renderMesas('/mesas/table-2')
    await user.click(
      screen.getByRole('button', { name: 'Expandir comanda de Clara Martins' })
    )
    expect(
      screen.getByRole('button', { name: 'Fechar comanda' })
    ).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByText('0 de 2 pedidos prontos')).toBeInTheDocument()
    const toggle = screen.getByRole('button', {
      name: 'Ver pedidos de Clara Martins'
    })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(
      screen.queryByRole('region', { name: 'Pedidos de Clara Martins' })
    ).not.toBeInTheDocument()
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    const details = screen.getByRole('region', {
      name: 'Pedidos de Clara Martins'
    })
    expect(
      within(details).getByRole('heading', { name: 'Pedido #201a' })
    ).toBeInTheDocument()
    expect(
      within(details).getByRole('heading', { name: 'Pedido #201b' })
    ).toBeInTheDocument()
    expect(
      within(details).getByText('2× Hambúrguer da casa')
    ).toBeInTheDocument()
    expect(within(details).getByText('2× Refrigerante')).toBeInTheDocument()
    expect(within(details).getByText('R$ 78,00')).toBeInTheDocument()
    expect(within(details).getByText('R$ 65,00')).toBeInTheDocument()
    expect(within(details).getAllByText('R$ 18,00').length).toBeGreaterThan(0)
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(
      screen.queryByRole('region', { name: 'Pedidos de Clara Martins' })
    ).not.toBeInTheDocument()
    expect(useRestaurantStore.getState().orders).toBe(initialOrders)
  })

  it('expande a comanda correta na lista e desconsidera itens cancelados nos valores', async () => {
    const user = userEvent.setup()
    useRestaurantStore
      .getState()
      .cancelOrderItem('order-demo-402', 'item-demo-402-1')
    renderMesas('/mesas/table-4')
    expect(
      screen.queryByRole('button', { name: /Ver pedidos de/ })
    ).not.toBeInTheDocument()
    const compact = screen.getByRole('article', {
      name: 'Comanda de Bruno Costa'
    })
    await user.click(
      within(compact).getByRole('button', {
        name: 'Expandir comanda de Bruno Costa'
      })
    )
    await user.click(
      screen.getByRole('button', { name: 'Ver pedidos de Bruno Costa' })
    )
    const details = screen.getByRole('region', {
      name: 'Pedidos de Bruno Costa'
    })
    expect(
      within(details).getByText('2× Brownie com sorvete')
    ).toBeInTheDocument()
    expect(within(details).getAllByText('R$ 36,00').length).toBeGreaterThan(0)
    expect(within(details).queryByText(/Hambúrguer/)).not.toBeInTheDocument()
    expect(within(details).queryByText(/Pizza/)).not.toBeInTheDocument()
    await user.click(
      screen.getByRole('button', { name: 'Recolher comanda de Bruno Costa' })
    )
    await user.click(
      screen.getByRole('button', {
        name: 'Expandir comanda de Consumidor Final'
      })
    )
    expect(
      screen.getByRole('button', { name: 'Ver pedidos de Consumidor Final' })
    ).toHaveAttribute('aria-expanded', 'false')
    expect(
      screen.queryByRole('region', { name: /Pedidos de/ })
    ).not.toBeInTheDocument()
  })

  it('explica o bloqueio ao tocar, acompanha o progresso e destaca apenas o fechamento após pedir a conta', async () => {
    const user = userEvent.setup()
    const originalTabs = useRestaurantStore.getState().tabs
    renderMesas('/mesas/table-2')
    await user.click(
      screen.getByRole('button', { name: 'Expandir comanda de Clara Martins' })
    )
    const card = screen.getByRole('article', {
      name: 'Comanda de Clara Martins'
    })
    const closeButton = within(card).getByRole('button', {
      name: 'Fechar comanda'
    })
    expect(
      within(card).getByText('Comanda #201').closest('p')
    ).toHaveTextContent(/Comanda #201.*2 pedidos/)
    expect(
      within(card).getByRole('progressbar', { name: 'Pedidos prontos' })
    ).toHaveAttribute('aria-valuenow', '0')
    await user.click(closeButton)
    const explanation = screen.getByRole('dialog', {
      name: 'Pedidos pendentes'
    })
    expect(
      within(explanation).getByText(/Faltam 2 pedidos/)
    ).toBeInTheDocument()
    expect(useRestaurantStore.getState().tabs).toBe(originalTabs)
    await user.click(
      within(explanation).getByRole('button', { name: 'Ver pedidos pendentes' })
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(
      within(card).getByRole('region', { name: 'Pedidos de Clara Martins' })
    ).toBeInTheDocument()

    act(() =>
      useRestaurantStore
        .getState()
        .updateOrderStatus('order-demo-201a', 'Entregue')
    )
    expect(within(card).getByText('1 de 2 pedidos prontos')).toBeInTheDocument()
    expect(within(card).getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '1'
    )
    expect(closeButton).toHaveAttribute('aria-disabled', 'true')
    act(() =>
      useRestaurantStore
        .getState()
        .updateOrderStatus('order-demo-201b', 'Entregue')
    )
    expect(within(card).getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '2'
    )
    expect(
      within(card).getByText('Todos os pedidos prontos')
    ).toBeInTheDocument()
    expect(closeButton).toHaveAttribute('aria-disabled', 'false')
    await user.click(
      within(card).getByRole('button', { name: 'Solicitar conta' })
    )
    expect(within(card).getByText('Conta pedida')).toBeInTheDocument()
    expect(
      within(card).queryByRole('button', { name: 'Solicitar conta' })
    ).not.toBeInTheDocument()
    expect(closeButton).toHaveFocus()
    await user.click(closeButton)
    expect(
      within(card).getByRole('form', { name: 'Fechamento de Clara Martins' })
    ).toBeInTheDocument()
  })

  it('cancela a seleção de cliente sem criar comanda e devolve o foco a Nova comanda', async () => {
    const user = userEvent.setup()
    const initialTabs = useRestaurantStore.getState().tabs
    renderMesas('/mesas/table-1')
    const addButton = screen.getByRole('button', { name: 'Nova comanda' })
    expect(
      screen.queryByRole('heading', { name: 'Comandas' })
    ).not.toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await user.click(addButton)
    expect(document.body.style.overflow).toBe('hidden')
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Cliente' }),
      'customer-ana'
    )
    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(useRestaurantStore.getState().tabs).toBe(initialTabs)
    expect(addButton).toHaveFocus()
    expect(document.body.style.overflow).toBe('')

    await user.click(addButton)
    expect(screen.getByRole('combobox', { name: 'Cliente' })).toHaveValue(
      'customer-final'
    )
    await user.click(screen.getByRole('button', { name: 'Fechar janela' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(useRestaurantStore.getState().tabs).toBe(initialTabs)
    expect(addButton).toHaveFocus()
  })

  it('fecha direto pela lista ou pelo detalhe e libera somente após a última comanda', async () => {
    const user = userEvent.setup()
    useRestaurantStore
      .getState()
      .updateOrderStatus('order-demo-402', 'Entregue')
    renderMesas('/mesas/table-4')
    expect(screen.getByText('Conta')).toBeInTheDocument()
    for (const customer of ['Consumidor Final', 'Bruno Costa']) {
      if (customer === 'Consumidor Final') {
        await user.click(
          screen.getByRole('button', {
            name: 'Fechar comanda de Consumidor Final'
          })
        )
      } else {
        await user.click(
          screen.getByRole('button', {
            name: 'Expandir comanda de Bruno Costa'
          })
        )
        await user.click(screen.getByRole('button', { name: 'Fechar comanda' }))
      }
      const card = screen.getByRole('article', {
        name: 'Comanda de ' + customer
      })
      await user.selectOptions(
        within(card).getByRole('combobox', { name: 'Forma de pagamento' }),
        'payment-pix'
      )
      await user.click(
        within(card).getByRole('button', { name: 'Confirmar fechamento' })
      )
      expect(
        screen.getByRole('heading', { level: 1, name: 'Mesa 4' })
      ).toHaveFocus()
      if (customer === 'Consumidor Final') {
        expect(
          screen.getByRole('article', { name: 'Comanda de Bruno Costa' })
        ).toBeInTheDocument()
        expect(screen.getByText('Ocupada')).toBeInTheDocument()
      }
    }
    expect(
      screen.getByRole('heading', { name: 'Mesa pronta para receber' })
    ).toBeInTheDocument()
    expect(screen.getByText('Livre')).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'Voltar ao mapa' }))
    expect(
      screen.getByRole('link', { name: 'Mesa 4, Livre, 0 comandas abertas' })
    ).toBeInTheDocument()
  })

  it('mantém a lista compacta, ordena por urgência e não repete ações do detalhe', () => {
    renderMesas('/mesas/table-4')
    expect(
      screen
        .getAllByRole('article')
        .map((card) => card.getAttribute('aria-label'))
    ).toEqual(['Comanda de Consumidor Final', 'Comanda de Bruno Costa'])
    expect(screen.getByText('2 comandas em aberto')).toBeInTheDocument()
    expect(screen.getByText('R$ 121,00')).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Solicitar conta' })
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /Ver pedidos de/ })
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Fechar comanda de Consumidor Final' })
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Fechar comanda de Bruno Costa' })
    ).not.toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '1'
    )
    expect(screen.getByText('1 para servir')).toBeInTheDocument()
  })

  it('expande e recolhe na mesma página sem perder os filtros nem o foco', async () => {
    const user = userEvent.setup()
    renderMesas('/mesas/table-2?q=Mesa+2&area=Sal%C3%A3o')
    expect(screen.getByText(/1 comanda/).closest('div')).toHaveTextContent(
      '1 comanda · R$ 96,00 em aberto'
    )
    expect(screen.queryByText('Total em aberto')).not.toBeInTheDocument()
    await user.click(
      screen.getByRole('button', { name: 'Expandir comanda de Clara Martins' })
    )
    expect(
      screen.getByRole('button', { name: 'Solicitar conta' })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 1, name: 'Mesa 2' })
    ).toBeInTheDocument()
    expect(screen.getByTestId('current-location')).toHaveTextContent(
      '/mesas/table-2?q=Mesa+2&area=Sal%C3%A3o'
    )
    const collapse = screen.getByRole('button', {
      name: 'Recolher comanda de Clara Martins'
    })
    expect(collapse).toHaveAttribute('aria-expanded', 'true')
    expect(collapse).toHaveFocus()
    await user.click(collapse)
    const expand = screen.getByRole('button', {
      name: 'Expandir comanda de Clara Martins'
    })
    expect(expand).toHaveAttribute('aria-expanded', 'false')
    expect(expand).toHaveFocus()
    expect(
      screen.queryByRole('button', { name: 'Solicitar conta' })
    ).not.toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: 'Voltar ao mapa' }))
    expect(
      screen.getByRole('searchbox', { name: 'Buscar mesa ou cliente' })
    ).toHaveValue('Mesa 2')
    expect(screen.getByRole('combobox', { name: 'Área' })).toHaveValue('Salão')
  })

  it('permite expandir por teclado e mantém as outras comandas na lista', async () => {
    const user = userEvent.setup()
    renderMesas('/mesas/table-4')
    const expand = screen.getByRole('button', {
      name: 'Expandir comanda de Bruno Costa'
    })
    expand.focus()
    await user.keyboard('{Enter}')
    expect(screen.getAllByRole('article')).toHaveLength(2)
    expect(
      screen.getByRole('button', {
        name: 'Expandir comanda de Consumidor Final'
      })
    ).toHaveAttribute('aria-expanded', 'false')
    expect(screen.getByTestId('current-location')).toHaveTextContent(
      '/mesas/table-4'
    )
    await user.keyboard(' ')
    expect(
      screen.getByRole('button', { name: 'Expandir comanda de Bruno Costa' })
    ).toHaveFocus()
  })
})
