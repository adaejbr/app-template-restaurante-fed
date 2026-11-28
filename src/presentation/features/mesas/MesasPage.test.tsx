import { beforeEach, describe, expect, it } from 'vitest'
import { act, render, screen, within } from '@testing-library/react/pure'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { useRestaurantStore } from '@/data/mock'
import MesasPage from './MesasPage'

function renderMap(path = '/mesas') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <MesasPage />
    </MemoryRouter>
  )
}

describe('tela do mapa de mesas', () => {
  beforeEach(() => useRestaurantStore.getState().resetDemoData())

  it.each(['Clára', '12345678909', '123.456.789-09'])(
    'busca cliente por %s e retira o resultado quando sua comanda é finalizada',
    (query) => {
      renderMap('/mesas?q=' + encodeURIComponent(query))
      expect(screen.getAllByRole('article')).toHaveLength(1)
      expect(screen.getByRole('article')).toHaveAccessibleName(
        'Mesa 2, Ocupada, 1 comanda aberta'
      )
      act(() =>
        useRestaurantStore.getState().closeTab('tab-demo-201', 'payment-pix')
      )
      expect(screen.queryByRole('article')).not.toBeInTheDocument()
      expect(
        screen.getByRole('heading', { name: 'Nenhuma mesa encontrada' })
      ).toBeInTheDocument()
    }
  )

  it('mostra todas as mesas ativas, identificação, área, status e contagens', () => {
    renderMap()
    expect(screen.getAllByRole('article')).toHaveLength(8)
    expect(
      screen.queryByRole('article', { name: /Mesa 99/ })
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('article', { name: 'Mesa 2, Ocupada, 1 comanda aberta' })
    ).toBeInTheDocument()
    const room = screen.getByRole('region', { name: 'Salão' })
    expect(
      within(room)
        .getAllByRole('article')
        .map((table) =>
          within(table).getByRole('heading').getAttribute('aria-label')
        )
    ).toEqual(['Mesa 1', 'Mesa 2', 'Mesa 4', 'Mesa 12'])
    expect(
      screen.getByRole('article', {
        name: 'Mesa 4, Pedindo a conta, 2 comandas abertas'
      })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('article', { name: 'Mesa 5, Livre, 0 comandas abertas' })
    ).toBeInTheDocument()
  })

  it('combina busca por identificação e área sem alterar mesas ou comandas', async () => {
    const user = userEvent.setup()
    const initial = useRestaurantStore.getState()
    renderMap()
    await user.click(screen.getByRole('button', { name: 'Abrir busca' }))
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Área' }),
      'Varanda'
    )
    await user.type(
      screen.getByRole('searchbox', { name: 'Buscar mesa ou cliente' }),
      'Mesa 3'
    )
    expect(screen.getAllByRole('article')).toHaveLength(1)
    expect(screen.getByRole('article')).toHaveAccessibleName(
      'Mesa 3, Pedindo a conta, 1 comanda aberta'
    )
    expect(useRestaurantStore.getState().tables).toBe(initial.tables)
    expect(useRestaurantStore.getState().tabs).toBe(initial.tabs)
    await user.click(screen.getByRole('button', { name: 'Limpar filtros' }))
    expect(screen.getAllByRole('article')).toHaveLength(8)
  })

  it('trata busca vazia de resultados e mesas sem área', async () => {
    const user = userEvent.setup()
    renderMap('/mesas?q=inexistente')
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
    expect(screen.getAllByRole('article')).toHaveLength(1)
    expect(screen.getByRole('article')).toHaveAccessibleName(
      'Mesa 10, Livre, 0 comandas abertas'
    )
  })

  it('trata a ausência de mesas ativas', () => {
    useRestaurantStore.setState((state) => ({
      tables: state.tables.map((table) => ({ ...table, active: false }))
    }))
    renderMap()
    expect(
      screen.getByRole('heading', { name: 'Nenhuma mesa ativa' })
    ).toBeInTheDocument()
    expect(screen.queryByRole('article')).not.toBeInTheDocument()
  })

  it('reflete abertura e fechamento no estado compartilhado sem criar telas desses fluxos', () => {
    renderMap()
    const state = useRestaurantStore.getState()
    let createdTabId = ''
    act(() => {
      createdTabId = state.openTab({ tableId: 'table-1' }).id
    })
    expect(
      screen.getByRole('article', { name: 'Mesa 1, Ocupada, 1 comanda aberta' })
    ).toBeInTheDocument()
    act(() => state.closeTab(createdTabId, 'payment-pix'))
    expect(
      screen.getByRole('article', { name: 'Mesa 1, Livre, 0 comandas abertas' })
    ).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', {
        name: /Nova comanda|Fechar comanda|Solicitar conta/
      })
    ).not.toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('mantém a mesa ocupada até a última comanda ser finalizada no mock', () => {
    renderMap()
    act(() =>
      useRestaurantStore.getState().closeTab('tab-demo-401', 'payment-pix')
    )
    expect(
      screen.getByRole('article', { name: 'Mesa 4, Ocupada, 1 comanda aberta' })
    ).toBeInTheDocument()
    act(() =>
      useRestaurantStore.getState().closeTab('tab-demo-402', 'payment-pix')
    )
    expect(
      screen.getByRole('article', { name: 'Mesa 4, Livre, 0 comandas abertas' })
    ).toBeInTheDocument()
  })

  it('mantém foco e filtros ao recolher a busca pelo teclado', async () => {
    const user = userEvent.setup()
    renderMap()
    await user.click(screen.getByRole('button', { name: 'Abrir busca' }))
    const input = screen.getByRole('searchbox', {
      name: 'Buscar mesa ou cliente'
    })
    expect(input).toHaveFocus()
    await user.type(input, 'Mesa 2')
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Abrir busca' })).toHaveFocus()
    expect(screen.getAllByRole('article')).toHaveLength(1)
  })

  it('filtra por status e mantém as contagens e o atalho de contas coerentes', async () => {
    const user = userEvent.setup()
    renderMap()
    await user.click(screen.getByRole('button', { name: 'Livres 5' }))
    expect(screen.getAllByRole('article')).toHaveLength(5)
    expect(screen.getByRole('button', { name: 'Conta 2' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Todas 8' }))
    await user.click(
      screen.getByRole('button', { name: 'Ver mesas pedindo conta' })
    )
    expect(screen.getAllByRole('article')).toHaveLength(2)
    expect(screen.getByRole('button', { name: 'Conta 2' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
  })
})
