import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AppModule } from '../src/app.module';
import { TestDatabase } from './helpers/test-database';
import { PrismaService } from '../src/modules/prisma/prisma.service';
import { PrismaClient as PrismaClientProd } from '@prisma/client';
import { PrismaClient } from 'generated/prisma-test';
import { HttpClientHelper } from './helpers/http/http-client.helper';
import { HttpAssertions } from './helpers/assertions/http.assertions';
import { SellerRequestBuilder } from './builders/seller-request.builder';
import * as argon2 from 'argon2';
import { TEST_CONSTANTS } from './config/test-constants';

describe('Seller Requests (E2E)', () => {
    let app: INestApplication;
    let httpClient: HttpClientHelper;
    let testClient: PrismaClient;
    let userToken: string;
    let adminToken: string;

    beforeEach(async () => {
        testClient = await TestDatabase.getClient();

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

        // Criar usuário regular
        const userResponse = await httpClient.signup({
            username: 'regularuser',
            email: 'user@test.com',
            password: 'password123',
        });
        userToken = userResponse.body.access_token;

        // Criar admin
        const hashedPassword = await argon2.hash('adminpass');
        await testClient.user.create({
            data: {
                username: 'admin',
                email: 'admin@test.com',
                password: hashedPassword,
                role: 'admin',
            },
        });

        const adminSignin = await httpClient.signin({
            email: 'admin@test.com',
            password: 'adminpass',
        });
        adminToken = adminSignin.body.access_token;
    });

    afterEach(async () => {
        await app.close();
    });

    describe('POST /seller-requests', () => {
        it('deve criar uma solicitação de vendedor com sucesso', async () => {
            const requestData = new SellerRequestBuilder()
                .withReason('I want to sell handmade crafts')
                .build();

            const response = await httpClient.createSellerRequest(userToken, requestData);

            HttpAssertions.expectCreated(response);
            HttpAssertions.expectBodyToHaveProperty(response, 'id');
            HttpAssertions.expectBodyToHaveProperty(response, 'status');
            expect(response.body.status).toBe('PENDING');
            expect(response.body.reason).toBe('I want to sell handmade crafts');
        });

        it('deve retornar erro ao criar solicitação duplicada', async () => {
            const requestData = new SellerRequestBuilder().build();

            // Primeira solicitação
            await httpClient.createSellerRequest(userToken, requestData);

            // Segunda solicitação (deve falhar)
            const response = await httpClient.createSellerRequest(userToken, requestData);

            expect(response.status).toBe(409); // Conflict
        });

        it('deve retornar erro sem autenticação', async () => {
            const requestData = new SellerRequestBuilder().build();

            const response = await httpClient.createSellerRequest('', requestData);

            HttpAssertions.expectUnauthorized(response);
        });
    });

    describe('GET /seller-requests/my-request', () => {
        it('deve retornar minha solicitação', async () => {
            // Criar solicitação
            await httpClient.createSellerRequest(
                userToken,
                new SellerRequestBuilder().build()
            );

            const response = await httpClient.getMySellerRequest(userToken);

            HttpAssertions.expectSuccess(response);
            HttpAssertions.expectBodyToHaveProperty(response, 'id');
            HttpAssertions.expectBodyToHaveProperty(response, 'status');
        });

        it('deve retornar null se não houver solicitação', async () => {
            const response = await httpClient.getMySellerRequest(userToken);

            HttpAssertions.expectSuccess(response);
            expect(response.body).toBeNull();
        });

        it('deve retornar erro sem autenticação', async () => {
            const response = await httpClient.getMySellerRequest('');

            HttpAssertions.expectUnauthorized(response);
        });
    });

    describe('DELETE /seller-requests/my-request', () => {
        it('deve cancelar solicitação pendente', async () => {
            // Criar solicitação
            await httpClient.createSellerRequest(
                userToken,
                new SellerRequestBuilder().build()
            );

            const response = await httpClient.cancelSellerRequest(userToken);

            expect(response.status).toBe(204); // No Content
        });

        it('deve retornar erro se não houver solicitação', async () => {
            const response = await httpClient.cancelSellerRequest(userToken);

            HttpAssertions.expectNotFound(response);
        });

        it('deve retornar erro sem autenticação', async () => {
            const response = await httpClient.cancelSellerRequest('');

            HttpAssertions.expectUnauthorized(response);
        });
    });

    describe('GET /seller-requests (Admin)', () => {
        it('deve listar todas as solicitações', async () => {
            // Criar algumas solicitações
            await httpClient.createSellerRequest(
                userToken,
                new SellerRequestBuilder().build()
            );

            const response = await httpClient.getAllSellerRequests(adminToken);

            HttpAssertions.expectSuccess(response);
            expect(Array.isArray(response.body)).toBe(true);
        });

        it('deve retornar erro para não-admin', async () => {
            const response = await httpClient.getAllSellerRequests(userToken);

            expect(response.status).toBe(403); // Forbidden
        });
    });

    describe('PUT /seller-requests/:id/review (Admin)', () => {
        it('deve aprovar solicitação', async () => {
            const createResponse = await httpClient.createSellerRequest(
                userToken,
                new SellerRequestBuilder().build()
            );
            const requestId = parseInt(createResponse.body.id);

            const reviewData = SellerRequestBuilder.buildReview('APPROVED', 'Approved!');
            const response = await httpClient.reviewSellerRequest(
                adminToken,
                requestId,
                reviewData
            );

            HttpAssertions.expectSuccess(response);
            expect(response.body.status).toBe('APPROVED');
        });

        it('deve rejeitar solicitação', async () => {
            const createResponse = await httpClient.createSellerRequest(
                userToken,
                new SellerRequestBuilder().build()
            );
            const requestId = parseInt(createResponse.body.id);

            const reviewData = SellerRequestBuilder.buildReview(
                'REJECTED',
                'Not enough information'
            );
            const response = await httpClient.reviewSellerRequest(
                adminToken,
                requestId,
                reviewData
            );

            HttpAssertions.expectSuccess(response);
            expect(response.body.status).toBe('REJECTED');
        });

        it('deve retornar erro para não-admin', async () => {
            const response = await httpClient.reviewSellerRequest(
                userToken,
                1,
                SellerRequestBuilder.buildReview('APPROVED')
            );

            expect(response.status).toBe(403); // Forbidden
        });
    });
});
