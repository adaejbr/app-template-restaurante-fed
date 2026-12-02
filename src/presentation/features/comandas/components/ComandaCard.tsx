import { type ComandaMock } from '@/data/mock/comandasMock';

interface ComandaCardProps {
  comanda: ComandaMock;
  total: number;
  onNovoPedido: (comandaId: string) => void;
}

export function ComandaCard({
  comanda,
  total,
  onNovoPedido,
}: ComandaCardProps) {
  return (
    <article className="flex flex-col justify-between space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/90 p-5">
      <div className="space-y-3">
        {/* Identificação clara para evitar erro de lançamento */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-800 font-bold text-emerald-400">
              #{comanda.numero}
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="truncate !text-base font-semibold leading-snug text-white">
                {comanda.clienteNome}
              </h3>
              <span className="text-xs text-zinc-400">
                Mesa {comanda.mesaId}
              </span>
            </div>
          </div>

          {/* Valor total estático (não editável) */}
          <span className="ml-auto shrink-0 text-right text-lg font-bold text-amber-400">
            {total.toLocaleString('pt-BR', {
              style: 'currency',
              currency: 'BRL',
            })}
          </span>
        </div>

        {/* Pedidos agrupados por status (RF016) */}
        <div className="space-y-2 border-t border-zinc-800 pt-3 text-sm">
          {(['EM_ANDAMENTO', 'PENDENTE', 'ENTREGUE'] as const).map((status) => {
            const pedidosDoStatus = comanda.pedidos.filter(
              (p) => p.status === status
            );
            if (pedidosDoStatus.length === 0) return null;

            return (
              <div key={status} className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  {status.replace('_', ' ')} ({pedidosDoStatus.length})
                </p>
                {pedidosDoStatus.map((pedido) => (
                  <div
                    key={pedido.id}
                    className="rounded bg-zinc-800/60 px-2.5 py-1.5 text-xs text-zinc-200"
                  >
                    {pedido.itens
                      .map((i) => `${i.quantidade}x ${i.nome}`)
                      .join(', ')}
                  </div>
                ))}
              </div>
            );
          })}

          {comanda.pedidos.length === 0 && (
            <p className="text-xs italic text-zinc-500">
              Nenhum pedido lançado nesta comanda.
            </p>
          )}
        </div>
      </div>

      {/* Ações da Comanda (RF015) */}
      <div className="flex gap-2 pt-2">
        <button
          type="button"
          onClick={() => onNovoPedido(comanda.id)}
          className="w-full rounded-lg bg-zinc-800 py-2 text-sm font-medium text-white hover:bg-zinc-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400"
        >
          + Novo Pedido
        </button>
      </div>
    </article>
  );
}