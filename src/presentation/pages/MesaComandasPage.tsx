import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { COMANDAS_MOCK, type ComandaMock } from '@/data/mock/comandasMock';
import { ComandaCard } from '@/presentation/features/comandas/components/ComandaCard';

export default function MesaComandasPage() {
  const { mesaId = '5' } = useParams();
  const navigate = useNavigate();

  // Estado local com as comandas mockadas
  const [comandas, setComandas] = useState<ComandaMock[]>(COMANDAS_MOCK);
  const [novoCliente, setNovoCliente] = useState('');
  const [modalAberto, setModalAberto] = useState(false);

  // Filtra apenas comandas não finalizadas desta mesa
  const comandasDaMesa = comandas.filter(
    (c) => c.mesaId === mesaId && c.status !== 'FINALIZADA'
  );

  // Calcula o total de uma comanda sem edição manual
  const calcularTotalComanda = (comanda: ComandaMock) => {
    return comanda.pedidos.reduce((accPedido, pedido) => {
      const totalPedido = pedido.itens.reduce(
        (accItem, item) => accItem + item.quantidade * item.precoUnitario,
        0
      );
      return accPedido + totalPedido;
    }, 0);
  };

  // Cria nova comanda sem alterar as existentes (RF014)
  const handleCriarComanda = (e: React.FormEvent) => {
    e.preventDefault();
    const nomeFinal = novoCliente.trim() || 'Cliente Não Cadastrado';

    const novaComanda: ComandaMock = {
      id: `cmd-${Date.now()}`,
      numero: comandasDaMesa.length + 1,
      mesaId,
      clienteNome: nomeFinal,
      status: 'ABERTA',
      pedidos: [],
    };

    setComandas((prev) => [...prev, novaComanda]);
    setNovoCliente('');
    setModalAberto(false);
  };

  return (
    <main className="mx-auto w-full max-w-md md:max-w-3xl space-y-6 pb-10">
      {/* Cabeçalho da Mesa */}
      <header className="flex items-center justify-between border-b border-zinc-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold">Mesa {mesaId}</h1>
          <p className="text-sm text-zinc-400">
            {comandasDaMesa.length} comanda(s) aberta(s)
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalAberto(true)}
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
        >
          + Nova Comanda
        </button>
      </header>

      {/* Modal simples para abrir comanda (RF014) */}
      {modalAberto && (
        <section className="rounded-xl border border-zinc-700 bg-zinc-900 p-4">
          <form onSubmit={handleCriarComanda} className="space-y-3">
            <h2 className="font-semibold">Abrir Nova Comanda na Mesa {mesaId}</h2>
            <input
              type="text"
              autoFocus
              placeholder="Nome, CPF ou Telefone (deixe vazio para Não Cadastrado)"
              value={novoCliente}
              onChange={(e) => setNovoCliente(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalAberto(false)}
                className="rounded-lg px-3 py-1.5 text-sm text-zinc-400 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-lg bg-emerald-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-emerald-500"
              >
                Confirmar
              </button>
            </div>
          </form>
        </section>
      )}

      {/* EmptyState quando não há comandas */}
      {comandasDaMesa.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-700 p-10 text-center">
          <p className="text-lg font-medium">Nenhuma comanda aberta nesta mesa</p>
          <p className="mt-1 text-sm text-zinc-400">
            Abra uma comanda para começar a lançar pedidos.
          </p>
        </div>
      ) : (
        /* Lista de Comandas Ativas */
        <div className="grid gap-4 md:grid-cols-2">
          {comandasDaMesa.map((comanda) => {
  const total = calcularTotalComanda(comanda);

        return (
            <ComandaCard
            key={comanda.id}
            comanda={comanda}
            total={total}
            onNovoPedido={(comandaId) =>
                navigate(`/mesas/${mesaId}/comandas/${comandaId}/pedidos/novo`)
            }
            />
        );
        })}
        </div>
      )}
    </main>
  );
}