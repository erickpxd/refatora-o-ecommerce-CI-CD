// Product Model - MVVM Architecture
// Model removido - agora usamos apenas a API
// Este arquivo mantém apenas a interface para compatibilidade
export interface Product {
  id: string | number;
  category: string;
  name: string;
  price: string | number;
  description: string;
  image: string;
  amount?: number;
  avaliation?: number;
}

