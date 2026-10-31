/**
 * Testes do CategoryViewModel
 * 
 * Testa o hook de categorias
 */
import { renderHook, act } from '@testing-library/react';
import { useCategoryViewModel } from '@/viewModels/categoryViewModel';

describe('useCategoryViewModel', () => {
    describe('Estado inicial', () => {
        it('deve carregar categorias automaticamente', () => {
            const { result } = renderHook(() => useCategoryViewModel());

            // Após renderização, categories deve ter dados
            expect(result.current.categories.length).toBeGreaterThan(0);
        });

        it('deve iniciar sem categoria selecionada', () => {
            const { result } = renderHook(() => useCategoryViewModel());

            expect(result.current.selectedCategory).toBeNull();
        });
    });

    describe('selectCategory', () => {
        it('deve selecionar categoria por id', () => {
            const { result } = renderHook(() => useCategoryViewModel());

            act(() => {
                result.current.selectCategory(1);
            });

            expect(result.current.selectedCategory).not.toBeNull();
            expect(result.current.selectedCategory?.id).toBe(1);
        });

        it('deve retornar categoria selecionada', () => {
            const { result } = renderHook(() => useCategoryViewModel());

            let selected: any;
            act(() => {
                selected = result.current.selectCategory(1);
            });

            expect(selected).not.toBeNull();
            expect(selected.id).toBe(1);
        });

        it('deve retornar null para id inexistente', () => {
            const { result } = renderHook(() => useCategoryViewModel());

            let selected: any;
            act(() => {
                selected = result.current.selectCategory(999);
            });

            expect(selected).toBeNull();
        });
    });

    describe('clearSelection', () => {
        it('deve limpar categoria selecionada', () => {
            const { result } = renderHook(() => useCategoryViewModel());

            // Selecionar categoria
            act(() => {
                result.current.selectCategory(1);
            });

            expect(result.current.selectedCategory).not.toBeNull();

            // Limpar seleção
            act(() => {
                result.current.clearSelection();
            });

            expect(result.current.selectedCategory).toBeNull();
        });
    });
});
