'use client'

// Category View - MVVM Architecture
import Image from 'next/image';
import { Category } from '@/models/categoryModel';

interface CategoryViewProps {
  category: Category;
  onClick: (categoryId: number) => void;
}

export default function CategoryView({ category, onClick }: CategoryViewProps) {
  return (
    <div className="category-card" onClick={() => onClick(category.id)}>
      <div className="category-icon">
        <img
          src={category.image}
          alt={category.name}
          width={80}
          height={80}
          style={{ objectFit: 'cover', borderRadius: '50%' }}
          loading="lazy"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
            const icon = document.createElement('i');
            icon.className = category.icon;
            target.parentElement?.appendChild(icon);
          }}
        />
      </div>
      <div className="category-name">{category.name}</div>
    </div>
  );
}
