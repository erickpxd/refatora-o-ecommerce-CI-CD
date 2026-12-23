import { Response } from 'supertest';
import { TEST_CONSTANTS } from '../../config/test-constants';

/**
 * Assertions reutilizáveis para respostas HTTP.
 * Centraliza validações comuns para tornar testes mais legíveis.
 * 
 * @example
 * ```typescript
 * HttpAssertions.expectSuccess(response);
 * HttpAssertions.expectUnauthorized(response);
 * HttpAssertions.expectValidBody(response, { id: expect.any(Number) });
 * ```
 */
export class HttpAssertions {
    /**
     * Valida que a resposta foi bem-sucedida
     */
    static expectSuccess(response: Response, status: number = TEST_CONSTANTS.HTTP_STATUS.OK) {
        expect(response.status).toBe(status);
    }

    /**
     * Valida que a resposta foi criada (201)
     */
    static expectCreated(response: Response) {
        expect(response.status).toBe(TEST_CONSTANTS.HTTP_STATUS.CREATED);
    }

    /**
     * Valida que a resposta foi não autorizada (401)
     */
    static expectUnauthorized(response: Response) {
        expect(response.status).toBe(TEST_CONSTANTS.HTTP_STATUS.UNAUTHORIZED);
    }

    /**
     * Valida que a resposta foi proibida (403)
     */
    static expectForbidden(response: Response) {
        expect(response.status).toBe(TEST_CONSTANTS.HTTP_STATUS.FORBIDDEN);
    }

    /**
     * Valida que a resposta foi não encontrada (404)
     */
    static expectNotFound(response: Response) {
        expect(response.status).toBe(TEST_CONSTANTS.HTTP_STATUS.NOT_FOUND);
    }

    /**
     * Valida erro de validação (400)
     */
    static expectValidationError(response: Response) {
        expect(response.status).toBe(TEST_CONSTANTS.HTTP_STATUS.BAD_REQUEST);
    }

    /**
     * Valida conflito (409) - usado para duplicação, etc
     */
    static expectConflict(response: Response) {
        expect(response.status).toBe(TEST_CONSTANTS.HTTP_STATUS.CONFLICT);
    }

    /**
     * Valida que o body contém as propriedades esperadas
     */
    static expectValidBody(response: Response, expected: object) {
        expect(response.body).toMatchObject(expected);
    }

    /**
     * Valida que o body tem uma propriedade específica
     */
    static expectBodyToHaveProperty(response: Response, property: string) {
        expect(response.body).toHaveProperty(property);
    }

    /**
     * Valida que a resposta é um array
     */
    static expectBodyToBeArray(response: Response) {
        expect(Array.isArray(response.body)).toBe(true);
    }

    /**
     * Valida tamanho mínimo do array na resposta
     */
    static expectArrayMinLength(response: Response, minLength: number) {
        this.expectBodyToBeArray(response);
        expect(response.body.length).toBeGreaterThanOrEqual(minLength);
    }
}
