// Category Model - MVVM Architecture
// Model removido - mantemos apenas dados mockados simples para UI
// Este arquivo mantém somente as interfaces para compatibilidade
export interface Category {
  id: number;
  name: string; // label
  value: string; // enum value for backend
  image: string;
  icon: string;
}

// Categorias mantidas apenas para UI (não são dados do banco)
export const categories: Category[] = [
  {
    id: 1,
    name: "Electronics",
    value: "ELECTRONICS",
    image: "https://images.unsplash.com/photo-1510557880182-3d4d3cba35c1?auto=format&fit=crop&w=320&q=80",
    icon: "fas fa-headphones"
  },
  {
    id: 2,
    name: "Clothing",
    value: "CLOTHING",
    image: "https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb?auto=format&fit=crop&w=320&q=80",
    icon: "fas fa-tshirt"
  },
  {
    id: 3,
    name: "Food",
    value: "FOOD",
    image: "https://images.unsplash.com/photo-1506084868230-bb9d95c24759?auto=format&fit=crop&w=320&q=80",
    icon: "fas fa-utensils"
  },
  {
    id: 4,
    name: "Other",
    value: "OTHER",
    image: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=320&q=80",
    icon: "fas fa-box"
  }
];

export class CategoryModel {
  getCategories(): Category[] {
    return categories;
  }

  getCategoryById(id: number): Category | undefined {
    return categories.find(category => category.id === id);
  }
}
