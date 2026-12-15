import { TestAppFactory } from './factories/test-app.factory';
import { INestApplication } from '@nestjs/common';
import { HttpClientHelper } from './helpers/http/http-client.helper';
import { HttpAssertions } from './helpers/assertions/http.assertions';
import { AuthTokenFactory } from './factories/auth-token.factory';
import { ProductBuilder } from './builders/product.builder';
import { SaleBuilder } from './builders/sale.builder';

describe('Sales (E2E)', () => {
    let app: INestApplication;
    let httpClient: HttpClientHelper;
    let buyerToken: string;
    let sellerToken: string;
    let productId: number;

    beforeEach(async () => {
        app = await TestAppFactory.create();

        httpClient = new HttpClientHelper(app);

        // Criar comprador
        const buyerResponse = await httpClient.signup({
            username: 'buyer',
            email: 'buyer@test.com',
            password: 'password123',
        });
        buyerToken = buyerResponse.body.access_token;

        // Criar vendedor e produto
        sellerToken = await AuthTokenFactory.getSellerToken(app);

        const productResponse = await httpClient.createProduct(
            sellerToken,
            new ProductBuilder()
                .withName('Product for Sale')
                .withPrice(100)
                .withAmount(10)
                .build()
        );
        productId = parseInt(productResponse.body.id);
    });

    afterEach(async () => {
        await app.close();
    });

    describe('POST /sales/purchase', () => {
        it('deve criar uma compra com sucesso', async () => {
            const saleData = new SaleBuilder()
                .withProduct(productId, 2)
                .build();

            const response = await httpClient.createPurchase(buyerToken, saleData);

            HttpAssertions.expectCreated(response);
            HttpAssertions.expectBodyToHaveProperty(response, 'id');
            HttpAssertions.expectBodyToHaveProperty(response, 'status');
            expect(response.body.status).toBe('APPROVED');
        });

        it('deve retornar erro sem autenticação', async () => {
            const saleData = new SaleBuilder()
                .withProduct(productId, 1)
                .build();

            const response = await httpClient.createPurchase('', saleData);

            HttpAssertions.expectUnauthorized(response);
        });
    });

    describe('GET /sales/my-purchases', () => {
        it('deve listar minhas compras', async () => {
            const response = await httpClient.getMyPurchases(buyerToken);

            HttpAssertions.expectSuccess(response);
            expect(Array.isArray(response.body)).toBe(true);
        });

        it('deve retornar erro sem autenticação', async () => {
            const response = await httpClient.getMyPurchases('');

            HttpAssertions.expectUnauthorized(response);
        });
    });

    describe('GET /sales/my-sales', () => {
        it('deve listar minhas vendas como vendedor', async () => {
            const response = await httpClient.getMySales(sellerToken);

            HttpAssertions.expectSuccess(response);
            expect(Array.isArray(response.body)).toBe(true);
        });

        it('deve retornar erro sem autenticação', async () => {
            const response = await httpClient.getMySales('');

            HttpAssertions.expectUnauthorized(response);
        });
    });

    describe('PUT /sales/:id/approve', () => {
        it('deve retornar erro sem autenticação', async () => {
            const response = await httpClient.approveSale('', '1');

            HttpAssertions.expectUnauthorized(response);
        });
    });

    describe('PUT /sales/:id/reject', () => {
        it('deve retornar erro sem autenticação', async () => {
            const response = await httpClient.rejectSale('', '1');

            HttpAssertions.expectUnauthorized(response);
        });
    });

    describe('GET /sales/:id', () => {
        it('deve retornar erro sem autenticação', async () => {
            const response = await httpClient.getSaleById('', '1');

            HttpAssertions.expectUnauthorized(response);
        });
    });
});
