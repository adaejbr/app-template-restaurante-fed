import type { Category } from './Category';
import type { Product } from './Product';
import type { DiningTable } from './DiningTable';
import type { Customer } from './Customer';
import type { PaymentMethod } from './PaymentMethod';
import type { Tab } from './Tab';
import type { Order } from './Order';

export interface RestaurantData {
  categories: Category[];
  products: Product[];
  tables: DiningTable[];
  customers: Customer[];
  paymentMethods: PaymentMethod[];
  tabs: Tab[];
  orders: Order[];
}