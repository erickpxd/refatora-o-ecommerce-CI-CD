import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { TestDatabase } from './helpers/test-database';
import { PrismaService } from '../src/modules/prisma/prisma.service';
import { PrismaClient as PrismaClientProd } from '@prisma/client';
import { PrismaClient } from 'generated/prisma-test';
import { HttpClientHelper } from './helpers/http/http-client.helper';
import { HttpAssertions } from './helpers/assertions/http.assertions';
import { AuthTokenFactory } from './factories/auth-token.factory';
import { ProductBuilder } from './builders/product.builder';
import { TEST_CONSTANTS } from './config/test-constants';

describe('Products (E2E)', () => {
    let app: INestApplication;
    let httpClient: HttpClientHelper;
    let authToken: string;

    beforeEach(async () => {
        const testClient = await TestDatabase.getClient();

        const moduleFixture: TestingModule = await Test.createTestingModule({
            imports: [AppModule],
        })
            .overrideProvider(PrismaService)
            .useValue(testClient)
            .overrideProvider(PrismaClientProd)
            .useValue(testClient)
            .compile();

        app = moduleFixture.createNestApplication();
        await app.init();

        httpClient = new HttpClientHelper(app);

        // Obtém token de vendedor para os testes
        authToken = await AuthTokenFactory.getSellerToken(app);
    });

    afterEach(async () => {
        await app.close();
    });

    describe('/products/create (POST)', () => {
        it('deve criar um novo produto com sucesso', async () => {
            const createProductDto = new ProductBuilder().build();

            const response = await httpClient.createProduct(authToken, createProductDto);

            HttpAssertions.expectCreated(response);
            HttpAssertions.expectBodyToHaveProperty(response, 'id');
            HttpAssertions.expectValidBody(response, {
                name: createProductDto.name,
                price: createProductDto.price,
                category: createProductDto.category,
                amount: createProductDto.amount,
            });
        });

        it('deve retornar erro ao criar produto sem autenticação', async () => {
            const createProductDto = new ProductBuilder().build();

            const response = await httpClient.createProduct('', createProductDto);

            HttpAssertions.expectUnauthorized(response);
        });
    });

    describe('/products/all (GET)', () => {
        it('deve listar todos os produtos', async () => {
            // Cria produtos para listar
            await httpClient.createProduct(authToken, new ProductBuilder().withName('Produto 1').build());

            const response = await httpClient.listProducts();

            HttpAssertions.expectSuccess(response);
            expect(Array.isArray(response.body)).toBe(true);
            expect(response.body.length).toBeGreaterThanOrEqual(1);
        });

        it('deve filtrar produtos por categoria', async () => {
            // Cria produtos de categorias diferentes
            await httpClient.createProduct(
                authToken,
                new ProductBuilder().asElectronics().build()
            );

            await httpClient.createProduct(
                authToken,
                new ProductBuilder().asClothing().build()
            );

            const response = await httpClient.listProducts({ category: 'ELECTRONICS' });

            HttpAssertions.expectSuccess(response);
            expect(Array.isArray(response.body)).toBe(true);
            response.body.forEach((product: any) => {
                expect(product.category).toBe('ELECTRONICS');
            });
        });

        it('deve buscar produtos por texto', async () => {
            // Cria produto com nome específico para busca
            await httpClient.createProduct(
                authToken,
                new ProductBuilder().withName('Produto Especial Para Busca').build()
            );

            const response = await httpClient.listProducts({ search: 'Especial' });

            HttpAssertions.expectSuccess(response);
            expect(Array.isArray(response.body)).toBe(true);
            expect(response.body.length).toBeGreaterThanOrEqual(1);
        });
    });

    describe('/products/:id (GET)', () => {
        it('deve retornar um produto específico', async () => {
            // Cria um produto
            const createResponse = await httpClient.createProduct(
                authToken,
                new ProductBuilder().withName('Produto Específico').build()
            );

            const productId = createResponse.body.id;

            // Busca o produto
            const response = await httpClient.getProduct(Number(productId));

            HttpAssertions.expectSuccess(response);
            expect(response.body.id).toBe(productId.toString());
            expect(response.body.name).toBe('Produto Específico');
        });

        it('deve retornar 404 para produto inexistente', async () => {
            const response = await httpClient.getProduct(999999);
            HttpAssertions.expectNotFound(response);
        });
    });

    describe('/products/:id (PATCH)', () => {
        it('deve atualizar um produto do usuário autenticado', async () => {
            // Cria um produto
            const createResponse = await httpClient.createProduct(
                authToken,
                new ProductBuilder().withName('Produto Original').withPrice(100).build()
            );

            const productId = createResponse.body.id;

            // Atualiza o produto
            const updateDto = {
                name: 'Produto Atualizado',
                price: 150,
            };

            const response = await httpClient.updateProduct(authToken, Number(productId), updateDto);

            HttpAssertions.expectSuccess(response);
            expect(response.body.name).toBe('Produto Atualizado');
            expect(response.body.price).toBe(150);
        });
    });

    describe('/products/:id (DELETE)', () => {
        it('deve deletar (soft delete) um produto do usuário autenticado', async () => {
            // Cria um produto
            const createResponse = await httpClient.createProduct(
                authToken,
                new ProductBuilder().withName('Produto Para Deletar').build()
            );

            const productId = createResponse.body.id;

            // Deleta o produto
            const response = await httpClient.deleteProduct(authToken, Number(productId));

            HttpAssertions.expectSuccess(response);
        });
    });
});
