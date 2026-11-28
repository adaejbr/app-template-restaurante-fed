export type TableStatus = 'Livre' | 'Ocupada';

export interface DiningTable {
  id: string;
  name: string;
  seats: number;
}