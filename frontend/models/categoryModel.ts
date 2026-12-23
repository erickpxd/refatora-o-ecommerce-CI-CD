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
    name: "Eletrônicos",
    value: "ELECTRONICS",
    image: "/market/tech-05.webp",
    icon: "fas fa-headphones"
  },
  {
    id: 2,
    name: "Moda",
    value: "CLOTHING",
    image: "/market/style-02.webp",
    icon: "fas fa-tshirt"
  },
  {
    id: 3,
    name: "Alimentos",
    value: "FOOD",
    image: "/market/home-01.webp",
    icon: "fas fa-utensils"
  },
  {
    id: 4,
    name: "Casa e acessórios",
    value: "OTHER",
    image: "/market/home-07.webp",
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

export const categoryLabel = (value: string) => categories.find(category => category.value === value.toUpperCase())?.name ?? value;
