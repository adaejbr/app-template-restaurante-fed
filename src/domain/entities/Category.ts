import type { ReactNode } from "react";

export interface Category {
  name: ReactNode;
  id: string;
  description: string;
  imageUrl: string;
}