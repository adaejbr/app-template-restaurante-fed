export type ProductStockStatus = 'Disponível' | 'Baixo' | 'Esgotado';

export interface Product {
  name: string;
  subtitulo?: string;
  lowStockThreshold?: number;
  stockQuantity: number;
  id: string;
  description: string;
  imageUrl: string;
  price: number;
  categoryId: string;
  unit: string;
  active?: boolean;
}