export type OrderStatus =
  | 'Em Andamento'
  | 'Pendente'
  | 'Entregue'
  | 'Cancelado';

export type ActiveOrderStatus = Exclude<OrderStatus, 'Cancelado'>;

export interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  unitPrice: number;
  notes: string;
  cancelled: boolean;
}

export interface Order {
  id: string;
  tabId: string;
  items: OrderItem[];
  notes: string;
  status: OrderStatus;
  createdAt: string;
}

export interface NewOrderItem {
  productId: string;
  quantity: number;
  notes?: string;
}

export interface NewOrderInput {
  tabId: string;
  items: NewOrderItem[];
  notes?: string;
}