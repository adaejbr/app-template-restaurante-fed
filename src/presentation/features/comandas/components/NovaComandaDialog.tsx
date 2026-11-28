import { useId, useState, type FormEvent } from 'react'
import { useRestaurantStore } from '@/data/mock'
import { Button } from '@/presentation/components/ui'
import { Modal } from '@/presentation/components/ui/Modal'

interface NovaComandaDialogProps {
  tableId: string
  tableName: string
  onClose: () => void
  onCreated: () => void
}

export function NovaComandaDialog({
  tableId,
  tableName,
  onClose,
  onCreated
}: NovaComandaDialogProps) {
  const customers = useRestaurantStore((state) => state.customers)
  const openTab = useRestaurantStore((state) => state.openTab)
  const [customerId, setCustomerId] = useState('customer-final')
  const [error, setError] = useState('')
  const customerInputId = useId()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      openTab({ tableId, customerId })
      onCreated()
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'Não foi possível abrir a comanda.'
      )
    }
  }

  return (
    <Modal title="Nova comanda" onClose={onClose}>
      <form
        aria-label="Abrir comanda"
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        <p className="text-caption text-text-muted">{tableName}</p>
        <div>
          <label
            htmlFor={customerInputId}
            className="mb-2 block text-body-sm font-medium text-text-secondary"
          >
            Cliente
          </label>
          <select
            id={customerInputId}
            value={customerId}
            onChange={(event) => setCustomerId(event.target.value)}
            required
            className="min-h-12 w-full rounded-md border border-background-tertiary bg-background px-3 text-body-sm focus-ring"
          >
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.name}
              </option>
            ))}
          </select>
        </div>
        {error && (
          <p role="alert" className="text-body-sm text-error">
            {error}
          </p>
        )}
        <div className="flex gap-2 pt-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="min-h-12"
            onClick={onClose}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            variant="secondary"
            size="sm"
            className="min-h-12 flex-1"
          >
            Abrir comanda
          </Button>
        </div>
      </form>
    </Modal>
  )
}
