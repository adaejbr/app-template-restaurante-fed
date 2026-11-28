export type TabStatus = 'Aberta' | 'Fechada';

export interface Tab {
  id: string;
  tableId: string;
  customerId: string;
  status: TabStatus;
  paymentMethodId: string | null;
  openedAt: string;
  closedAt: string | null;
}

export interface OpenTabInput {
  tableId: string;
  customerId?: string;
}