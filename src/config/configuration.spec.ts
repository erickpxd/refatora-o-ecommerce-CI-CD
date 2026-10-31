import configuration from './configuration';

describe('Configuration', () => {
    it('should be defined', () => {
        expect(configuration).toBeDefined();
    });

    it('should return a function', () => {
        expect(typeof configuration).toBe('function');
    });

    it('should return config object with port', () => {
        const config = configuration();
        expect(config).toHaveProperty('port');
    });

    it('should return config object with postgres_url', () => {
        const config = configuration();
        expect(config).toHaveProperty('postgres_url');
    });

    it('should return config object with jwt', () => {
        const config = configuration();
        expect(config).toHaveProperty('jwt');
        expect(config.jwt).toHaveProperty('secret');
    });

    it('should use default port 3000 if PORT not set', () => {
        const originalPort = process.env.PORT;
        delete process.env.PORT;

        const config = configuration();
        expect(config.port).toBe(3000);

        process.env.PORT = originalPort;
    });

    it('should use PORT from env if set', () => {
        const originalPort = process.env.PORT;
        process.env.PORT = '4000';

        const config = configuration();
        expect(config.port).toBe('4000');

        process.env.PORT = originalPort;
    });
});
