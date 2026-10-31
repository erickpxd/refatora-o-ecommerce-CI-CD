/**
 * Testes do CategoryModel
 * 
 * Testa o model de categorias
 */
import { CategoryModel, categories } from '@/models/categoryModel';

describe('CategoryModel', () => {
    const model = new CategoryModel();

    describe('getCategories', () => {
        it('deve retornar array de categorias', () => {
            const result = model.getCategories();
            expect(Array.isArray(result)).toBe(true);
            expect(result.length).toBeGreaterThan(0);
        });

        it('deve retornar categorias com propriedades corretas', () => {
            const result = model.getCategories();

            result.forEach(category => {
                expect(category).toHaveProperty('id');
                expect(category).toHaveProperty('name');
                expect(category).toHaveProperty('value');
                expect(category).toHaveProperty('image');
                expect(category).toHaveProperty('icon');
            });
        });

        it('deve incluir Electronics', () => {
            const result = model.getCategories();
            const electronics = result.find(c => c.value === 'ELECTRONICS');

            expect(electronics).toBeDefined();
            expect(electronics?.name).toBe('Electronics');
        });
    });

    describe('getCategoryById', () => {
        it('deve retornar categoria por id', () => {
            const result = model.getCategoryById(1);

            expect(result).toBeDefined();
            expect(result?.id).toBe(1);
        });

        it('deve retornar undefined para id inexistente', () => {
            const result = model.getCategoryById(999);

            expect(result).toBeUndefined();
        });
    });
});

describe('categories constant', () => {
    it('deve ter 4 categorias', () => {
        expect(categories).toHaveLength(4);
    });

    it('deve incluir todas as categorias esperadas', () => {
        const values = categories.map(c => c.value);

        expect(values).toContain('ELECTRONICS');
        expect(values).toContain('CLOTHING');
        expect(values).toContain('FOOD');
        expect(values).toContain('OTHER');
    });
});
