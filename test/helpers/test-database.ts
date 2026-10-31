import { PrismaClient } from 'generated/prisma-test';
import { execSync } from 'child_process';
import { join } from 'path';
import { existsSync, unlinkSync } from 'fs';

/**
 * Gerenciador do banco de dados de teste SQLite.
 * Garante isolamento e thread-safety para execução em paralelo.
 */
export class TestDatabase {
    private static prisma: PrismaClient | null = null;
    private static dbPath: string = join(process.cwd(), 'test.db');
    private static isInitialized: boolean = false;
    private static resetLock: Promise<void> = Promise.resolve();
    private static initializationLock: Promise<PrismaClient> | null = null;

    /**
     * Inicializa o banco de dados de teste de forma thread-safe.
     * Garante que apenas uma inicialização ocorra por vez.
     */
    static async initialize(): Promise<PrismaClient> {
        // Se já inicializado, retorna o cliente existente
        if (this.isInitialized && this.prisma) {
            try {
                await this.prisma.$queryRaw`SELECT 1`;
                return this.prisma;
            } catch {
                // Se a conexão falhou, reinicializa
                this.isInitialized = false;
                this.prisma = null;
            }
        }

        // Se já está sendo inicializado, aguarda a inicialização em andamento
        if (this.initializationLock) {
            return this.initializationLock;
        }

        // Cria um lock para a inicialização
        this.initializationLock = (async () => {
            try {
                const dbUrl = this.getDatabaseUrl();

                // Cria o schema se necessário
                await this.ensureSchema(dbUrl);

                // Cria o cliente Prisma
                this.prisma = new PrismaClient({
                    datasources: {
                        db: {
                            url: dbUrl,
                        },
                    },
                });

                await this.prisma.$connect();
                this.isInitialized = true;

                return this.prisma;
            } finally {
                this.initializationLock = null;
            }
        })();

        return this.initializationLock;
    }

    /**
     * Retorna a URL do banco de dados.
     */
    private static getDatabaseUrl(): string {
        const dbUrl = `file:${this.dbPath}?mode=rwc`;
        process.env.DATABASE_URL = dbUrl;
        process.env.DATABASE_TEST_URL = dbUrl;
        return dbUrl;
    }

    /**
     * Garante que o schema do banco está criado.
     */
    private static async ensureSchema(dbUrl: string): Promise<void> {
        const schemaExists = existsSync(this.dbPath);

        if (!schemaExists) {
            try {
                execSync(
                    'npx prisma db push --schema=prisma/schema.test.prisma --accept-data-loss --skip-generate',
                    {
                        stdio: 'pipe',
                        env: { ...process.env, DATABASE_URL: dbUrl, DATABASE_TEST_URL: dbUrl },
                    }
                );
            } catch (error) {
                console.error('Failed to push schema:', error);
                throw new Error(`Failed to initialize test database schema: ${error}`);
            }
        }
    }

    /**
     * Retorna a instância do Prisma Client de teste.
     * Garante que o banco está inicializado antes de retornar.
     */
    static async getClient(): Promise<PrismaClient> {
        if (!this.prisma || !this.isInitialized) {
            return await this.initialize();
        }
        return this.prisma;
    }

    /**
     * Limpa todos os dados do banco mantendo a estrutura.
     * Thread-safe: garante que apenas um reset ocorra por vez.
     */
    static async reset(): Promise<void> {
        // Adiciona o reset ao final da fila de resets
        this.resetLock = this.resetLock.then(async () => {
            await this._performReset();
        });

        await this.resetLock;
    }

    /**
     * Executa o reset de forma atômica.
     */
    private static async _performReset(): Promise<void> {
        const client = await this.getClient();

        try {
            // Desabilita foreign keys temporariamente para limpeza mais eficiente
            await client.$executeRawUnsafe('PRAGMA foreign_keys = OFF;');

            // Obtém lista de tabelas
            const tables = await client.$queryRawUnsafe<Array<{ name: string }>>(
                "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
            );

            // Limpa todas as tabelas
            for (const table of tables) {
                await client.$executeRawUnsafe(`DELETE FROM "${table.name}";`);
            }

            // Reseta sequências (autoincrement)
            await client.$executeRawUnsafe('DELETE FROM sqlite_sequence WHERE name IS NOT NULL;');

            // Reabilita foreign keys
            await client.$executeRawUnsafe('PRAGMA foreign_keys = ON;');
        } catch (error) {
            console.error('Error resetting database:', error);
            // Tenta reconectar em caso de erro
            await this.reconnect();
        }
    }

    /**
     * Reconecta ao banco de dados em caso de erro.
     */
    private static async reconnect(): Promise<void> {
        if (this.prisma) {
            try {
                await this.prisma.$disconnect();
            } catch {
                // Ignora erros ao desconectar
            }
        }

        this.isInitialized = false;
        this.prisma = null;
        await this.initialize();
    }

    /**
     * Fecha a conexão e limpa recursos.
     */
    static async cleanup(): Promise<void> {
        // Aguarda qualquer reset em andamento terminar
        await this.resetLock;

        if (this.prisma) {
            try {
                await this.prisma.$disconnect();
            } catch (error) {
                // Ignora erros ao desconectar
            }
            this.prisma = null;
        }

        this.isInitialized = false;

        // Remove arquivos do banco de teste
        await this.removeDatabaseFiles();
    }

    /**
     * Remove os arquivos do banco de dados SQLite.
     */
    private static async removeDatabaseFiles(): Promise<void> {
        const files = [
            this.dbPath,
            `${this.dbPath}-shm`,
            `${this.dbPath}-wal`,
        ];

        for (const file of files) {
            if (existsSync(file)) {
                try {
                    unlinkSync(file);
                } catch (error) {
                    // Ignora erros ao deletar (pode estar em uso)
                }
            }
        }
    }
}