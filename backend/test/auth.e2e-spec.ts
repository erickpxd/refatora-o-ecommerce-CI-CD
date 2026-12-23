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

describe('Auth (E2E)', () => {
    let app: INestApplication;
    let httpClient: HttpClientHelper;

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

        // Arrange: Criar helper HTTP
        httpClient = new HttpClientHelper(app);
    });

    afterEach(async () => {
        await app.close();
    });

    describe('POST /auth/signup', () => {
        describe('quando dados válidos', () => {
            it('deve criar um novo usuário com sucesso', async () => {
                // Arrange
                const signupData = {
                    username: 'newuser',
                    email: 'newuser@test.com',
                    password: TEST_CONSTANTS.DEFAULT_PASSWORD,
                };

                // Act
                const response = await httpClient.signup(signupData);

                // Assert
                HttpAssertions.expectSuccess(response);
                HttpAssertions.expectBodyToHaveProperty(response, 'access_token');
                HttpAssertions.expectBodyToHaveProperty(response, 'id');
                HttpAssertions.expectValidBody(response, {
                    email: signupData.email,
                    username: signupData.username,
                    role: 'user',
                });
            });
        });

        describe('quando email já existe', () => {
            it('deve retornar erro 409', async () => {
                // Arrange
                const signupData = {
                    username: 'duplicate',
                    email: 'duplicate@test.com',
                    password: TEST_CONSTANTS.DEFAULT_PASSWORD,
                };

                await httpClient.signup(signupData);

                // Act
                const response = await httpClient.signup(signupData);

                // Assert
                HttpAssertions.expectConflict(response);
            });
        });

        describe('quando username está faltando', () => {
            it('deve retornar erro 409', async () => {
                // Arrange
                const invalidData = {
                    email: 'nousername@test.com',
                    password: TEST_CONSTANTS.DEFAULT_PASSWORD,
                } as any;

                // Act
                const response = await httpClient.signup(invalidData);

                // Assert
                HttpAssertions.expectConflict(response);
            });
        });
    });

    describe('POST /auth/signin', () => {
        const validCredentials = {
            username: 'signinuser',
            email: 'signin@test.com',
            password: TEST_CONSTANTS.DEFAULT_PASSWORD,
        };

        beforeEach(async () => {
            // Arrange: Criar usuário para testes de login
            await httpClient.signup(validCredentials);
        });

        describe('quando credenciais válidas', () => {
            it('deve fazer login com sucesso', async () => {
                // Act
                const response = await httpClient.signin({
                    email: validCredentials.email,
                    password: validCredentials.password,
                });

                // Assert
                HttpAssertions.expectSuccess(response);
                HttpAssertions.expectBodyToHaveProperty(response, 'access_token');
                HttpAssertions.expectBodyToHaveProperty(response, 'id');
                HttpAssertions.expectValidBody(response, {
                    email: validCredentials.email,
                });
            });
        });

        describe('quando senha incorreta', () => {
            it('deve retornar erro 409', async () => {
                // Act
                const response = await httpClient.signin({
                    email: validCredentials.email,
                    password: 'wrongpassword',
                });

                // Assert
                HttpAssertions.expectConflict(response);
            });
        });

        describe('quando email não existe', () => {
            it('deve retornar erro 409', async () => {
                // Act
                const response = await httpClient.signin({
                    email: 'notfound@test.com',
                    password: TEST_CONSTANTS.DEFAULT_PASSWORD,
                });

                // Assert
                HttpAssertions.expectConflict(response);
            });
        });
    });
});
