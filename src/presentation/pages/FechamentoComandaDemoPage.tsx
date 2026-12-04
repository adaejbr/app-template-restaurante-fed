import { useState } from 'react';

import { Button } from '@/presentation/components/ui';
import { FechamentoComanda } from '@/presentation/features/comandas/FechamentoComanda';
import { useComandasMockStore } from '@/data/mock/useComandasMockStore';

const formatarNumero = (numero: number): string =>
  String(numero).padStart(2, '0');

export default function FechamentoComandaDemoPage() {
  const mesas = useComandasMockStore((state) => state.mesas);
  const comandas = useComandasMockStore((state) => state.comandas);
  const resetarMocks = useComandasMockStore((state) => state.resetarMocks);

  const [comandaSelecionadaId, setComandaSelecionadaId] = useState<number>(4);

  return (
    <main className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-background-tertiary pb-4">
        <div className="space-y-1">
          <h1 className="text-heading-xl font-bold text-text-primary">
            Demonstração — Fechamento de Comanda
          </h1>
          <p className="text-body-sm text-text-secondary">
            Selecione uma comanda abaixo para testar bloqueios, confirmação e
            sincronização das mesas.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="md"
          className="min-h-[44px] shrink-0"
          onClick={resetarMocks}
        >
          Restaurar dados iniciais
        </Button>
      </header>

      <section aria-label="Status atual das mesas" className="space-y-3">
        <h2 className="text-heading-sm text-text-secondary">
          Mesas em tempo real (sincronizadas)
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {mesas.map((mesa) => {
            const comandasAbertas = comandas.filter(
              (c) => c.mesaId === mesa.id && c.status === 'Aberta',
            ).length;

            return (
              <div
                key={mesa.id}
                className="rounded-lg bg-background-secondary border border-background-tertiary p-3 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-body-md font-semibold">
                    Mesa {formatarNumero(mesa.numero)}
                  </span>
                  <span
                    className={
                      mesa.status === 'Livre'
                        ? 'px-2 py-0.5 rounded-full text-caption font-medium bg-status-livre/20 text-status-livre'
                        : 'px-2 py-0.5 rounded-full text-caption font-medium bg-status-ocupada/20 text-status-ocupada'
                    }
                  >
                    {mesa.status}
                  </span>
                </div>
                <p className="text-caption text-text-muted">
                  {comandasAbertas === 0
                    ? 'Sem comandas abertas'
                    : `${comandasAbertas} comanda(s) aberta(s)`}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-label="Seletor de comanda" className="space-y-3">
        <h2 className="text-heading-sm text-text-secondary">
          Escolha uma comanda para inspecionar
        </h2>
        <div className="flex flex-wrap gap-2">
          {comandas.map((comanda) => {
            const selecionada = comanda.id === comandaSelecionadaId;
            return (
              <Button
                key={comanda.id}
                type="button"
                variant={selecionada ? 'secondary' : 'ghost'}
                size="sm"
                className="min-h-[44px] border border-background-tertiary"
                onClick={() => setComandaSelecionadaId(comanda.id)}
              >
                Comanda #{formatarNumero(comanda.numero)} • {comanda.clienteNome} (
                {comanda.status})
              </Button>
            );
          })}
        </div>
      </section>

      <FechamentoComanda comandaId={comandaSelecionadaId} />
    </main>
  );
}
