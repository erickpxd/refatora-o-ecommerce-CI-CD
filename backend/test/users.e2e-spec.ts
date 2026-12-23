import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AppModule } from '../src/app.module';
import { TestDatabase } from './helpers/test-database';
import { PrismaService } from '../src/modules/prisma/prisma.service';
import { PrismaClient as PrismaClientProd } from '@prisma/client';
import { PrismaClient } from 'generated/prisma-test';
import { HttpClientHelper } from './helpers/http/http-client.helper';
import { HttpAssertions } from './helpers/assertions/http.assertions';
import { TEST_CONSTANTS } from './config/test-constants';
import * as argon2 from 'argon2';

describe('Users (E2E)', () => {
    let app: INestApplication;
    let httpClient: HttpClientHelper;
    let authToken: string;

    beforeEach(async () => {
        // Arrange: Setup da aplicação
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

        // Arrange: Criar usuário e fazer login
        const hashedPassword = await argon2.hash(TEST_CONSTANTS.DEFAULT_PASSWORD);
        await testClient.user.create({
            data: {
                username: TEST_CONSTANTS.USERS.BUYER.username,
                email: TEST_CONSTANTS.USERS.BUYER.email,
                password: hashedPassword,
                role: 'user',
            },
        });

        const signinResponse = await httpClient.signin({
            email: TEST_CONSTANTS.USERS.BUYER.email,
            password: TEST_CONSTANTS.DEFAULT_PASSWORD,
        });

        authToken = signinResponse.body.access_token;
    });

    afterEach(async () => {
        await app.close();
    });

    describe('GET /users/me', () => {
        describe('quando autenticado', () => {
            it('deve retornar os dados do usuário autenticado', async () => {
                // Act
                const response = await httpClient.getMyProfile(authToken);

                // Assert
                HttpAssertions.expectSuccess(response);
                HttpAssertions.expectBodyToHaveProperty(response, 'id_user');
                HttpAssertions.expectBodyToHaveProperty(response, 'email');
                HttpAssertions.expectBodyToHaveProperty(response, 'username');
            });
        });

        describe('quando não autenticado', () => {
            it('deve retornar erro 401', async () => {
                // Act
                const response = await httpClient.getMyProfile('');

                // Assert
                HttpAssertions.expectUnauthorized(response);
            });
        });
    });
});
