import { useState } from 'react';

import { Button } from '@/presentation/components/ui';
import type { StatusPedido } from '@/data/mock/types';
import {
    calcularTotalComanda,
    calcularTotalPedido,
    useComandasMockStore,
    validarFechamentoComanda,
} from '@/data/mock/useComandasMockStore';

export interface FechamentoComandaProps {
    comandaId: number;
    onFechamentoSucesso?: () => void;
    onVoltar?: () => void;
}

const formatarMoeda = (valor: number): string =>
    new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    }).format(valor);

const formatarNumero = (numero: number): string =>
    String(numero).padStart(2, '0');

const estiloStatusPedido: Record<StatusPedido, string> = {
    Entregue: 'bg-success/20 text-success border border-success/40',
    'Em Andamento': 'bg-warning/20 text-warning border border-warning/40',
    Pendente: 'bg-warning/20 text-warning border border-warning/40',
};

export function FechamentoComanda({
    comandaId,
    onFechamentoSucesso,
    onVoltar,
}: FechamentoComandaProps) {
    const [confirmandoComandaId, setConfirmandoComandaId] = useState<
    number | null
    >(null);
    const [erroLocal, setErroLocal] = useState<{
    comandaId: number;
    mensagem: string;
    } | null>(null);
    const [pedidoExpandidoId, setPedidoExpandidoId] = useState<number | null>(
    null,
    );

    const mesas = useComandasMockStore((state) => state.mesas);
    const comandas = useComandasMockStore((state) => state.comandas);
    const pedidos = useComandasMockStore((state) => state.pedidos);
    const fecharComanda = useComandasMockStore((state) => state.fecharComanda);

    const confirmando = confirmandoComandaId === comandaId;
    const mensagemErroLocal =
    erroLocal?.comandaId === comandaId ? erroLocal.mensagem : null;

    const comanda = comandas.find((item) => item.id === comandaId);
    const mesa = comanda
    ? mesas.find((item) => item.id === comanda.mesaId)
    : undefined;
    const pedidosDaComanda = pedidos.filter(
    (pedido) => pedido.comandaId === comandaId,
    );

    const totalConsolidado = calcularTotalComanda(comandaId, pedidos);
    const validacao = validarFechamentoComanda(comanda, pedidos);
    const motivoBloqueio =
        !validacao.podeFechar && 'motivo' in validacao ? validacao.motivo : null;

    if (!comanda) {
        return (
        <section className="w-full max-w-md mx-auto rounded-lg bg-background-secondary border border-background-tertiary p-6 text-text-primary space-y-4">
        <p className="text-body-md text-text-secondary">
            Comanda não encontrada nos dados locais.
        </p>
        {onVoltar && (
            <Button
            variant="ghost"
            size="md"
            className="min-h-[44px]"
            onClick={onVoltar}
            >
            Voltar
            </Button>
        )}
        </section>
    );
    }

    const outrasComandasAbertasNaMesa = comandas.some(
    (item) =>
        item.mesaId === comanda.mesaId &&
        item.id !== comanda.id &&
        item.status === 'Aberta',
    );

    const handleConfirmarFechamento = () => {
    const resultado = fecharComanda(comandaId);

    if (!resultado.podeFechar && 'motivo' in resultado) {
        setErroLocal({ comandaId, mensagem: resultado.motivo });
        setConfirmandoComandaId(null);
        return;
    }

    setErroLocal(null);
    setConfirmandoComandaId(null);
    onFechamentoSucesso?.();
    };

    const comandaFinalizada = comanda.status === 'Finalizada';

    return (
    <section
        aria-label={`Fechamento da Comanda #${formatarNumero(comanda.numero)}`}
        className="w-full max-w-md mx-auto rounded-lg bg-background-secondary border border-background-tertiary p-5 text-text-primary space-y-5 shadow"
        >
        <header className="flex items-start justify-between gap-3 border-b border-background-tertiary pb-4">
        <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-heading-lg font-semibold">
                Fechar Comanda #{formatarNumero(comanda.numero)}
            </h2>
            <span
                className={
                comandaFinalizada
                    ? 'px-2.5 py-0.5 rounded-full text-caption font-medium bg-success/20 text-success'
                    : 'px-2.5 py-0.5 rounded-full text-caption font-medium bg-info/20 text-info'
                }
            >
                {comanda.status}
            </span>
            </div>
            <p className="text-body-sm text-text-secondary">
            {mesa ? `Mesa ${formatarNumero(mesa.numero)}` : 'Mesa não vinculada'}
            {' • '}
            {comanda.clienteNome}
            </p>
        </div>

        {onVoltar && (
            <Button
            variant="ghost"
            size="sm"
            className="min-h-[44px] shrink-0"
            onClick={onVoltar}
            >
            Voltar
            </Button>
        )}
        </header>

        <div className="space-y-3">
        <h3 className="text-heading-sm text-text-secondary">
            Resumo dos Pedidos
        </h3>

        {pedidosDaComanda.length === 0 ? (
            <p className="rounded-md bg-background-tertiary p-4 text-body-sm text-text-muted">
            Nenhum pedido vinculado a esta comanda.
            </p>
        ) : (
            <ul className="space-y-2.5">
            {pedidosDaComanda.map((pedido) => {
                const subtotal = calcularTotalPedido(pedido);
                const estaExpandido = pedidoExpandidoId === pedido.id;

                return (
                <li
                    key={pedido.id}
                    className="rounded-md bg-background-tertiary overflow-hidden"
                >
                    <button
                    type="button"
                    aria-expanded={estaExpandido}
                    className="w-full text-left p-3.5 space-y-2 min-h-[44px] hover:bg-background-hover transition-colors"
                    onClick={() =>
                        setPedidoExpandidoId((atual) =>
                        atual === pedido.id ? null : pedido.id,
                        )
                    }
                    >
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-body-md font-semibold">
                            Pedido #{pedido.numero}
                        </span>
                        <span
                            className={`px-2.5 py-0.5 rounded-full text-caption font-medium ${estiloStatusPedido[pedido.status]}`}
                        >
                            {pedido.status}
                        </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                        <span className="text-body-md font-semibold tabular-nums">
                            {formatarMoeda(subtotal)}
                        </span>
                        <span
                            className="text-text-muted text-body-sm transition-transform"
                            style={{
                            display: 'inline-block',
                            transform: estaExpandido
                                ? 'rotate(180deg)'
                                : 'rotate(0deg)',
                            }}
                        >
                            ▾
                        </span>
                        </div>
                    </div>

                    {!estaExpandido && (
                        <p className="text-body-sm text-text-secondary">
                        {pedido.itens
                            .map(
                            (item) => `${item.quantidade}x ${item.nome}`,
                            )
                            .join(', ')}
                        </p>
                    )}
                    </button>

                    {estaExpandido && (
                    <div className="px-3.5 pb-3.5 space-y-3 border-t border-background-secondary pt-3">
                        <div className="flex flex-wrap gap-x-5 gap-y-1 text-caption">
                        <p className="text-text-secondary">
                            Feito às:{' '}
                            <span className="text-text-primary font-medium">
                            {pedido.criadoEm}
                            </span>
                        </p>
                        <p className="text-text-secondary">
                            Entregue às:{' '}
                            <span className="text-text-primary font-medium">
                            {pedido.entregueEm ?? 'Ainda não entregue'}
                            </span>
                        </p>
                        </div>

                        <table className="w-full text-body-sm">
                        <thead>
                            <tr className="text-text-muted text-caption text-left border-b border-background-secondary">
                            <th className="pb-1.5 font-medium">Item</th>
                            <th className="pb-1.5 font-medium text-right">
                                Qtd
                            </th>
                            <th className="pb-1.5 font-medium text-right">
                                Preço un.
                            </th>
                            <th className="pb-1.5 font-medium text-right">
                                Subtotal
                            </th>
                            </tr>
                        </thead>
                        <tbody>
                            {pedido.itens.map((item) => (
                            <tr
                                key={item.id}
                                className="border-b border-background-secondary/50 last:border-0"
                            >
                                <td className="py-1.5 text-text-primary">
                                {item.nome}
                                </td>
                                <td className="py-1.5 text-right tabular-nums text-text-secondary">
                                {item.quantidade}
                                </td>
                                <td className="py-1.5 text-right tabular-nums text-text-secondary">
                                {formatarMoeda(item.precoUnitario)}
                                </td>
                                <td className="py-1.5 text-right tabular-nums text-text-primary font-medium">
                                {formatarMoeda(
                                    item.quantidade * item.precoUnitario,
                                )}
                                </td>
                            </tr>
                            ))}
                        </tbody>
                        </table>
                    </div>
                    )}
                </li>
                );
            })}
            </ul>
        )}
        </div>

        {comandaFinalizada ? (
        <div
            role="status"
            className="rounded-md border border-success bg-success/10 p-3.5 text-body-sm space-y-1"
        >
            <p className="font-semibold text-success">
            Comanda finalizada com sucesso.
            </p>
            {mesa && (
            <p className="text-text-secondary">
                Status atual da Mesa {formatarNumero(mesa.numero)}:{' '}
                <strong className="text-text-primary">{mesa.status}</strong>.
            </p>
            )}
        </div>
        ) : !validacao.podeFechar ? (
        <div
            role="alert"
            className="rounded-md border border-error bg-error/10 p-3.5 text-body-sm space-y-1"
        >
            <p className="font-semibold text-error">Fechamento indisponível</p>
            <p className="text-text-primary">{motivoBloqueio}</p>
        </div>
        ) : (
        <div
            role="status"
            className="rounded-md border border-success bg-success/10 p-3.5 text-body-sm"
        >
            <p className="text-success font-medium">
            Todos os pedidos entregues. Comanda pronta para fechamento.
            </p>
        </div>
        )}

        {mensagemErroLocal && (
        <div
            role="alert"
            className="rounded-md border border-error bg-error/10 p-3 text-body-sm text-error"
        >
            {mensagemErroLocal}
        </div>
        )}

        <div className="rounded-md bg-background-tertiary p-4 flex items-center justify-between gap-4">
        <div>
            <p className="text-body-sm font-medium text-text-primary">
            Total Consolidado
            </p>
            <p className="text-caption text-text-muted">(somente leitura)</p>
        </div>
        <span
            data-testid="total-consolidado"
            className="text-heading-xl font-bold text-text-primary tabular-nums"
        >
            {formatarMoeda(totalConsolidado)}
        </span>
        </div>

        {!comandaFinalizada && (
        <div className="space-y-3 pt-1">
            {confirmando && validacao.podeFechar ? (
            <div className="rounded-md border border-secondary-500/60 bg-background p-4 space-y-3">
                <p className="text-body-sm text-text-primary">
                Confirmar fechamento da{' '}
                <strong>Comanda #{formatarNumero(comanda.numero)}</strong> no
                valor de <strong>{formatarMoeda(totalConsolidado)}</strong>?
                </p>
                {mesa && (
                <p className="text-caption text-text-secondary">
                    {outrasComandasAbertasNaMesa
                    ? `A Mesa ${formatarNumero(mesa.numero)} continuará Ocupada porque possui outra comanda aberta.`
                    : `Esta é a última comanda aberta: a Mesa ${formatarNumero(mesa.numero)} será liberada para Livre.`}
                </p>
                )}
                <div className="flex flex-col sm:flex-row gap-2">
                <Button
                    type="button"
                    variant="ghost"
                    size="md"
                    className="w-full min-h-[44px]"
                    onClick={() => setConfirmandoComandaId(null)}
                >
                    Cancelar
                </Button>
                <Button
                    type="button"
                    variant="primary"
                    size="md"
                    className="w-full min-h-[44px]"
                    onClick={handleConfirmarFechamento}
                >
                    Confirmar Fechamento
                </Button>
                </div>
            </div>
            ) : (
            <Button
                type="button"
                variant="primary"
                size="lg"
                className="w-full min-h-[44px]"
                disabled={!validacao.podeFechar}
                onClick={() => {
                setErroLocal(null);
                setConfirmandoComandaId(comandaId);
                }}
            >
                Fechar Comanda
            </Button>
            )}
        </div>
        )}
    </section>
    );
}
